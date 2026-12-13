package vn.dinofitness.identity;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.LinkedHashMap;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

class RequestGuard extends OncePerRequestFilter {
    private final StaffDirectory staff;
    private final LinkedHashMap<String, long[]> buckets = new LinkedHashMap<>();
    RequestGuard(StaffDirectory staff) { this.staff = staff; }

    private synchronized boolean allowed(String key, int limit) {
        long now = System.currentTimeMillis();
        buckets.entrySet().removeIf(entry -> now - entry.getValue()[0] > 60000);
        if (!buckets.containsKey(key) && buckets.size() >= 10000) return false;
        long[] bucket = buckets.computeIfAbsent(key, ignored -> new long[] {now, 0});
        return ++bucket[1] <= limit;
    }

    @Override protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain) throws ServletException, IOException {
        var authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.isAuthenticated() && !"anonymousUser".equals(authentication.getPrincipal())) {
            try { staff.profile(authentication.getName()); }
            catch (vn.dinofitness.shared.ApiException error) {
                SecurityContextHolder.clearContext();
                var session = request.getSession(false);
                if (session != null) session.invalidate();
                response.setStatus(401);
                response.setContentType("application/json;charset=UTF-8");
                response.getWriter().write("{\"code\":\"UNAUTHENTICATED\",\"message\":\"Vui lòng đăng nhập lại.\"}");
                return;
            }
        }
        String path = request.getServletPath();
        if ("POST".equals(request.getMethod()) && (path.equals("/api/v1/auth/login") || path.equals("/api/v1/public/consultations"))) {
            if (!allowed(path + ":" + request.getRemoteAddr(), path.endsWith("login") ? 20 : 10)) {
                response.setStatus(429);
                response.setHeader("Retry-After", "60");
                response.setContentType("application/json;charset=UTF-8");
                response.getWriter().write("{\"code\":\"RATE_LIMITED\",\"message\":\"Vui lòng đợi một phút rồi thử lại.\"}");
                return;
            }
        }
        chain.doFilter(request, response);
    }
}
