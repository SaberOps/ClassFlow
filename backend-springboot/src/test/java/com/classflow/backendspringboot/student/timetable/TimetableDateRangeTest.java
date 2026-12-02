package com.classflow.backendspringboot.student.timetable;

import org.junit.jupiter.api.Test;

import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class TimetableDateRangeTest {

    @Test
    void rejectsReversedOrOverlongRanges() {
        LocalDate from = LocalDate.of(2026, 12, 1);

        assertThrows(IllegalArgumentException.class,
                () -> new TimetableDateRange(from.plusDays(1), from));
        assertThrows(IllegalArgumentException.class,
                () -> new TimetableDateRange(from, from.plusDays(42)));
        assertThrows(IllegalArgumentException.class,
                () -> new TimetableDateRange(LocalDate.MAX, LocalDate.MAX));
    }

    @Test
    void allowsTheSixWeekCalendarWindow() {
        LocalDate from = LocalDate.of(2026, 12, 1);
        TimetableDateRange range = new TimetableDateRange(from, from.plusDays(41));

        assertEquals(from, range.from());
        assertEquals(from.plusDays(41), range.to());
    }
}
