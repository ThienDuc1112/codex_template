package vn.dinofitness.membership;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.security.Principal;
import java.time.LocalDate;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import vn.dinofitness.identity.StaffDirectory;

@RestController
@RequestMapping("/api/v1/staff")
class MembershipController {
    record Register(@NotNull UUID planId,@NotNull LocalDate startDate,@NotNull UUID requestId) {}
    record Renew(@NotNull UUID planId,@NotNull UUID requestId) {}
    record Cancel(@NotBlank @Size(max=500) String reason,@NotNull @PositiveOrZero Long version) {}
    private final MembershipService memberships;
    private final StaffDirectory staff;
    MembershipController(MembershipService memberships,StaffDirectory staff) {this.memberships=memberships;this.staff=staff;}
    @GetMapping("/members/{id}/memberships") Map<String,Object> list(@PathVariable UUID id,@RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="20") int size) {return memberships.list(id,page,size);}
    @PostMapping("/members/{id}/memberships") @ResponseStatus(HttpStatus.CREATED) Map<String,Object> register(@PathVariable UUID id,@Valid @RequestBody Register request,Principal principal) {return memberships.register(id,request.planId(),request.startDate(),request.requestId(),false,staff.actor(principal.getName()));}
    @PostMapping("/members/{id}/renewals") @ResponseStatus(HttpStatus.CREATED) Map<String,Object> renew(@PathVariable UUID id,@Valid @RequestBody Renew request,Principal principal) {return memberships.register(id,request.planId(),null,request.requestId(),true,staff.actor(principal.getName()));}
    @PostMapping("/memberships/{id}/cancel") Map<String,Object> cancel(@PathVariable UUID id,@Valid @RequestBody Cancel request,Principal principal) {return memberships.cancel(id,request.reason(),request.version(),staff.actor(principal.getName()));}
}
