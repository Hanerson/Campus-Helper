package com.campushelper.settlement;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

final class Allocation {
    record Share(String account, BigDecimal amount) {}

    static List<Share> split(BigDecimal budget, List<String> members) {
        var unit = budget.divide(BigDecimal.valueOf(members.size()));
        return members.stream().map(name -> payout(name, unit)).toList();
    }

    private static Share payout(String account, BigDecimal amount) {
        return new Share(account, amount.setScale(2, RoundingMode.HALF_UP));
    }
}
