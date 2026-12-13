package vn.dinofitness.member;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.dinofitness.shared.ApiException;
import vn.dinofitness.shared.Operations;

@Service
@Transactional(readOnly = true)
public class MemberService {
    public static final String SELECT = "SELECT id,member_code AS \"memberCode\",full_name AS \"fullName\",phone,archived_at AS \"archivedAt\",archive_reason AS \"archiveReason\",version,created_at AS \"createdAt\"";
    private final JdbcTemplate db;
    private final Operations operations;
    public MemberService(JdbcTemplate db, Operations operations) { this.db = db; this.operations = operations; }

    public Map<String, Object> list(String query, boolean archived, int page, int size) {
        if (query.length() > 100) throw ApiException.invalid("Từ khóa quá dài.");
        String pattern = "%" + query.trim().replace("!", "!!").replace("%", "!%").replace("_", "!_") + "%";
        return operations.page(SELECT, "FROM members WHERE (archived_at IS NOT NULL)=? AND (full_name ILIKE ? ESCAPE '!' OR phone ILIKE ? ESCAPE '!' OR member_code ILIKE ? ESCAPE '!')",
            List.of(archived, pattern, pattern, pattern), page, size);
    }

    public Map<String, Object> detail(UUID id) { return operations.one(SELECT + " FROM members WHERE id=?", id); }

    @Transactional
    public Map<String, Object> create(String name, String phone, UUID actor) {
        UUID id = UUID.randomUUID();
        db.update("INSERT INTO members(id,member_code,full_name,phone) VALUES (?,?,?,?)", id, "DF-" + id.toString().toUpperCase(java.util.Locale.ROOT), name.trim(), Operations.phone(phone));
        operations.audit(actor, "MEMBER_CREATED", "MEMBER", id, "fullName,phone", null);
        return detail(id);
    }

    @Transactional
    public Map<String, Object> update(UUID id, String name, String phone, long version, UUID actor) {
        detail(id);
        int changed = db.update("UPDATE members SET full_name=?,phone=?,version=version+1,updated_at=CURRENT_TIMESTAMP WHERE id=? AND version=?", name.trim(), Operations.phone(phone), id, version);
        if (changed != 1) throw ApiException.conflict("Hồ sơ đã thay đổi. Vui lòng tải lại.");
        operations.audit(actor, "MEMBER_UPDATED", "MEMBER", id, "fullName,phone", null);
        return detail(id);
    }

    @Transactional
    public Map<String, Object> archive(UUID id, String reason, long version, UUID actor) {
        operations.one("SELECT id FROM members WHERE id=? FOR UPDATE", id);
        int changed = db.update("UPDATE members SET archived_at=CURRENT_TIMESTAMP,archive_reason=?,version=version+1,updated_at=CURRENT_TIMESTAMP WHERE id=? AND version=? AND archived_at IS NULL", reason.trim(), id, version);
        if (changed != 1) throw ApiException.conflict("Hồ sơ đã lưu trữ hoặc đã thay đổi. Vui lòng tải lại.");
        operations.audit(actor, "MEMBER_ARCHIVED", "MEMBER", id, "archivedAt", reason.trim());
        return detail(id);
    }
}
