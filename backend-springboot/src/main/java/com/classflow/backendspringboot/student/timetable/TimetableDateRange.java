package com.classflow.backendspringboot.student.timetable;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;

public record TimetableDateRange(LocalDate from, LocalDate to) {
    private static final long MAX_DAYS = 42;

    public TimetableDateRange {
        if (from == null || to == null || to.isBefore(from)) {
            throw new IllegalArgumentException("The end date must be on or after the start date");
        }
        if (to.equals(LocalDate.MAX)) {
            throw new IllegalArgumentException("The end date is outside the supported range");
        }
        if (ChronoUnit.DAYS.between(from, to) >= MAX_DAYS) {
            throw new IllegalArgumentException("A timetable range cannot exceed 42 days");
        }
    }

    public Instant startInclusive() {
        return from.atStartOfDay().toInstant(ZoneOffset.UTC);
    }

    public Instant endExclusive() {
        return to.plusDays(1).atStartOfDay().toInstant(ZoneOffset.UTC);
    }
}
