package vn.dinofitness.identity;

import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.context.SecurityContextHolderFilter;
import org.springframework.security.web.SecurityFilterChain;

@Configuration(proxyBeanMethods = false)
class BootstrapSecurityConfiguration {
    @Bean
    SecurityFilterChain bootstrapSecurity(HttpSecurity http, StaffDirectory staff) throws Exception {
        return http
            .authorizeHttpRequests(requests -> requests
                .requestMatchers("/api/v1/system/health").permitAll()
                .requestMatchers("/api/v1/auth/csrf", "/api/v1/auth/login", "/api/v1/public/**").permitAll()
                .requestMatchers("/api/v1/auth/me", "/api/v1/auth/logout", "/api/v1/staff/**").hasRole("STAFF")
                .anyRequest().denyAll())
            .addFilterAfter(new RequestGuard(staff), SecurityContextHolderFilter.class)
            .formLogin(login -> login.loginProcessingUrl("/api/v1/auth/login")
                .successHandler((request, response, authentication) -> {
                    response.setContentType("application/json;charset=UTF-8");
                    response.getWriter().write("{\"authenticated\":true}");
                })
                .failureHandler((request, response, error) -> {
                    response.setStatus(401);
                    response.setContentType("application/json;charset=UTF-8");
                    response.getWriter().write("{\"code\":\"INVALID_LOGIN\",\"message\":\"Thông tin đăng nhập không đúng.\"}");
                }))
            .logout(logout -> logout.logoutUrl("/api/v1/auth/logout")
                .deleteCookies("JSESSIONID")
                .logoutSuccessHandler((request, response, authentication) -> response.setStatus(204)))
            .exceptionHandling(errors -> errors.authenticationEntryPoint(
                (request, response, exception) -> {
                    response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                    response.setContentType("application/json;charset=UTF-8");
                    response.getWriter().write("{\"code\":\"UNAUTHENTICATED\",\"message\":\"Vui lòng đăng nhập.\"}");
                })
                .accessDeniedHandler((request, response, error) -> {
                    response.setStatus(403);
                    response.setContentType("application/json;charset=UTF-8");
                    response.getWriter().write("{\"code\":\"FORBIDDEN\",\"message\":\"Phiên xác thực không hợp lệ. Vui lòng tải lại và thử lại.\"}");
                }))
            .build();
    }

    @Bean
    UserDetailsService staffAccounts(StaffDirectory staff) {
        return username -> {
            try {
                var account = staff.account(username);
                return User.withUsername(username).password((String) account.get("passwordHash"))
                    .disabled(!Boolean.TRUE.equals(account.get("enabled"))).roles("STAFF").build();
            } catch (vn.dinofitness.shared.ApiException error) { throw new UsernameNotFoundException("Invalid credentials"); }
        };
    }

    @Bean PasswordEncoder passwordEncoder() { return new BCryptPasswordEncoder(); }
}
