package com.classflow.backendspringboot.teacher.course;

import com.classflow.backendspringboot.common.exception.NotFoundException;
import com.classflow.backendspringboot.common.FileStorageService;
import com.classflow.backendspringboot.academic.enrollment.EnrollmentRepository;
import com.classflow.backendspringboot.student.course.CourseRepository;
import com.classflow.backendspringboot.student.resource.Resource;
import com.classflow.backendspringboot.student.resource.ResourceRepository;
import com.classflow.backendspringboot.user.Role;
import com.classflow.backendspringboot.user.User;
import com.classflow.backendspringboot.common.ResourceType;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TeacherCourseServiceTest {
    @Mock CourseRepository courses;
    @Mock ResourceRepository resources;
    @Mock FileStorageService files;
    @Mock EnrollmentRepository enrollments;
    private TeacherCourseService service;

    @BeforeEach
    void setUp() { service = new TeacherCourseService(courses, resources, files, enrollments); }

    @Test
    void teacherCannotEditAnotherTeachersCourseContent() {
        User teacher = new User();
        teacher.setId(7L);
        teacher.setRole(Role.TEACHER);
        when(resources.findByIdAndCourseTeacherId(12L, 7L)).thenReturn(Optional.empty());

        assertThrows(NotFoundException.class, () -> service.update(teacher, 12L,
                new TeacherCourseService.ResourceRequest("Notes", com.classflow.backendspringboot.common.ResourceType.TEXT,
                        "Notes", null, null)));

        verify(resources, never()).save(any(Resource.class));
    }

    @Test
    void teacherCannotSeeAnotherTeachersCourseRoster() {
        User teacher = new User();
        teacher.setId(7L);
        when(courses.findByIdAndTeacherIdAndActiveTrue(12L, 7L)).thenReturn(Optional.empty());

        assertThrows(NotFoundException.class, () -> service.students(teacher, 12L));

        verify(enrollments, never()).findStudentsByCourseId(12L, Role.STUDENT);
    }

    @Test
    void teacherCanCreateAnUnassignedCourseTheyOwn() {
        User teacher = new User();
        teacher.setId(7L);
        when(courses.save(any())).thenAnswer(invocation -> {
            var course = invocation.<com.classflow.backendspringboot.student.course.Course>getArgument(0);
            course.setId(30L);
            return course;
        });

        var created = service.createCourse(teacher, new TeacherCourseService.CourseRequest(" Biology ", " Intro "));

        assertEquals(30L, created.id());
        assertEquals("Biology", created.title());
        assertEquals("Intro", created.description());
        verify(courses).save(argThat(course -> course.getTeacher() == teacher
                && course.getCode().startsWith("CF-") && course.getAcademicClasses().isEmpty()));
    }

    @Test
    void teacherCanPublishTextAndSafeLinkContentImmediately() {
        User teacher = teacher();
        var course = courseOwnedBy(teacher);
        when(courses.findByIdAndTeacherIdAndActiveTrue(30L, 7L)).thenReturn(Optional.of(course));
        when(resources.save(any(Resource.class))).thenAnswer(invocation -> invocation.getArgument(0));

        var text = service.create(teacher, 30L,
                new TeacherCourseService.ResourceRequest(" Notes ", ResourceType.TEXT, "  Lesson text  ", null, null));
        var link = service.create(teacher, 30L,
                new TeacherCourseService.ResourceRequest("Reference", ResourceType.LINK, null, null,
                        "https://example.test/lesson"));

        assertEquals("Notes", text.title());
        assertEquals("Lesson text", text.contentBody());
        assertNotNull(text.publishedAt());
        assertNull(text.updatedAt());
        assertEquals("https://example.test/lesson", link.fileUrl());
        verify(resources, times(2)).save(any(Resource.class));
    }

    @Test
    void teacherCanPublishOnlyTheirOwnUploadedFile() {
        User teacher = teacher();
        var course = courseOwnedBy(teacher);
        when(courses.findByIdAndTeacherIdAndActiveTrue(30L, 7L)).thenReturn(Optional.of(course));
        when(files.isOwnedBy(41L, 7L)).thenReturn(true);
        when(resources.save(any(Resource.class))).thenAnswer(invocation -> invocation.getArgument(0));

        var result = service.create(teacher, 30L,
                new TeacherCourseService.ResourceRequest("Handout", ResourceType.FILE, null,
                        "handout.pdf", "/api/files/41"));

        assertEquals("/api/files/41", result.fileUrl());
        assertEquals("handout.pdf", result.fileName());
        verify(files).isOwnedBy(41L, 7L);
    }

    @Test
    void teacherCannotPublishAnotherTeachersFileOrUnsafeLink() {
        User teacher = teacher();
        var course = courseOwnedBy(teacher);
        when(courses.findByIdAndTeacherIdAndActiveTrue(30L, 7L)).thenReturn(Optional.of(course));
        when(files.isOwnedBy(41L, 7L)).thenReturn(false);

        assertThrows(IllegalArgumentException.class, () -> service.create(teacher, 30L,
                new TeacherCourseService.ResourceRequest("Handout", ResourceType.FILE, null,
                        "handout.pdf", "/api/files/41")));
        assertThrows(IllegalArgumentException.class, () -> service.create(teacher, 30L,
                new TeacherCourseService.ResourceRequest("Unsafe", ResourceType.LINK, null, null,
                        "javascript:alert(1)")));

        verify(resources, never()).save(any(Resource.class));
    }

    @Test
    void teacherContentUpdateSetsModificationTimeAndDeleteRequiresOwnership() {
        User teacher = teacher();
        var course = courseOwnedBy(teacher);
        Resource resource = new Resource();
        resource.setCourse(course);
        resource.setTitle("Old notes");
        resource.setResourceType(ResourceType.TEXT);
        resource.setContentBody("Old");
        resource.setFileName("Old notes");
        resource.setFileUrl("");
        var published = resource.getPublishedAt();
        when(resources.findByIdAndCourseTeacherId(9L, 7L)).thenReturn(Optional.of(resource));
        when(resources.findByIdAndCourseTeacherId(88L, 7L)).thenReturn(Optional.empty());
        when(resources.save(resource)).thenReturn(resource);

        var updated = service.update(teacher, 9L,
                new TeacherCourseService.ResourceRequest("New notes", ResourceType.TEXT, "New", null, null));

        assertEquals("New notes", updated.title());
        assertTrue(updated.updatedAt().isAfter(published));
        assertThrows(NotFoundException.class, () -> service.delete(teacher, 88L));
        verify(resources, never()).delete(any(Resource.class));
    }

    private static User teacher() {
        User teacher = new User();
        teacher.setId(7L);
        teacher.setRole(Role.TEACHER);
        return teacher;
    }

    private static com.classflow.backendspringboot.student.course.Course courseOwnedBy(User teacher) {
        var course = new com.classflow.backendspringboot.student.course.Course();
        course.setId(30L);
        course.setTeacher(teacher);
        return course;
    }
}
