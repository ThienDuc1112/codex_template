package vn.dinofitness.membership;

import java.sql.Date;
import java.time.Clock;
import java.time.LocalDate;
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
public class MembershipService {
    private final JdbcTemplate db;
    private final Operations operations;
    private final PlanService plans;
    private final Clock clock;
    public MembershipService(JdbcTemplate db,Operations operations,PlanService plans,Clock clock) { this.db=db;this.operations=operations;this.plans=plans;this.clock=clock; }
    private final String select="SELECT id,member_id AS \"memberId\",plan_id AS \"planId\",plan_code AS \"planCode\",plan_name AS \"planName\",duration_days AS \"durationDays\",start_date AS \"startDate\",end_date AS \"endDate\",cancelled_at AS \"cancelledAt\",cancel_reason AS \"cancelReason\",version,created_at AS \"createdAt\"";

    private Map<String,Object> status(Map<String,Object> membership) {
        var result=new java.util.LinkedHashMap<>(membership);
        LocalDate today=LocalDate.now(clock);
        LocalDate start=((Date)membership.get("startDate")).toLocalDate();
        LocalDate end=((Date)membership.get("endDate")).toLocalDate();
        result.put("startDate",start.toString()); result.put("endDate",end.toString());
        result.put("status",membership.get("cancelledAt")!=null?"CANCELLED":today.isBefore(start)?"UPCOMING":today.isAfter(end)?"EXPIRED":"ACTIVE");
        return result;
    }

    public Map<String,Object> list(UUID memberId,int page,int size) {
        operations.one("SELECT id FROM members WHERE id=?",memberId);
        var result=new java.util.LinkedHashMap<>(operations.page(select,"FROM memberships WHERE member_id=?",List.of(memberId),page,size));
        @SuppressWarnings("unchecked") var items=(List<Map<String,Object>>)result.get("items");
        result.put("items",items.stream().map(this::status).toList()); return result;
    }

    @Transactional public Map<String,Object> register(UUID member,UUID plan,LocalDate requestedStart,UUID requestId,boolean renewal,UUID actor) {
        var memberRow=operations.one("SELECT id,archived_at FROM members WHERE id=? FOR UPDATE",member);
        String operation=renewal?"RENEW":"REGISTER";
        String fingerprint=Operations.fingerprint(operation,plan.toString(),renewal?"":requestedStart.toString());
        var previous=db.queryForList(select+",payload_fingerprint FROM memberships WHERE member_id=? AND request_id=?",member,requestId);
        if (!previous.isEmpty()) {
            var row=previous.getFirst();
            if (!fingerprint.equals(row.remove("payload_fingerprint"))) throw ApiException.conflict("Mã thao tác đã được dùng cho yêu cầu khác.");
            return status(row);
        }
        if (memberRow.get("archived_at")!=null) throw ApiException.conflict("Hồ sơ đã lưu trữ, không thể đăng ký gói mới.");
        var planRow=operations.one(PlanService.SELECT+" FROM membership_plans WHERE id=? FOR SHARE",plan);
        if (!Boolean.TRUE.equals(planRow.get("active"))) throw ApiException.conflict("Gói tập đã ngừng sử dụng.");
        LocalDate start=requestedStart;
        if (renewal) {
            Date last=db.queryForObject("SELECT max(end_date) FROM memberships WHERE member_id=? AND cancelled_at IS NULL",Date.class,member);
            start=last==null||last.toLocalDate().isBefore(LocalDate.now(clock))?LocalDate.now(clock):last.toLocalDate().plusDays(1);
        }
        if (start.getYear()<1||start.getYear()>9999) throw ApiException.invalid("Ngày bắt đầu không hợp lệ.");
        LocalDate end;
        try { end=start.plusDays(((Number)planRow.get("durationDays")).longValue()-1); }
        catch (java.time.DateTimeException error) { throw ApiException.invalid("Thời hạn gói không hợp lệ."); }
        if(end.getYear()>9999) throw ApiException.invalid("Thời hạn gói không hợp lệ.");
        if (db.queryForObject("SELECT count(*) FROM memberships WHERE member_id=? AND cancelled_at IS NULL AND start_date<=? AND end_date>=?",Long.class,member,Date.valueOf(end),Date.valueOf(start))>0)
            throw ApiException.conflict("Thời hạn bị chồng với một kỳ đăng ký đã có.");
        UUID id=UUID.randomUUID();
        db.update("INSERT INTO memberships(id,member_id,plan_id,plan_code,plan_name,duration_days,start_date,end_date,request_id,operation_type,payload_fingerprint) VALUES (?,?,?,?,?,?,?,?,?,?,?)",
            id,member,plan,planRow.get("code"),planRow.get("name"),planRow.get("durationDays"),Date.valueOf(start),Date.valueOf(end),requestId,operation,fingerprint);
        operations.audit(actor,renewal?"MEMBERSHIP_RENEWED":"MEMBERSHIP_CREATED","MEMBERSHIP",id,"planId,startDate,endDate",null);
        return status(operations.one(select+" FROM memberships WHERE id=?",id));
    }

    @Transactional public Map<String,Object> cancel(UUID id,String reason,long version,UUID actor) {
        var row=operations.one(select+" FROM memberships WHERE id=?",id);
        operations.one("SELECT id FROM members WHERE id=? FOR UPDATE",row.get("memberId"));
        if(db.update("UPDATE memberships SET cancelled_at=CURRENT_TIMESTAMP,cancel_reason=?,version=version+1 WHERE id=? AND version=? AND cancelled_at IS NULL",reason.trim(),id,version)!=1)
            throw ApiException.conflict("Kỳ đăng ký đã thay đổi hoặc đã hủy.");
        operations.audit(actor,"MEMBERSHIP_CANCELLED","MEMBERSHIP",id,"cancelledAt",reason.trim());
        return status(operations.one(select+" FROM memberships WHERE id=?",id));
    }
}
