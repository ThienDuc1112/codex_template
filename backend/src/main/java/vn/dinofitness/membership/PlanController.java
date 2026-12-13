package vn.dinofitness.membership;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.security.Principal;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import vn.dinofitness.identity.StaffDirectory;

@RestController
@RequestMapping("/api/v1/staff/plans")
class PlanController {
    record Create(@NotBlank @Pattern(regexp="[a-zA-Z0-9_-]{1,32}") String code, @NotBlank @Size(max=100) String name, @NotNull @Min(1) @Max(3660) Integer durationDays) {}
    record Edit(@NotBlank @Size(max=100) String name, @NotNull @Min(1) @Max(3660) Integer durationDays, @NotNull Boolean active, @NotNull @PositiveOrZero Long version) {}
    private final PlanService plans;
    private final StaffDirectory staff;
    PlanController(PlanService plans, StaffDirectory staff) { this.plans=plans; this.staff=staff; }
    @GetMapping Map<String,Object> list(@RequestParam(required=false) Boolean active,@RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="20") int size) { return plans.list(active,page,size); }
    @PostMapping @ResponseStatus(HttpStatus.CREATED) Map<String,Object> create(@Valid @RequestBody Create request,Principal principal) { return plans.create(request.code(),request.name(),request.durationDays(),staff.actor(principal.getName())); }
    @PatchMapping("/{id}") Map<String,Object> edit(@PathVariable UUID id,@Valid @RequestBody Edit request,Principal principal) { return plans.edit(id,request.name(),request.durationDays(),request.active(),request.version(),staff.actor(principal.getName())); }
}
