package com.classflow.backendspringboot.student.timetable;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public final class TimetableDtos {
    private TimetableDtos() {}

    public record SessionItem(
            Long id,
            Long courseId,
            String courseTitle,
            String teacherName,
            String className,
            Instant startsAt,
            Instant endsAt,
            String room,
            String meetingUrl,
            boolean cancelled,
            boolean lastMinuteChange,
            String changeNote
    ) {}

    public record WeekResponse(List<SessionItem> sessions) {}

    public record RangeResponse(LocalDate from, LocalDate to, List<SessionItem> sessions) {}
}