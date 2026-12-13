package vn.dinofitness.identity;

import java.util.Map;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import vn.dinofitness.shared.ApiException;

@Service
public class StaffDirectory {
    private final JdbcTemplate db;
    public StaffDirectory(JdbcTemplate db) { this.db = db; }

    public Map<String, Object> account(String username) {
        var rows = db.queryForList("SELECT id,username,display_name AS \"displayName\",password_hash AS \"passwordHash\",enabled FROM staff_accounts WHERE username=?", username);
        if (rows.isEmpty()) throw new ApiException(401, "UNAUTHENTICATED", "Vui lòng đăng nhập.");
        return rows.getFirst();
    }

    public Map<String, Object> profile(String username) {
        var account = account(username);
        if (!Boolean.TRUE.equals(account.get("enabled"))) throw new ApiException(401, "UNAUTHENTICATED", "Vui lòng đăng nhập.");
        return Map.of("id", account.get("id"), "username", account.get("username"), "displayName", account.get("displayName"));
    }

    public UUID actor(String username) { return (UUID) profile(username).get("id"); }
}
