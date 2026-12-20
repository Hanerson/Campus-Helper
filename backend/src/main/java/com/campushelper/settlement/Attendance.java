package com.campushelper.settlement;

import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;

record Attendance(String account, boolean present) {
    static List<String> confirmed(String roster) {
        var entries = Arrays.stream(roster.split(","))
                .map(Attendance::parse)
                .distinct()
                .collect(Collectors.toMap(Attendance::account, Attendance::present));
        return entries.keySet().stream().filter(entries::get).sorted().toList();
    }

    private static Attendance parse(String token) {
        var fields = token.split(":");
        return new Attendance(fields[0].toLowerCase(Locale.ROOT), fields[1].equals("1"));
    }
}
