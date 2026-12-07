package com.classflow.backendspringboot.academic;

import com.classflow.backendspringboot.academic.dto.ClassResponse;
import com.classflow.backendspringboot.academic.dto.CreateNameRequest;
import com.classflow.backendspringboot.academic.dto.CreateClassRequest;
import com.classflow.backendspringboot.academic.dto.CreateStudentRequest;
import com.classflow.backendspringboot.academic.dto.FiliereResponse;
import com.classflow.backendspringboot.academic.dto.StudentResponse;
import com.classflow.backendspringboot.academic.dto.UpdateStudentLoginRequest;
import com.classflow.backendspringboot.academic.enrollment.EnrollmentRepository;
import com.classflow.backendspringboot.common.exception.ConflictException;
import com.classflow.backendspringboot.common.exception.NotFoundException;
import com.classflow.backendspringboot.student.course.Course;
import com.classflow.backendspringboot.student.course.CourseRepository;
import com.classflow.backendspringboot.user.Role;
import com.classflow.backendspringboot.user.User;
import com.classflow.backendspringboot.user.admin.AdminUserRepository;
import com.classflow.backendspringboot.user.admin.TemporaryPasswordGenerator;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class AdminAcademicService { 

    private final FiliereRepository filieres;
    private final AcademicClassRepository classes;
    private final StudentRepository students;
    private final AdminUserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final CourseRepository courses;
    private final EnrollmentRepository enrollments;
    private final String institutionalDomain;

    public AdminAcademicService(
            FiliereRepository filieres,
            AcademicClassRepository classes,
            StudentRepository students,
            AdminUserRepository users,
            PasswordEncoder passwordEncoder,
            CourseRepository courses,
            EnrollmentRepository enrollments,
            @Value("${classflow.institutional-email-domain:}") String institutionalDomain) {
        this.filieres = filieres;
        this.classes = classes;
        this.students = students;
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.courses = courses;
        this.enrollments = enrollments;
        this.institutionalDomain = institutionalDomain == null
                ? ""
                : institutionalDomain.trim().toLowerCase(Locale.ROOT);
    }

    @Transactional(readOnly = true)
    public List<FiliereResponse> list() {
        Map<Long, List<StudentResponse>> studentsByClass = students.findAllByOrderByLastNameAscFirstNameAsc()
                .stream()
                .collect(Collectors.groupingBy(
                        student -> student.getAcademicClass().getId(),
                        Collectors.mapping(AdminAcademicService::toResponse, Collectors.toList())));

        Map<Long, List<ClassResponse>> classesByFiliere = classes.findAllByOrderByNameAsc()
                .stream()
                .collect(Collectors.groupingBy(
                        academicClass -> academicClass.getFiliere().getId(),
                        Collectors.mapping(academicClass -> new ClassResponse(
                                academicClass.getId(),
                                academicClass.getName(),
                                studentsByClass.getOrDefault(academicClass.getId(), List.of())),
                                Collectors.toList())));

        return filieres.findAllByOrderByNameAsc()
                .stream()
                .map(filiere -> new FiliereResponse(
                        filiere.getId(),
                        filiere.getName(),
                        classesByFiliere.getOrDefault(filiere.getId(), List.of())))
                .toList();
    }

    @Transactional
    public FiliereResponse createFiliere(CreateNameRequest request) {
        Filiere saved = filieres.save(new Filiere(request.name().trim()));
        return new FiliereResponse(saved.getId(), saved.getName(), List.of());
    }

    @Transactional
    public ClassResponse createClass(Long filiereId, CreateClassRequest request) {
        Filiere filiere = findFiliere(filiereId);
        AcademicClass saved = classes.save(new AcademicClass(filiere, request.name().trim()));
        StudentResponse firstStudent = createStudent(saved.getId(), request.firstStudent());
        return new ClassResponse(saved.getId(), saved.getName(), List.of(firstStudent));
    }

    @Transactional
    public StudentResponse createStudent(Long classId, CreateStudentRequest request) {
        AcademicClass academicClass = findClass(classId);
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        validateInstitutionalEmail(email);
        String nationalId = request.nationalId().trim();
        String temporaryPassword = TemporaryPasswordGenerator.generate();

        if (users.findByEmailIgnoreCaseAndDeletedAtIsNull(email).isPresent()) {
            throw new ConflictException("This email is already used by another account");
        }
        if (students.existsByNationalIdIgnoreCase(nationalId)) {
            throw new ConflictException("This national ID is already registered");
        }

        User user = new User();
        user.setFirstName(request.firstName().trim());
        user.setLastName(request.lastName().trim());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(temporaryPassword));
        user.setRole(Role.STUDENT);
        user.setEnabled(true);
        user.setMustChangePassword(true);
        User savedUser = users.save(user);

        Student saved = students.save(new Student(
                academicClass,
                request.firstName().trim(),
                request.lastName().trim(),
                nationalId,
                savedUser));
        enrollInClassCourses(academicClass, savedUser);
        return toResponse(saved, temporaryPassword);
    }

    @Transactional
    public StudentResponse updateStudentAccount(Long studentId, UpdateStudentLoginRequest request) {
        Student student = students.findWithUserById(studentId)
                .orElseThrow(() -> new NotFoundException("Student not found"));
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        validateInstitutionalEmail(email);
        String nationalId = request.nationalId().trim();
        String temporaryPassword = TemporaryPasswordGenerator.generate();

        User user = student.getUser();
        var existingEmailOwner = users.findByEmailIgnoreCaseAndDeletedAtIsNull(email);
        if (existingEmailOwner.isPresent()
                && (user == null || !Objects.equals(existingEmailOwner.get().getId(), user.getId()))) {
            throw new ConflictException("This email is already used by another account");
        }
        if (students.existsByNationalIdIgnoreCaseAndIdNot(nationalId, studentId)) {
            throw new ConflictException("This national ID is already registered");
        }

        if (user == null) {
            user = new User();
        }
        user.setFirstName(student.getFirstName());
        user.setLastName(student.getLastName());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(temporaryPassword));
        user.setRole(Role.STUDENT);
        user.setEnabled(true);
        user.setMustChangePassword(true);
        user.setDeactivatedAt(null);
        user.setDeletedAt(null);
        User savedUser = users.save(user);

        student.setNationalId(nationalId);
        student.setUser(savedUser);
        enrollInClassCourses(student.getAcademicClass(), savedUser);
        return toResponse(students.save(student), temporaryPassword);
    }

    @Transactional
    public StudentResponse transferStudentClass(Long studentId, Long targetClassId) {
        Student student = students.findWithUserById(studentId)
                .orElseThrow(() -> new NotFoundException("Student not found"));
        AcademicClass targetClass = findClass(targetClassId);
        AcademicClass sourceClass = student.getAcademicClass();
        if (Objects.equals(sourceClass.getId(), targetClass.getId())) {
            throw new ConflictException("Student is already in this class");
        }
        if (students.countByAcademicClass_Id(sourceClass.getId()) <= 1) {
            throw new ConflictException("A class must keep at least one student");
        }

        User user = student.getUser();
        if (user != null && user.getRole() == Role.STUDENT) {
            enrollments.deleteClassEnrollments(user.getId(), sourceClass.getId());
        }
        student.setAcademicClass(targetClass);
        Student saved = students.save(student);
        if (user != null && user.getRole() == Role.STUDENT) {
            enrollInClassCourses(targetClass, user);
        }
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public CourseAssignmentOptions courseAssignmentOptions() {
        List<CourseOption> coursesByTeacher = courses.findAllByActiveTrueOrderByTitleAsc().stream()
                .map(course -> new CourseOption(
                        course.getId(),
                        course.getTeacher().getId(),
                        course.getTitle(),
                        course.getCode(),
                        courses.findAssignedClasses(course.getId()).stream()
                                .map(academicClass -> new AssignedClassOption(
                                        academicClass.getId(), academicClass.getName(), academicClass.getFiliere().getName()))
                                .toList()))
                .toList();
        List<TeacherOption> teacherOptions = users
                .findAllByRoleAndEnabledTrueAndDeletedAtIsNullOrderByLastNameAscFirstNameAsc(Role.TEACHER)
                .stream()
                .map(teacher -> new TeacherOption(
                        teacher.getId(),
                        teacher.getFirstName(),
                        teacher.getLastName(),
                        coursesByTeacher.stream()
                                .filter(course -> course.teacherId().equals(teacher.getId()))
                                .toList()))
                .toList();
        List<AcademicClassOption> classOptions = classes.findAllByOrderByNameAsc().stream()
                .map(academicClass -> new AcademicClassOption(
                        academicClass.getId(),
                        academicClass.getName(),
                        academicClass.getFiliere().getName()))
                .toList();
        return new CourseAssignmentOptions(teacherOptions, classOptions);
    }

    @Transactional(readOnly = true)
    public List<AdminCourseItem> adminCourses() {
        return courses.findAllByOrderByTitleAsc().stream().map(AdminAcademicService::toAdminCourseItem).toList();
    }

    @Transactional
    public AdminCourseItem createAdminCourse(AdminCourseRequest request) {
        String title = validateCourseTitle(request.title());
        User teacher = activeTeacher(request.teacherId());
        Course course = new Course();
        course.setCode("CF-" + UUID.randomUUID().toString().replace("-", "").substring(0, 20).toUpperCase(Locale.ROOT));
        course.setTitle(title);
        course.setDescription(blankToNull(request.description()));
        course.setTeacher(teacher);
        return toAdminCourseItem(courses.save(course));
    }

    @Transactional
    public AdminCourseItem updateAdminCourse(Long id, AdminCourseRequest request) {
        Course course = courses.findById(id).orElseThrow(() -> new NotFoundException("Course not found"));
        course.setTitle(validateCourseTitle(request.title()));
        course.setDescription(blankToNull(request.description()));
        course.setTeacher(activeTeacher(request.teacherId()));
        return toAdminCourseItem(courses.save(course));
    }

    @Transactional
    public void deactivateAdminCourse(Long id) {
        Course course = courses.findById(id).orElseThrow(() -> new NotFoundException("Course not found"));
        course.setActive(false);
        courses.save(course);
    }

    private User activeTeacher(Long teacherId) {
        return users.findByIdAndDeletedAtIsNull(teacherId)
                .filter(user -> user.getRole() == Role.TEACHER && user.isEnabled() && user.getDeactivatedAt() == null)
                .orElseThrow(() -> new NotFoundException("Teacher not found"));
    }

    private static String validateCourseTitle(String title) {
        if (title == null || title.trim().isEmpty() || title.trim().length() > 200) {
            throw new IllegalArgumentException("Course title is required and must be at most 200 characters");
        }
        return title.trim();
    }

    private static String blankToNull(String value) {
        return value == null || value.trim().isEmpty() ? null : value.trim();
    }

    private static AdminCourseItem toAdminCourseItem(Course course) {
        User teacher = course.getTeacher();
        return new AdminCourseItem(course.getId(), course.getCode(), course.getTitle(), course.getDescription(),
                teacher.getId(), teacher.getFirstName(), teacher.getLastName(), course.isActive());
    }

    @Transactional
    public CourseAssignmentResponse assignCourse(CourseAssignmentRequest request) {
        User teacher = users.findByIdAndDeletedAtIsNull(request.teacherId())
                .filter(user -> user.getRole() == Role.TEACHER && user.isEnabled())
                .orElseThrow(() -> new NotFoundException("Teacher not found"));
        Course course = courses.findByIdAndTeacherIdAndActiveTrue(request.courseId(), teacher.getId())
                .orElseThrow(() -> new NotFoundException("Course not found for this teacher"));
        AcademicClass academicClass = findClass(request.classId());
        course.assignTo(academicClass);
        Course saved = courses.save(course);
        for (Student student : students.findAllByAcademicClass_IdIn(List.of(academicClass.getId()))) {
            User studentUser = student.getUser();
            if (studentUser != null && studentUser.getRole() == Role.STUDENT) {
                enroll(saved, studentUser, academicClass.getId());
            }
        }
        return new CourseAssignmentResponse(
                saved.getId(), saved.getTitle(), academicClass.getId(), academicClass.getName(),
                teacher.getId(), teacher.getFirstName(), teacher.getLastName());
    }

    @Transactional
    public void unassignCourse(Long courseId, Long classId) {
        courses.findByIdAndActiveTrue(courseId)
                .orElseThrow(() -> new NotFoundException("Course not found"));
        findClass(classId);
        courses.unassignClass(courseId, classId);
    }

    @Transactional
    public void enrollStudentInCourse(Long courseId, Long studentId) {
        Course course = courses.findByIdAndActiveTrue(courseId)
                .orElseThrow(() -> new NotFoundException("Course not found"));
        Student student = students.findWithUserById(studentId)
                .orElseThrow(() -> new NotFoundException("Student not found"));
        User user = student.getUser();
        if (user == null || user.getRole() != Role.STUDENT || !user.isEnabled()) {
            throw new NotFoundException("Student account not found");
        }
        enrollments.insertIfAbsent(course.getId(), user.getId());
    }

    @Transactional
    public void deleteFiliere(Long id) {
        Filiere filiere = findFiliere(id);
        List<Long> classIds = classes.findIdsByFiliereId(id);
        if (!classIds.isEmpty()) {
            courses.clearAcademicClassAssignments(classIds);
            softDeleteStudentAccounts(students.findAllByAcademicClass_IdIn(classIds));
            students.deleteByAcademicClassIds(classIds);
            classes.deleteByFiliereId(id);
        }
        filieres.delete(filiere);
    }

    @Transactional
    public void deleteClass(Long id) {
        AcademicClass academicClass = findClass(id);
        courses.clearAcademicClassAssignments(List.of(id));
        softDeleteStudentAccounts(students.findAllByAcademicClass_IdIn(List.of(id)));
        students.deleteByAcademicClassId(id);
        classes.delete(academicClass);
    }

    @Transactional
    public void deleteStudent(Long id) {
        Student student = students.findWithUserById(id)
                .orElseThrow(() -> new NotFoundException("Student not found"));
        if (students.countByAcademicClass_Id(student.getAcademicClass().getId()) <= 1) {
            throw new ConflictException("A class must keep at least one student");
        }
        softDeleteStudentAccounts(List.of(student));
        students.delete(student);
    }

    private Filiere findFiliere(Long id) {
        return filieres.findById(id)
                .orElseThrow(() -> new NotFoundException("Filiere not found"));
    }

    private AcademicClass findClass(Long id) {
        return classes.findById(id)
                .orElseThrow(() -> new NotFoundException("Class not found"));
    }

    private void validateInstitutionalEmail(String email) {
        if (!institutionalDomain.isEmpty() && !email.endsWith("@" + institutionalDomain)) {
            throw new ConflictException(
                    "The email must belong to the institutional domain @" + institutionalDomain);
        }
    }

    private void enrollInClassCourses(AcademicClass academicClass, User student) {
        if (student.getRole() != Role.STUDENT) {
            return;
        }
        for (Course course : courses.findByAssignedClassIdAndActiveTrue(academicClass.getId())) {
            enroll(course, student, academicClass.getId());
        }
    }

    private void enroll(Course course, User student, Long sourceClassId) {
        enrollments.insertClassEnrollmentIfAbsent(course.getId(), student.getId(), sourceClassId);
    }

    private static StudentResponse toResponse(Student student) {
        return toResponse(student, null);
    }

    private static StudentResponse toResponse(Student student, String temporaryPassword) {
        User user = student.getUser();
        return new StudentResponse(
                student.getId(),
                student.getFirstName(),
                student.getLastName(),
                user == null ? null : user.getEmail(),
                student.getNationalId(),
                temporaryPassword);
    }

    private void softDeleteStudentAccounts(List<Student> studentRecords) {
        Instant deletedAt = Instant.now();
        for (Student student : studentRecords) {
            User user = student.getUser();
            if (user != null && user.getDeletedAt() == null) {
                user.setEnabled(false);
                user.setDeactivatedAt(deletedAt);
                user.setDeletedAt(deletedAt);
                users.save(user);
            }
        }
    }

    public record CourseAssignmentOptions(List<TeacherOption> teachers, List<AcademicClassOption> classes) {}
    public record AdminCourseRequest(Long teacherId, String title, String description) {}
    public record AdminCourseItem(Long id, String code, String title, String description,
                                  Long teacherId, String teacherFirstName, String teacherLastName, boolean active) {}
    public record TeacherOption(Long id, String firstName, String lastName, List<CourseOption> courses) {}
    public record CourseOption(Long id, Long teacherId, String title, String code,
                               List<AssignedClassOption> assignedClasses) {}
    public record AssignedClassOption(Long id, String name, String filiereName) {}
    public record AcademicClassOption(Long id, String name, String filiereName) {}
    public record CourseAssignmentRequest(Long teacherId, Long courseId, Long classId) {}
    public record CourseAssignmentResponse(
            Long courseId, String courseTitle, Long classId, String className,
            Long teacherId, String teacherFirstName, String teacherLastName) {}
}
