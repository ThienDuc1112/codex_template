package vn.dinofitness.shared;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Clock;
import java.time.ZoneId;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
public class Operations {
    private final JdbcTemplate db;
    public Operations(JdbcTemplate db) { this.db = db; }

    public Map<String, Object> one(String sql, Object... arguments) {
        var rows = db.queryForList(sql, arguments);
        if (rows.isEmpty()) throw ApiException.notFound();
        return rows.getFirst();
    }

    public void audit(UUID actor, String action, String type, UUID id, String fields, String reason) {
        db.update("INSERT INTO audit_events(id,actor_id,action,entity_type,entity_id,changed_fields,reason) VALUES (?,?,?,?,?,?,?)",
            UUID.randomUUID(), actor, action, type, id, fields, reason);
    }

    public Map<String, Object> page(String select, String from, List<Object> params, int page, int size) {
        if (page < 0 || page > 100000 || size < 1 || size > 100) throw ApiException.invalid("Phân trang không hợp lệ.");
        Long total = db.queryForObject("SELECT count(*) " + from, Long.class, params.toArray());
        var args = new java.util.ArrayList<>(params);
        args.add(size);
        args.add((long) page * size);
        var items = db.queryForList(select + " " + from + " ORDER BY created_at DESC,id DESC LIMIT ? OFFSET ?", args.toArray());
        return Map.of("items", items, "page", page, "size", size, "totalElements", total == null ? 0 : total);
    }

    public static String phone(String value) {
        String normalized = value.trim().replaceAll("[\\s().-]", "");
        if (!normalized.matches("\\+?[0-9]{8,15}")) throw ApiException.invalid("Số điện thoại không hợp lệ (8–15 chữ số).");
        return normalized;
    }

    public static String fingerprint(String... values) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            for (String value : values) {
                byte[] bytes = value.getBytes(StandardCharsets.UTF_8);
                digest.update(java.nio.ByteBuffer.allocate(4).putInt(bytes.length).array());
                digest.update(bytes);
            }
            return HexFormat.of().formatHex(digest.digest());
        } catch (java.security.NoSuchAlgorithmException error) { throw new IllegalStateException(error); }
    }
}

@Configuration(proxyBeanMethods = false)
class BusinessClockConfiguration {
    @Bean Clock businessClock() { return Clock.system(ZoneId.of("Asia/Ho_Chi_Minh")); }
}
