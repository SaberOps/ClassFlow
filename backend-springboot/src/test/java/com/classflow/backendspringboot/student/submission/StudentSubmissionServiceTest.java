package com.classflow.backendspringboot.student.submission;

import com.classflow.backendspringboot.academic.enrollment.EnrollmentRepository;
import com.classflow.backendspringboot.common.AssignmentStatus;
import com.classflow.backendspringboot.common.FileStorageService;
import com.classflow.backendspringboot.common.exception.ConflictException;
import com.classflow.backendspringboot.student.assignment.Assignment;
import com.classflow.backendspringboot.student.assignment.AssignmentRepository;
import com.classflow.backendspringboot.student.course.Course;
import com.classflow.backendspringboot.user.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class StudentSubmissionServiceTest {
    @Mock AssignmentRepository assignments;
    @Mock SubmissionRepository submissions;
    @Mock EnrollmentRepository enrollments;
    @Mock FileStorageService files;
    private StudentSubmissionService service;

    @BeforeEach
    void setUp() {
        service = new StudentSubmissionService(assignments, submissions, enrollments, files);
    }

    @Test
    void enrolledStudentCanSubmitOwnedFileAndReceivesReceipt() {
        User student = student(8L);
        Assignment assignment = assignment(41L, Instant.now().plusSeconds(3600));
        when(assignments.findById(41L)).thenReturn(Optional.of(assignment));
        when(enrollments.existsByCourseIdAndStudentId(5L, 8L)).thenReturn(true);
        when(files.isOwnedBy(91L, 8L)).thenReturn(true);
        when(submissions.save(any())).thenAnswer(invocation -> {
            return invocation.getArgument(0);
        });

        var result = service.submit(student, 41L,
                new SubmissionDtos.SubmitRequest("essay.pdf", "/api/files/91", "Ready for review"));

        assertEquals(AssignmentStatus.SUBMITTED, result.status());
        assertNotNull(result.submittedAt());
        ArgumentCaptor<Submission> captor = ArgumentCaptor.forClass(Submission.class);
        verify(submissions).save(captor.capture());
        assertEquals(student, captor.getValue().getStudent());
        assertEquals(assignment, captor.getValue().getAssignment());
        assertEquals("essay.pdf", captor.getValue().getFileName());
    }

    @Test
    void rejectsLateSubmissionAndUnownedOrExternalFiles() {
        User student = student(8L);
        when(assignments.findById(41L)).thenReturn(Optional.of(assignment(41L, Instant.now().minusSeconds(1))));
        when(enrollments.existsByCourseIdAndStudentId(5L, 8L)).thenReturn(true);
        assertThrows(ConflictException.class, () -> service.submit(student, 41L,
                new SubmissionDtos.SubmitRequest("essay.pdf", "/api/files/91", null)));
        verify(files, never()).isOwnedBy(anyLong(), anyLong());

        when(assignments.findById(42L)).thenReturn(Optional.of(assignment(42L, Instant.now().plusSeconds(3600))));
        assertThrows(IllegalArgumentException.class, () -> service.submit(student, 42L,
                new SubmissionDtos.SubmitRequest("essay.pdf", "https://example.test/essay.pdf", null)));
        when(files.isOwnedBy(91L, 8L)).thenReturn(false);
        assertThrows(IllegalArgumentException.class, () -> service.submit(student, 42L,
                new SubmissionDtos.SubmitRequest("essay.pdf", "/api/files/91", null)));
        verify(submissions, never()).save(any());
    }

    @Test
    void enrolledStudentCanReplaceAnUnreviewedSubmissionBeforeDeadline() {
        User student = student(8L);
        Assignment assignment = assignment(41L, Instant.now().plusSeconds(3600));
        Submission existing = new Submission();
        existing.setAssignment(assignment);
        existing.setStudent(student);
        existing.setStatus(AssignmentStatus.SUBMITTED);
        when(assignments.findById(41L)).thenReturn(Optional.of(assignment));
        when(enrollments.existsByCourseIdAndStudentId(5L, 8L)).thenReturn(true);
        when(files.isOwnedBy(92L, 8L)).thenReturn(true);
        when(submissions.findByAssignmentIdAndStudentId(41L, 8L)).thenReturn(Optional.of(existing));
        when(submissions.save(existing)).thenReturn(existing);

        var result = service.submit(student, 41L,
                new SubmissionDtos.SubmitRequest("essay-v2.pdf", "/api/files/92", "Updated version"));

        assertEquals(AssignmentStatus.SUBMITTED, result.status());
        assertEquals("essay-v2.pdf", existing.getFileName());
        assertEquals("/api/files/92", existing.getFileUrl());
        assertEquals("Updated version", existing.getComment());
        assertEquals(AssignmentStatus.SUBMITTED, existing.getStatus());
        verify(submissions).save(existing);
    }

    private static User student(long id) {
        User user = new User();
        user.setId(id);
        return user;
    }

    private static Assignment assignment(long id, Instant dueAt) {
        Course course = new Course();
        course.setId(5L);
        Assignment assignment = new Assignment();
        assignment.setId(id);
        assignment.setCourse(course);
        assignment.setDueAt(dueAt);
        return assignment;
    }
}
