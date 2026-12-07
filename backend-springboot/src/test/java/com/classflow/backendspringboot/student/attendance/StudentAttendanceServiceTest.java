package com.classflow.backendspringboot.student.attendance;

import com.classflow.backendspringboot.academic.enrollment.EnrollmentRepository;
import com.classflow.backendspringboot.common.AttendanceStatus;
import com.classflow.backendspringboot.student.course.Course;
import com.classflow.backendspringboot.student.timetable.TimetableSession;
import org.springframework.test.util.ReflectionTestUtils;
import com.classflow.backendspringboot.user.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class StudentAttendanceServiceTest {
    @Mock AttendanceRecordRepository attendance;
    @Mock EnrollmentRepository enrollments;

    private StudentAttendanceService service;

    @BeforeEach
    void setUp() {
        service = new StudentAttendanceService(attendance, enrollments);
    }

    @Test
    void overviewCalculatesCountsAndPresenceRateForTheCurrentStudent() {
        User student = new User();
        student.setId(8L);
        Course course = new Course();
        course.setId(5L);
        course.setTitle("Biologie");
        when(attendance.findByStudentIdOrderByRecordedAtDesc(8L)).thenReturn(List.of());
        when(enrollments.findActiveCoursesByStudentId(8L)).thenReturn(List.of(course));
        when(attendance.countByStudentCourseStatus(8L, 5L, AttendanceStatus.PRESENT)).thenReturn(6L);
        when(attendance.countByStudentCourseStatus(8L, 5L, AttendanceStatus.ABSENT)).thenReturn(2L);
        when(attendance.countByStudentCourseStatus(8L, 5L, AttendanceStatus.LATE)).thenReturn(2L);

        var summary = service.overview(student).byCourse().getFirst();

        assertEquals("Biologie", summary.courseTitle());
        assertEquals(6L, summary.present());
        assertEquals(2L, summary.absent());
        assertEquals(2L, summary.late());
        assertEquals(60.0, summary.presenceRate());
        verify(attendance).findByStudentIdOrderByRecordedAtDesc(8L);
        verify(enrollments).findActiveCoursesByStudentId(8L);
    }

    @Test
    void courseWithoutAttendanceUsesNeutralFullRateAndZeroCounts() {
        User student = new User();
        student.setId(8L);
        Course course = new Course();
        course.setId(5L);
        when(attendance.findByStudentIdOrderByRecordedAtDesc(8L)).thenReturn(List.of());
        when(enrollments.findActiveCoursesByStudentId(8L)).thenReturn(List.of(course));

        var summary = service.overview(student).byCourse().getFirst();

        assertEquals(0L, summary.present());
        assertEquals(0L, summary.absent());
        assertEquals(0L, summary.late());
        assertEquals(100.0, summary.presenceRate());
    }

    @Test
    void historyContainsOnlyCurrentStudentRowsWithCourseDateAndStatus() {
        User student = new User();
        student.setId(8L);
        Course course = new Course();
        course.setId(5L);
        course.setTitle("Biologie");
        TimetableSession session = new TimetableSession();
        ReflectionTestUtils.setField(session, "id", 19L);
        session.setCourse(course);
        session.setStartsAt(java.time.Instant.parse("2026-11-18T08:00:00Z"));
        AttendanceRecord row = new AttendanceRecord();
        row.setStudent(student);
        row.setSession(session);
        row.setStatus(AttendanceStatus.ABSENT);
        when(attendance.findByStudentIdOrderByRecordedAtDesc(8L)).thenReturn(List.of(row));
        when(enrollments.findActiveCoursesByStudentId(8L)).thenReturn(List.of());

        var item = service.overview(student).history().getFirst();

        assertEquals("Biologie", item.courseTitle());
        assertEquals(java.time.Instant.parse("2026-11-18T08:00:00Z"), item.sessionStartsAt());
        assertEquals(AttendanceStatus.ABSENT, item.status());
        verify(attendance).findByStudentIdOrderByRecordedAtDesc(8L);
    }
}
