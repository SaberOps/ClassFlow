package com.classflow.backendspringboot.teacher.timetable;

import com.classflow.backendspringboot.student.timetable.TimetableSessionRepository;
import com.classflow.backendspringboot.user.User;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoMoreInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class TeacherTimetableServiceTest {
    @Mock TimetableSessionRepository sessions;

    @Test
    void rangeUsesOneInclusiveDateWindowForTheTeacher() {
        User teacher = new User();
        teacher.setId(7L);
        LocalDate date = LocalDate.of(2026, 12, 2);

        when(sessions.findForTeacherBetween(7L,
                Instant.parse("2026-12-02T00:00:00Z"),
                Instant.parse("2026-12-03T00:00:00Z"))).thenReturn(List.of());

        var response = new TeacherTimetableService(sessions).range(teacher, date, date);

        assertEquals(date, response.from());
        assertEquals(date, response.to());
        assertEquals(List.of(), response.sessions());
        verify(sessions).findForTeacherBetween(7L,
                Instant.parse("2026-12-02T00:00:00Z"),
                Instant.parse("2026-12-03T00:00:00Z"));
        verifyNoMoreInteractions(sessions);
    }
}
