package com.classflow.backendspringboot.admin.timetable;

import com.classflow.backendspringboot.student.course.Course;
import com.classflow.backendspringboot.student.timetable.TimetableSession;
import com.classflow.backendspringboot.user.User;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.Instant;
import java.util.List;

import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.contains;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ScheduleChangeNotificationServiceTest {
    @Mock JdbcTemplate jdbc;

    @Test
    void cancellationFallsBackToTheCourseTeacherWhenSessionTeacherIsUnset() {
        User teacher = new User();
        teacher.setId(7L);
        Course course = new Course();
        course.setTitle("Biologie");
        course.setTeacher(teacher);
        TimetableSession session = new TimetableSession();
        ReflectionTestUtils.setField(session, "id", 12L);
        session.setCourse(course);
        session.setStartsAt(Instant.parse("2026-12-03T09:00:00Z"));
        session.setChangeVersion(2);

        when(jdbc.queryForList(anyString(), eq(Long.class), eq(7L))).thenReturn(List.of(7L));

        new ScheduleChangeNotificationService(jdbc).publish(
                session, 3L, null, null, true, false);

        verify(jdbc).update(contains("INSERT INTO notifications"), eq(7L),
                eq("Séance annulée"), contains("est annulée"), eq("/teacher/timetable"),
                eq("session-change:12:2:7"));
    }
}
