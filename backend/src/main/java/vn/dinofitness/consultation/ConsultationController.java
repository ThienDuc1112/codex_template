package vn.dinofitness.consultation;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.security.Principal;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import vn.dinofitness.identity.StaffDirectory;

@RestController
@RequestMapping("/api/v1")
class ConsultationController {
    record Submit(@NotBlank @Size(max=100) String fullName,@NotBlank @Size(max=30) String phone,@Size(max=1000) String message,@NotNull @AssertTrue Boolean consent,@NotBlank String consentVersion,@NotNull UUID requestId) {}
    record Edit(@NotBlank String status,@NotNull @PositiveOrZero Long version) {}
    private final ConsultationService consultations;
    private final StaffDirectory staff;
    ConsultationController(ConsultationService consultations,StaffDirectory staff) {this.consultations=consultations;this.staff=staff;}
    @PostMapping("/public/consultations") @ResponseStatus(HttpStatus.CREATED) Map<String,Object> submit(@Valid @RequestBody Submit request) {return consultations.receive(request.fullName(),request.phone(),request.message(),request.consent(),request.consentVersion(),request.requestId());}
    @GetMapping("/staff/consultations") Map<String,Object> list(@RequestParam(defaultValue="") String status,@RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="20") int size) {return consultations.list(status,page,size);}
    @GetMapping("/staff/consultations/{id}") Map<String,Object> detail(@PathVariable UUID id) {return consultations.detail(id);}
    @PatchMapping("/staff/consultations/{id}") Map<String,Object> edit(@PathVariable UUID id,@Valid @RequestBody Edit request,Principal principal) {return consultations.edit(id,request.status(),request.version(),staff.actor(principal.getName()));}
}
