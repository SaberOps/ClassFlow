package com.classflow.backendspringboot.admin.course;

import com.classflow.backendspringboot.academic.AcademicClass;
import com.classflow.backendspringboot.academic.Student;
import com.classflow.backendspringboot.academic.StudentRepository;
import com.classflow.backendspringboot.academic.enrollment.Enrollment;
import com.classflow.backendspringboot.academic.enrollment.EnrollmentRepository;
import com.classflow.backendspringboot.common.exception.NotFoundException;
import com.classflow.backendspringboot.student.course.Course;
import com.classflow.backendspringboot.student.course.CourseRepository;
import com.classflow.backendspringboot.user.Role;
import com.classflow.backendspringboot.user.User;
import com.classflow.backendspringboot.user.admin.AdminUserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.List;
import java.util.UUID;

@Service
public class AdminCourseService {
    private final CourseRepository courses;
    private final AdminUserRepository users;
    private final StudentRepository students;
    private final EnrollmentRepository enrollments;

    public AdminCourseService(
            CourseRepository courses,
            AdminUserRepository users,
            StudentRepository students,
            EnrollmentRepository enrollments) {
        this.courses = courses;
        this.users = users;
        this.students = students;
        this.enrollments = enrollments;
    }

    @Transactional(readOnly = true)
    public List<CourseItem> list() {
        return courses.findAllByOrderByTitleAsc().stream().map(this::toItem).toList();
    }

    @Transactional
    public CourseItem create(CourseRequest request) {
        Course course = new Course();
        course.setCode("CF-" + UUID.randomUUID().toString().replace("-", "").substring(0, 20).toUpperCase());
        apply(course, request);
        return toItem(courses.save(course));
    }

    @Transactional
    public CourseItem update(long courseId, CourseRequest request) {
        Course course = courses.findById(courseId)
                .orElseThrow(() -> new NotFoundException("Course not found"));
        apply(course, request);
        return toItem(courses.save(course));
    }

    @Transactional
    public CourseItem setActive(long courseId, boolean active) {
        Course course = courses.findById(courseId)
                .orElseThrow(() -> new NotFoundException("Course not found"));
        course.setActive(active);
        return toItem(courses.save(course));
    }

    @Transactional
    public EnrollmentResult enroll(long courseId, long studentId) {
        Course course = courses.findByIdAndActiveTrue(courseId)
                .orElseThrow(() -> new NotFoundException("Course not found"));
        Student student = students.findWithUserById(studentId)
                .filter(candidate -> isEnrollable(candidate.getUser()))
                .orElseThrow(() -> new NotFoundException("Student account not found"));

        User user = student.getUser();
        boolean created = enrollments.insertIfAbsent(course.getId(), user.getId()) > 0;
        return new EnrollmentResult(
                created,
                course.getId(),
                student.getId(),
                user.getFirstName(),
                user.getLastName(),
                user.getEmail());
    }

    private void apply(Course course, CourseRequest request) {
        if (!StringUtils.hasText(request.title()) || request.title().trim().length() > 200) {
            throw new IllegalArgumentException("Course title is required and must be at most 200 characters");
        }
        User teacher = users.findByIdAndDeletedAtIsNull(request.teacherId())
                .filter(user -> user.getRole() == Role.TEACHER && user.isEnabled())
                .orElseThrow(() -> new NotFoundException("Active teacher not found"));

        course.setTitle(request.title().trim());
        course.setDescription(trimToNull(request.description()));
        course.setObjectives(trimToNull(request.objectives()));
        course.setTeacher(teacher);
        course.setActive(request.active());
    }

    private CourseItem toItem(Course course) {
        User teacher = course.getTeacher();
        List<AssignedClassItem> assignedClasses = courses.findAssignedClasses(course.getId()).stream()
                .map(academicClass -> new AssignedClassItem(
                        academicClass.getId(),
                        academicClass.getName(),
                        academicClass.getFiliere().getName()))
                .toList();
        List<EnrolledStudentItem> enrolledStudents = enrollments.findByCourseId(course.getId()).stream()
                .map(Enrollment::getStudent)
                .filter(user -> user.getRole() == Role.STUDENT)
                .map(user -> new EnrolledStudentItem(
                        user.getId(), user.getFirstName(), user.getLastName(), user.getEmail()))
                .toList();

        return new CourseItem(
                course.getId(),
                course.getCode(),
                course.getTitle(),
                course.getDescription(),
                course.getObjectives(),
                teacher.getId(),
                teacher.getFirstName(),
                teacher.getLastName(),
                course.isActive(),
                assignedClasses,
                enrolledStudents);
    }

    private static boolean isEnrollable(User user) {
        return user != null && user.getRole() == Role.STUDENT && user.isEnabled() && user.getDeletedAt() == null;
    }

    private static String trimToNull(String value) {
        return StringUtils.hasText(value) ? value.trim() : null;
    }

    public record CourseRequest(
            String title,
            String description,
            String objectives,
            Long teacherId,
            boolean active) {}

    public record CourseItem(
            Long id,
            String code,
            String title,
            String description,
            String objectives,
            Long teacherId,
            String teacherFirstName,
            String teacherLastName,
            boolean active,
            List<AssignedClassItem> assignedClasses,
            List<EnrolledStudentItem> enrolledStudents) {}

    public record AssignedClassItem(Long id, String name, String filiereName) {}

    public record EnrolledStudentItem(Long userId, String firstName, String lastName, String email) {}

    public record EnrollmentResult(
            boolean created,
            Long courseId,
            Long studentId,
            String firstName,
            String lastName,
            String email) {}
}
