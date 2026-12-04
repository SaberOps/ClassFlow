package com.classflow.backendspringboot.student.timetable;

import com.classflow.backendspringboot.user.User;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;

@Service
public class StudentTimetableService {

    private final TimetableSessionRepository sessions;

    public StudentTimetableService(TimetableSessionRepository sessions) {
        this.sessions = sessions;
    }

    @Transactional(readOnly = true)
    public TimetableDtos.WeekResponse week(User student, LocalDate start) {
        var dateRange = new TimetableDateRange(start, start.plusDays(6));
        return new TimetableDtos.WeekResponse(sessionsForRange(student, dateRange));
    }

    @Transactional(readOnly = true)
    public TimetableDtos.RangeResponse range(User student, LocalDate from, LocalDate to) {
        var dateRange = new TimetableDateRange(from, to);
        return new TimetableDtos.RangeResponse(from, to, sessionsForRange(student, dateRange));
    }

    private List<TimetableDtos.SessionItem> sessionsForRange(
            User student, TimetableDateRange dateRange) {
        return sessions.findForStudentClassBetween(
                student.getId(), dateRange.startInclusive(), dateRange.endExclusive()).stream()
                .sorted(Comparator.comparing(TimetableSession::getStartsAt))
                .map(s -> new TimetableDtos.SessionItem(
                        s.getId(),
                        s.getCourse().getId(),
                        s.getCourse().getTitle(),
                        teacherName(s),
                        s.getAcademicClass() == null ? null : s.getAcademicClass().getName(),
                        s.getStartsAt(),
                        s.getEndsAt(),
                        s.getRoom(),
                        s.getMeetingUrl(),
                        s.isCancelled(),
                        s.isLastMinuteChange(),
                        s.getChangeNote()))
                .toList();
    }

    private static String teacherName(TimetableSession session) {
        var teacher = session.getTeacher() == null
                ? session.getCourse().getTeacher()
                : session.getTeacher();
        return teacher.getFirstName() + " " + teacher.getLastName();
    }
}