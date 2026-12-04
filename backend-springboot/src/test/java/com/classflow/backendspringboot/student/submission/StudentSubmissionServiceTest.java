package com.classflow.backendspringboot.student.submission;

import com.classflow.backendspringboot.academic.enrollment.EnrollmentRepository;
import com.classflow.backendspringboot.common.FileStorageService;
import com.classflow.backendspringboot.common.exception.ConflictException;
import com.classflow.backendspringboot.common.exception.NotFoundException;
import com.classflow.backendspringboot.student.assignment.Assignment;
import com.classflow.backendspringboot.student.assignment.AssignmentRepository;
import com.classflow.backendspringboot.student.course.Course;
import com.classflow.backendspringboot.user.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class StudentSubmissionServiceTest {
    @Mock
    AssignmentRepository assignments;
    @Mock
    SubmissionRepository submissions;
    @Mock
    EnrollmentRepository enrollments;
    @Mock
    FileStorageService files;
    @InjectMocks
    StudentSubmissionService service;

    private User student;
    private Assignment assignment;

    @BeforeEach
    void setUp() {
        student = new User();
        student.setId(7L);
        Course course = new Course();
        course.setId(4L);
        assignment = new Assignment();
        assignment.setCourse(course);
        assignment.setDueAt(Instant.now().plusSeconds(3600));
        when(assignments.findById(12L)).thenReturn(Optional.of(assignment));
        when(enrollments.existsByCourseIdAndStudentId(4L, 7L)).thenReturn(true);
        when(submissions.findByAssignmentIdAndStudentId(12L, 7L)).thenReturn(Optional.empty());
    }

    @Test
    void persistsTheOwnedFilesStoredNameInsteadOfTheClientSuppliedName() {
        when(files.requireOwnedFile("/api/files/18", 7L))
                .thenReturn(new FileStorageService.StoredFile(18L, "work.pdf", "application/pdf", "/api/files/18"));

        SubmissionDtos.SubmissionDto result = service.submit(
                student, 12L, new SubmissionDtos.SubmitRequest("forged.exe", "/api/files/18", "Done"));

        assertEquals("work.pdf", result.fileName());
        assertEquals("/api/files/18", result.fileUrl());
        verify(submissions).save(any(Submission.class));
    }

    @Test
    void rejectsFilesNotOwnedByTheStudent() {
        when(files.requireOwnedFile("/api/files/18", 7L))
                .thenThrow(new NotFoundException("File not found"));

        assertThrows(NotFoundException.class, () -> service.submit(
                student, 12L, new SubmissionDtos.SubmitRequest("work.pdf", "/api/files/18", null)));

        verify(submissions, never()).save(any(Submission.class));
    }

    @Test
    void rejectsLateSubmissionBeforeLookingUpAnUploadedFile() {
        assignment.setDueAt(Instant.now().minusSeconds(1));

        assertThrows(ConflictException.class, () -> service.submit(
                student, 12L, new SubmissionDtos.SubmitRequest("work.pdf", "/api/files/18", null)));

        verifyNoInteractions(files);
        verify(submissions, never()).save(any(Submission.class));
    }
}
