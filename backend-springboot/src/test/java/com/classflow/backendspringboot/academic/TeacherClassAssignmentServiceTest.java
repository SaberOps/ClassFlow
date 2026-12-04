package com.classflow.backendspringboot.academic;

import com.classflow.backendspringboot.common.exception.NotFoundException;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.contains;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class TeacherClassAssignmentServiceTest {
    @Test
    void assigningTheSameTeacherToAClassIsIdempotent() {
        JdbcTemplate jdbc = mock(JdbcTemplate.class);
        when(jdbc.queryForObject(contains("role='TEACHER'"), eq(Integer.class), eq(3L))).thenReturn(1);
        when(jdbc.queryForObject(contains("FROM classes WHERE id=?"), eq(Integer.class), eq(8L))).thenReturn(1);
        TeacherClassAssignmentService service = new TeacherClassAssignmentService(jdbc);

        service.assign(3L, 8L);
        service.assign(3L, 8L);

        verify(jdbc, org.mockito.Mockito.times(2))
                .update(contains("ON DUPLICATE KEY UPDATE"), eq(3L), eq(8L));
    }

    @Test
    void assignmentRejectsNonTeacherAccounts() {
        JdbcTemplate jdbc = mock(JdbcTemplate.class);
        when(jdbc.queryForObject(contains("role='TEACHER'"), eq(Integer.class), eq(3L))).thenReturn(0);
        TeacherClassAssignmentService service = new TeacherClassAssignmentService(jdbc);

        assertThrows(NotFoundException.class, () -> service.assign(3L, 8L));

        verify(jdbc, never()).update(contains("ON DUPLICATE KEY UPDATE"), eq(3L), eq(8L));
    }
}
