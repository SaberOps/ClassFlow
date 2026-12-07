package com.classflow.backendspringboot.student.assignment;

import com.classflow.backendspringboot.academic.enrollment.EnrollmentRepository;
import com.classflow.backendspringboot.common.AssignmentStatus;
import com.classflow.backendspringboot.student.course.Course;
import com.classflow.backendspringboot.student.submission.Submission;
import com.classflow.backendspringboot.student.submission.SubmissionRepository;
import com.classflow.backendspringboot.user.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class StudentAssignmentServiceTest {
    @Mock AssignmentRepository assignments;
    @Mock AssignmentAttachmentRepository attachments;
    @Mock SubmissionRepository submissions;
    @Mock EnrollmentRepository enrollments;
    private StudentAssignmentService service;

    @BeforeEach
    void setUp() {
        service = new StudentAssignmentService(assignments, attachments, submissions, enrollments);
    }

    @Test
    void listsOnlyRepositoryScopedWorkInDeadlineOrderWithSubmissionStatus() {
        User student = student(12L);
        Assignment first = assignment(1L, "Algebra", "Functions", Instant.now().plusSeconds(3600));
        Assignment second = assignment(2L, "History", "Ancient world", Instant.now().plusSeconds(7200));
        when(assignments.findAllForStudent(12L)).thenReturn(List.of(first, second));
        Submission submitted = new Submission();
        submitted.setAssignment(first);
        submitted.setStudent(student);
        submitted.setStatus(AssignmentStatus.SUBMITTED);
        submitted.setScore(null);
        when(submissions.findByStudentId(12L)).thenReturn(List.of(submitted));

        var result = service.list(student, null, null);

        assertEquals(List.of(1L, 2L), result.stream().map(AssignmentDtos.AssignmentListItem::id).toList());
        assertEquals(AssignmentStatus.SUBMITTED, result.get(0).status());
        assertEquals(AssignmentStatus.TODO, result.get(1).status());
        verify(assignments).findAllForStudent(12L);
    }

    @Test
    void returnsThisStudentsGradedWorkGroupedBySubjectAndNewestFirstWithinSubject() {
        User student = student(12L);
        Submission olderMath = gradedSubmission(assignment(1L, "Mathematics", "Functions", Instant.now()),
                new BigDecimal("8"), Instant.parse("2026-11-01T12:00:00Z"));
        Submission newerMath = gradedSubmission(assignment(2L, "Mathematics", "Geometry", Instant.now()),
                new BigDecimal("9"), Instant.parse("2026-11-10T12:00:00Z"));
        Submission science = gradedSubmission(assignment(3L, "Physics", "Motion", Instant.now()),
                new BigDecimal("7"), Instant.parse("2026-11-05T12:00:00Z"));
        when(submissions.findByStudentId(12L)).thenReturn(List.of(olderMath, science, newerMath));

        var result = service.myGrades(student);

        assertEquals(List.of("Mathematics", "Mathematics", "Physics"),
                result.stream().map(AssignmentDtos.GradeItem::courseTitle).toList());
        assertEquals(new BigDecimal("9"), result.get(0).score());
        verify(submissions).findByStudentId(12L);
    }

    private static User student(long id) {
        User user = new User();
        user.setId(id);
        return user;
    }

    private static Assignment assignment(long id, String courseTitle, String title, Instant dueAt) {
        Course course = new Course();
        course.setId(id + 10);
        course.setTitle(courseTitle);
        Assignment assignment = new Assignment();
        assignment.setId(id);
        assignment.setCourse(course);
        assignment.setTitle(title);
        assignment.setDueAt(dueAt);
        assignment.setMaxScore(new BigDecimal("10"));
        return assignment;
    }

    private static Submission gradedSubmission(Assignment assignment, BigDecimal score, Instant gradedAt) {
        Submission submission = new Submission();
        submission.setAssignment(assignment);
        submission.setStatus(AssignmentStatus.GRADED);
        submission.setScore(score);
        submission.setTeacherFeedback("Feedback");
        submission.setGradedAt(gradedAt);
        return submission;
    }
}
