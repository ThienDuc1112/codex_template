package vn.dinofitness.member;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.security.Principal;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import vn.dinofitness.identity.StaffDirectory;

@RestController
@RequestMapping("/api/v1/staff/members")
class MemberController {
    record Profile(@NotBlank @Size(max=100) String fullName, @NotBlank @Size(max=30) String phone) {}
    record Edit(@NotBlank @Size(max=100) String fullName, @NotBlank @Size(max=30) String phone, @NotNull @PositiveOrZero Long version) {}
    record Archive(@NotBlank @Size(max=500) String reason, @NotNull @PositiveOrZero Long version) {}
    private final MemberService members;
    private final StaffDirectory staff;
    MemberController(MemberService members, StaffDirectory staff) { this.members = members; this.staff = staff; }
    @GetMapping Map<String, Object> list(@RequestParam(defaultValue="") String q, @RequestParam(defaultValue="false") boolean archived, @RequestParam(defaultValue="0") int page, @RequestParam(defaultValue="20") int size) { return members.list(q, archived, page, size); }
    @GetMapping("/{id}") Map<String, Object> detail(@PathVariable UUID id) { return members.detail(id); }
    @PostMapping @ResponseStatus(HttpStatus.CREATED) Map<String, Object> create(@Valid @RequestBody Profile request, Principal principal) { return members.create(request.fullName(), request.phone(), staff.actor(principal.getName())); }
    @PatchMapping("/{id}") Map<String, Object> edit(@PathVariable UUID id, @Valid @RequestBody Edit request, Principal principal) { return members.update(id, request.fullName(), request.phone(), request.version(), staff.actor(principal.getName())); }
    @PostMapping("/{id}/archive") Map<String, Object> archive(@PathVariable UUID id, @Valid @RequestBody Archive request, Principal principal) { return members.archive(id, request.reason(), request.version(), staff.actor(principal.getName())); }
}
