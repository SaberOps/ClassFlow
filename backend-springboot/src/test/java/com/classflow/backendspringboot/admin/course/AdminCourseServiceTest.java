package com.classflow.backendspringboot.admin.course;

import com.classflow.backendspringboot.academic.AcademicClass;
import com.classflow.backendspringboot.academic.Filiere;
import com.classflow.backendspringboot.academic.Student;
import com.classflow.backendspringboot.academic.StudentRepository;
import com.classflow.backendspringboot.academic.enrollment.EnrollmentRepository;
import com.classflow.backendspringboot.common.exception.NotFoundException;
import com.classflow.backendspringboot.student.course.Course;
import com.classflow.backendspringboot.student.course.CourseRepository;
import com.classflow.backendspringboot.user.Role;
import com.classflow.backendspringboot.user.User;
import com.classflow.backendspringboot.user.admin.AdminUserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AdminCourseServiceTest {
    @Mock private CourseRepository courses;
    @Mock private AdminUserRepository users;
    @Mock private StudentRepository students;
    @Mock private EnrollmentRepository enrollments;
    @InjectMocks private AdminCourseService service;

    @Test
    void createsAnActiveEmptyCourseWithAnAssignedTeacher() {
        User teacher = user(8L, Role.TEACHER, true);
        when(users.findByIdAndDeletedAtIsNull(8L)).thenReturn(Optional.of(teacher));
        when(courses.save(any(Course.class))).thenAnswer(invocation -> {
            Course saved = invocation.getArgument(0);
            saved.setId(30L);
            return saved;
        });
        when(courses.findAssignedClasses(30L)).thenReturn(List.of());
        when(enrollments.findByCourseId(30L)).thenReturn(List.of());

        AdminCourseService.CourseItem result = service.create(
                new AdminCourseService.CourseRequest("  Biology  ", "  Intro  ", "", 8L, true));

        assertEquals("Biology", result.title());
        assertEquals("Intro", result.description());
        assertNull(result.objectives());
        assertEquals(teacher.getId(), result.teacherId());
        assertTrue(result.active());
        assertTrue(result.enrolledStudents().isEmpty());
        assertTrue(result.code().startsWith("CF-"));
    }

    @Test
    void individualEnrollmentIsIdempotentAndRejectsDuplicateEnrollment() {
        Course course = new Course();
        course.setId(30L);
        User studentUser = user(20L, Role.STUDENT, true);
        Student student = new Student(new AcademicClass(new Filiere("Science"), "Year 1"),
                "Sam", "Student", "N-20", studentUser);
        ReflectionTestUtils.setField(student, "id", 7L);
        when(courses.findByIdAndActiveTrue(30L)).thenReturn(Optional.of(course));
        when(students.findWithUserById(7L)).thenReturn(Optional.of(student));
        when(enrollments.insertIfAbsent(30L, 20L)).thenReturn(1, 0);

        AdminCourseService.EnrollmentResult first = service.enroll(30L, 7L);
        AdminCourseService.EnrollmentResult duplicate = service.enroll(30L, 7L);

        assertTrue(first.created());
        assertFalse(duplicate.created());
        assertEquals(30L, first.courseId());
        assertEquals(7L, first.studentId());
        verify(enrollments, times(2)).insertIfAbsent(30L, 20L);
    }

    @Test
    void individualEnrollmentRejectsStudentsWithoutAnActiveStudentAccount() {
        Course course = new Course();
        course.setId(30L);
        User disabledStudent = user(20L, Role.STUDENT, false);
        Student student = new Student(new AcademicClass(new Filiere("Science"), "Year 1"),
                "Sam", "Student", "N-20", disabledStudent);
        when(courses.findByIdAndActiveTrue(30L)).thenReturn(Optional.of(course));
        when(students.findWithUserById(7L)).thenReturn(Optional.of(student));

        assertThrows(NotFoundException.class, () -> service.enroll(30L, 7L));
        verifyNoInteractions(enrollments);
    }

    private static User user(long id, Role role, boolean enabled) {
        User user = new User();
        user.setId(id);
        user.setRole(role);
        user.setEnabled(enabled);
        user.setFirstName("Test");
        user.setLastName(role.name());
        user.setEmail(role.name().toLowerCase() + "@example.test");
        return user;
    }
}
