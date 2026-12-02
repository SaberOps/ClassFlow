package com.classflow.backendspringboot.teacher.timetable;

import com.classflow.backendspringboot.student.timetable.TimetableDtos;
import com.classflow.backendspringboot.student.timetable.TimetableDateRange;
import com.classflow.backendspringboot.student.timetable.TimetableSession;
import com.classflow.backendspringboot.student.timetable.TimetableSessionRepository;
import com.classflow.backendspringboot.user.User;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class TeacherTimetableService {

    private final TimetableSessionRepository sessions;

    public TeacherTimetableService(TimetableSessionRepository sessions) {
        this.sessions = sessions;
    }

    @Transactional(readOnly = true)
    public TimetableDtos.WeekResponse week(User teacher, LocalDate start) {
        var dateRange = new TimetableDateRange(start, start.plusDays(6));
        return new TimetableDtos.WeekResponse(sessionsForRange(teacher, dateRange));
    }

    @Transactional(readOnly = true)
    public TimetableDtos.RangeResponse range(User teacher, LocalDate from, LocalDate to) {
        var dateRange = new TimetableDateRange(from, to);
        return new TimetableDtos.RangeResponse(from, to, sessionsForRange(teacher, dateRange));
    }

    private List<TimetableDtos.SessionItem> sessionsForRange(
            User teacher, TimetableDateRange dateRange) {
        return sessions.findForTeacherBetween(
                teacher.getId(), dateRange.startInclusive(), dateRange.endExclusive()).stream()
                .map(s -> new TimetableDtos.SessionItem(
                        s.getId(),
                        s.getCourse().getId(),
                        s.getCourse().getTitle(),
                        teacherName(s, teacher),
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

    private static String teacherName(
            TimetableSession session, User fallback) {
        User assignedTeacher = session.getTeacher() == null ? fallback : session.getTeacher();
        return assignedTeacher.getFirstName() + " " + assignedTeacher.getLastName();
    }
}