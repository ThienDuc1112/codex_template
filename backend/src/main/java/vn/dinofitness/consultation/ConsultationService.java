package vn.dinofitness.consultation;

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
public class ConsultationService {
    private static final String SELECT="SELECT id,full_name AS \"fullName\",phone,message,consent_version AS \"consentVersion\",consent_at AS \"consentAt\",status,version,created_at AS \"createdAt\"";
    private final JdbcTemplate db;
    private final Operations operations;
    public ConsultationService(JdbcTemplate db,Operations operations) {this.db=db;this.operations=operations;}

    @Transactional public Map<String,Object> receive(String name,String phone,String message,Boolean consent,String consentVersion,UUID requestId) {
        if(!Boolean.TRUE.equals(consent)||!"contact-v1".equals(consentVersion)) throw ApiException.invalid("Vui lòng xác nhận đồng ý được liên hệ theo nội dung hiện tại.");
        String normalizedPhone=Operations.phone(phone);
        String text=message==null?"":message.trim();
        String fingerprint=Operations.fingerprint(name.trim(),normalizedPhone,text,consentVersion);
        db.queryForList("SELECT pg_advisory_xact_lock(hashtextextended(?,0))",requestId.toString());
        var rows=db.queryForList("SELECT id,payload_fingerprint FROM consultation_requests WHERE request_id=?",requestId);
        if(!rows.isEmpty()) {
            if(!fingerprint.equals(rows.getFirst().get("payload_fingerprint"))) throw ApiException.conflict("Mã yêu cầu đã được sử dụng cho nội dung khác.");
            return Map.of("id",rows.getFirst().get("id"),"status","RECEIVED");
        }
        UUID id=UUID.randomUUID();
        db.update("INSERT INTO consultation_requests(id,full_name,phone,message,consent_version,request_id,payload_fingerprint) VALUES (?,?,?,?,?,?,?)",id,name.trim(),normalizedPhone,text,consentVersion,requestId,fingerprint);
        return Map.of("id",id,"status","RECEIVED");
    }
    public Map<String,Object> list(String status,int page,int size) {
        if(status.isEmpty()) return operations.page(SELECT,"FROM consultation_requests",List.of(),page,size);
        validateStatus(status);
        return operations.page(SELECT,"FROM consultation_requests WHERE status=?",List.of(status),page,size);
    }
    public Map<String,Object> detail(UUID id) {return operations.one(SELECT+" FROM consultation_requests WHERE id=?",id);}
    private void validateStatus(String status) {if(!List.of("NEW","CONTACTED","CLOSED").contains(status)) throw ApiException.invalid("Trạng thái tư vấn không hợp lệ.");}
    @Transactional public Map<String,Object> edit(UUID id,String status,long version,UUID actor) {
        validateStatus(status); detail(id);
        if(db.update("UPDATE consultation_requests SET status=?,version=version+1,updated_at=CURRENT_TIMESTAMP WHERE id=? AND version=?",status,id,version)!=1)
            throw ApiException.conflict("Yêu cầu đã được cập nhật. Vui lòng tải lại.");
        operations.audit(actor,"CONSULTATION_UPDATED","CONSULTATION",id,"status",null);
        return detail(id);
    }
}
