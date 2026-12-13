package vn.dinofitness.identity;

import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(name = "app.bootstrap-staff.enabled", havingValue = "true")
class StaffProvisioning implements ApplicationRunner {
    private final JdbcTemplate db;
    private final PasswordEncoder passwords;
    private final String username;
    private final String displayName;
    private final String password;

    StaffProvisioning(JdbcTemplate db, PasswordEncoder passwords,
        @Value("${STAFF_BOOTSTRAP_USERNAME:}") String username,
        @Value("${STAFF_BOOTSTRAP_NAME:}") String displayName,
        @Value("${STAFF_BOOTSTRAP_PASSWORD:}") String password) {
        this.db = db; this.passwords = passwords; this.username = username; this.displayName = displayName; this.password = password;
    }

    @Override public void run(ApplicationArguments args) {
        if (!username.matches("[a-zA-Z0-9._-]{3,64}") || displayName.isBlank() || displayName.length() > 100 || password.length() < 12 || password.length() > 64)
            throw new IllegalStateException("Staff provisioning requires a valid username, name and a 12–64 character password in environment variables.");
        db.update("INSERT INTO staff_accounts(id,username,display_name,password_hash) VALUES (?,?,?,?) ON CONFLICT(username) DO NOTHING",
            UUID.randomUUID(), username, displayName, passwords.encode(password));
    }
}
