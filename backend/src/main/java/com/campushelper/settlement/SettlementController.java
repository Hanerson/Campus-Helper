package com.campushelper.settlement;

import jakarta.validation.constraints.*;
import org.springframework.context.annotation.Profile;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@Profile("benchmark")
@RequestMapping("/__error-lab/settlements")
@Validated
public class SettlementController {
    @GetMapping("/preview")
    public Preview preview(
            @RequestParam @Min(1) @Max(1000000) int cents,
            @RequestParam @Pattern(regexp = "[A-Za-z]{1,8}:[01](,[A-Za-z]{1,8}:[01]){0,15}") String roster) {
        var members = Attendance.confirmed(roster);
        var shares = Allocation.split(BigDecimal.valueOf(cents, 2), members);
        return new Preview(shares);
    }

    public record Preview(List<Allocation.Share> shares) {}
}
