package com.classflow.backendspringboot.student.course.task;

import com.classflow.backendspringboot.academic.enrollment.EnrollmentRepository;
import com.classflow.backendspringboot.common.exception.NotFoundException;
import com.classflow.backendspringboot.user.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class StudentCourseTaskServiceTest {
    @Mock EnrollmentRepository enrollments;
    @Mock CourseTaskRepository tasks;
    @Mock StudentCourseTaskCompletionRepository completions;

    private StudentCourseTaskService service;

    @BeforeEach
    void setUp() {
        service = new StudentCourseTaskService(enrollments, tasks, completions);
    }

    @Test
    void enrolledStudentCanMarkTaskComplete() {
        User student = student(8L);
        CourseTask task = new CourseTask();
        when(enrollments.existsByCourseIdAndStudentId(5L, 8L)).thenReturn(true);
        when(tasks.findByIdAndCourseId(12L, 5L)).thenReturn(Optional.of(task));
        when(completions.findByTaskIdAndStudentId(12L, 8L)).thenReturn(Optional.empty());

        var result = service.setCompletion(student, 5L, 12L, true);

        assertTrue(result.completed());
        assertEquals(12L, result.taskId());
        verify(completions).save(argThat(state -> state.isCompleted()
                && state.getTask() == task && state.getStudent() == student));
    }

    @Test
    void enrolledStudentCanUncheckACompletedTask() {
        User student = student(8L);
        CourseTask task = new CourseTask();
        StudentCourseTaskCompletion state = new StudentCourseTaskCompletion();
        state.setTask(task);
        state.setStudent(student);
        state.setCompleted(true);
        when(enrollments.existsByCourseIdAndStudentId(5L, 8L)).thenReturn(true);
        when(tasks.findByIdAndCourseId(12L, 5L)).thenReturn(Optional.of(task));
        when(completions.findByTaskIdAndStudentId(12L, 8L)).thenReturn(Optional.of(state));

        var result = service.setCompletion(student, 5L, 12L, false);

        assertFalse(result.completed());
        assertFalse(state.isCompleted());
        verify(completions).save(state);
    }

    @Test
    void studentCannotChangeTaskForAnUnenrolledCourse() {
        User student = student(8L);
        when(enrollments.existsByCourseIdAndStudentId(5L, 8L)).thenReturn(false);

        assertThrows(NotFoundException.class, () -> service.setCompletion(student, 5L, 12L, true));

        verifyNoInteractions(tasks, completions);
    }

    private static User student(long id) {
        User student = new User();
        student.setId(id);
        return student;
    }
}
