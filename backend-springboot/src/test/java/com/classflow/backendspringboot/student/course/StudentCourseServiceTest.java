package com.classflow.backendspringboot.student.course;

import com.classflow.backendspringboot.academic.enrollment.EnrollmentRepository;
import com.classflow.backendspringboot.common.exception.NotFoundException;
import com.classflow.backendspringboot.student.assignment.AssignmentRepository;
import com.classflow.backendspringboot.student.course.task.CourseTaskRepository;
import com.classflow.backendspringboot.student.course.task.StudentCourseTaskCompletionRepository;
import com.classflow.backendspringboot.student.resource.ResourceRepository;
import com.classflow.backendspringboot.user.Role;
import com.classflow.backendspringboot.user.User;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class StudentCourseServiceTest {
    @Mock EnrollmentRepository enrollments;
    @Mock CourseRepository courses;
    @Mock ResourceRepository resources;
    @Mock AssignmentRepository assignments;
    @Mock CourseTaskRepository tasks;
    @Mock StudentCourseTaskCompletionRepository taskCompletions;

    private StudentCourseService service() {
        return new StudentCourseService(enrollments, courses, resources, assignments, tasks, taskCompletions);
    }

    @Test
    void myCoursesOnlyComeFromTheStudentsEnrollmentsAndShowTheirTeacher() {
        User student = user(5L, Role.STUDENT, "Ada", "Student", "ada@fst.utm.tn");
        User teacher = user(8L, Role.TEACHER, "Grace", "Teacher", "grace@fst.utm.tn");
        Course enrolled = course(31L, "CS-1", "Computer Science", teacher);
        when(enrollments.findActiveCoursesByStudentId(5L)).thenReturn(List.of(enrolled));

        List<CourseDtos.CourseSummary> result = service().list(student, null);

        assertEquals(1, result.size());
        assertEquals(31L, result.getFirst().id());
        assertEquals("Computer Science", result.getFirst().title());
        assertEquals("Grace Teacher", result.getFirst().teacherName());
        assertEquals("grace@fst.utm.tn", result.getFirst().teacherEmail());
        verify(enrollments).findActiveCoursesByStudentId(5L);
    }

    @Test
    void studentCannotReadCourseDetailsWithoutEnrollment() {
        User student = user(5L, Role.STUDENT, "Ada", "Student", "ada@fst.utm.tn");
        when(enrollments.existsByCourseIdAndStudentId(31L, 5L)).thenReturn(false);

        assertThrows(NotFoundException.class, () -> service().detail(student, 31L));

        verifyNoInteractions(courses, resources, assignments, tasks, taskCompletions);
    }

    private static Course course(Long id, String code, String title, User teacher) {
        Course course = new Course();
        course.setId(id);
        course.setCode(code);
        course.setTitle(title);
        course.setTeacher(teacher);
        return course;
    }

    private static User user(Long id, Role role, String firstName, String lastName, String email) {
        User user = new User();
        user.setId(id);
        user.setRole(role);
        user.setFirstName(firstName);
        user.setLastName(lastName);
        user.setEmail(email);
        return user;
    }
}
