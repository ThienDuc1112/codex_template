package vn.dinofitness.membership;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.dinofitness.shared.ApiException;
import vn.dinofitness.shared.Operations;

@Service
@Transactional(readOnly=true)
public class PlanService {
    public static final String SELECT = "SELECT id,code,name,duration_days AS \"durationDays\",active,version,created_at AS \"createdAt\"";
    private final JdbcTemplate db;
    private final Operations operations;
    public PlanService(JdbcTemplate db, Operations operations) { this.db=db; this.operations=operations; }
    public Map<String, Object> list(Boolean active, int page, int size) {
        return active == null ? operations.page(SELECT, "FROM membership_plans", List.of(), page, size)
            : operations.page(SELECT, "FROM membership_plans WHERE active=?", List.of(active), page, size);
    }
    public Map<String, Object> detail(UUID id) { return operations.one(SELECT + " FROM membership_plans WHERE id=?", id); }
    @Transactional public Map<String, Object> create(String code, String name, int days, UUID actor) {
        UUID id=UUID.randomUUID();
        db.update("INSERT INTO membership_plans(id,code,name,duration_days) VALUES (?,?,?,?)", id, code.trim().toUpperCase(java.util.Locale.ROOT), name.trim(), days);
        operations.audit(actor,"PLAN_CREATED","PLAN",id,"code,name,durationDays",null);
        return detail(id);
    }
    @Transactional public Map<String, Object> edit(UUID id, String name, int days, boolean active, long version, UUID actor) {
        detail(id);
        if (db.update("UPDATE membership_plans SET name=?,duration_days=?,active=?,version=version+1,updated_at=CURRENT_TIMESTAMP WHERE id=? AND version=?",name.trim(),days,active,id,version)!=1)
            throw ApiException.conflict("Gói tập đã thay đổi. Vui lòng tải lại.");
        operations.audit(actor,"PLAN_UPDATED","PLAN",id,"name,durationDays,active",null);
        return detail(id);
    }
}
