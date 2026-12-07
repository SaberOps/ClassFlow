package com.classflow.backendspringboot.common;

import com.classflow.backendspringboot.common.exception.NotFoundException;
import com.classflow.backendspringboot.academic.enrollment.Enrollment;
import com.classflow.backendspringboot.academic.enrollment.EnrollmentRepository;
import com.classflow.backendspringboot.common.ResourceType;
import com.classflow.backendspringboot.student.course.Course;
import com.classflow.backendspringboot.student.course.CourseRepository;
import com.classflow.backendspringboot.student.resource.Resource;
import com.classflow.backendspringboot.student.resource.ResourceRepository;
import com.classflow.backendspringboot.user.Role;
import com.classflow.backendspringboot.user.User;
import com.classflow.backendspringboot.user.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertThrows;

@SpringBootTest
@Transactional
class FileAccessPersistenceTest {

    @Autowired private FileStorageService files;
    @Autowired private UserRepository users;
    @Autowired private CourseRepository courses;
    @Autowired private ResourceRepository resources;
    @Autowired private EnrollmentRepository enrollments;

    @Test
    void disabledOrDeletedAccountCannotAccessFilesByReusedEmail() {
        String reusedEmail = "former-owner-" + UUID.randomUUID() + "@fst.utm.tn";
        User formerOwner = user(reusedEmail, Role.TEACHER);
        var oldFile = files.store(new MockMultipartFile(
                "file", "old-notes.pdf", "application/pdf", new byte[]{1, 2, 3}), formerOwner.getId());
        User unrelatedStudent = user("unrelated-" + UUID.randomUUID() + "@fst.utm.tn", Role.STUDENT);
        assertThrows(NotFoundException.class, () -> files.load(oldFile.id(), unrelatedStudent.getEmail(), false));
        formerOwner.setEnabled(false);
        formerOwner.setDeletedAt(Instant.now());
        users.saveAndFlush(formerOwner);

        User replacement = user(reusedEmail, Role.TEACHER);
        assertThrows(NotFoundException.class, () -> files.load(oldFile.id(), replacement.getEmail(), false));

        User disabledOwner = user("disabled-" + UUID.randomUUID() + "@fst.utm.tn", Role.TEACHER);
        var disabledFile = files.store(new MockMultipartFile(
                "file", "disabled-notes.pdf", "application/pdf", new byte[]{4, 5, 6}), disabledOwner.getId());
        disabledOwner.setEnabled(false);
        disabledOwner.setDeactivatedAt(Instant.now());
        users.saveAndFlush(disabledOwner);

        assertThrows(NotFoundException.class, () -> files.load(disabledFile.id(), disabledOwner.getEmail(), false));
    }

    @Test
    void enrolledStudentCanDownloadCourseFileAndUnenrolledStudentCannot() {
        User teacher = user("file-teacher-" + UUID.randomUUID() + "@fst.utm.tn", Role.TEACHER);
        User enrolled = user("enrolled-" + UUID.randomUUID() + "@fst.utm.tn", Role.STUDENT);
        User otherStudent = user("not-enrolled-" + UUID.randomUUID() + "@fst.utm.tn", Role.STUDENT);
        var stored = files.store(new MockMultipartFile(
                "file", "lesson.pdf", "application/pdf", new byte[]{7, 8, 9}), teacher.getId());

        Course course = new Course();
        course.setCode("CF-" + UUID.randomUUID().toString().replace("-", "").substring(0, 20));
        course.setTitle("Course with attachment");
        course.setTeacher(teacher);
        course = courses.saveAndFlush(course);

        Resource resource = new Resource();
        resource.setCourse(course);
        resource.setTitle("Lesson handout");
        resource.setResourceType(ResourceType.FILE);
        resource.setFileName(stored.fileName());
        resource.setFileUrl(stored.url());
        resources.saveAndFlush(resource);

        Enrollment enrollment = new Enrollment();
        enrollment.setCourse(course);
        enrollment.setStudent(enrolled);
        enrollments.saveAndFlush(enrollment);

        var download = files.load(stored.id(), enrolled.getEmail(), false);

        org.junit.jupiter.api.Assertions.assertArrayEquals(new byte[]{7, 8, 9}, download.content());
        org.junit.jupiter.api.Assertions.assertEquals("lesson.pdf", download.fileName());
        assertThrows(NotFoundException.class, () -> files.load(stored.id(), otherStudent.getEmail(), false));
    }

    private User user(String email, Role role) {
        User user = new User();
        user.setFirstName("File");
        user.setLastName("Owner");
        user.setEmail(email);
        user.setPasswordHash("already-hashed");
        user.setRole(role);
        user.setEnabled(true);
        return users.saveAndFlush(user);
    }
}
