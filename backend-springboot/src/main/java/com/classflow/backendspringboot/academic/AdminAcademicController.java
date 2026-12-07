package com.classflow.backendspringboot.academic;

import com.classflow.backendspringboot.academic.dto.ClassResponse;
import com.classflow.backendspringboot.academic.dto.CreateNameRequest;
import com.classflow.backendspringboot.academic.dto.CreateClassRequest;
import com.classflow.backendspringboot.academic.dto.CreateStudentRequest;
import com.classflow.backendspringboot.academic.dto.FiliereResponse;
import com.classflow.backendspringboot.academic.dto.StudentResponse;
import com.classflow.backendspringboot.academic.dto.UpdateStudentLoginRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin/filieres")
@PreAuthorize("hasRole('ADMIN')")
public class AdminAcademicController {

    private final AdminAcademicService service;

    public AdminAcademicController(AdminAcademicService service) {
        this.service = service;
    }

    @GetMapping
    public List<FiliereResponse> list() {
        return service.list();
    }

    @GetMapping("/course-assignment-options")
    public AdminAcademicService.CourseAssignmentOptions courseAssignmentOptions() {
        return service.courseAssignmentOptions();
    }

    @GetMapping("/courses")
    public List<AdminAcademicService.AdminCourseItem> courses() {
        return service.adminCourses();
    }

    @PostMapping("/courses")
    @ResponseStatus(HttpStatus.CREATED)
    public AdminAcademicService.AdminCourseItem createCourse(@Valid @RequestBody AdminCourseRequest request) {
        return service.createAdminCourse(new AdminAcademicService.AdminCourseRequest(
                request.teacherId(), request.title(), request.description()));
    }

    @PutMapping("/courses/{id}")
    public AdminAcademicService.AdminCourseItem updateCourse(
            @PathVariable Long id, @Valid @RequestBody AdminCourseRequest request) {
        return service.updateAdminCourse(id, new AdminAcademicService.AdminCourseRequest(
                request.teacherId(), request.title(), request.description()));
    }

    @DeleteMapping("/courses/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deactivateCourse(@PathVariable Long id) {
        service.deactivateAdminCourse(id);
    }

    @PostMapping("/course-assignments")
    @ResponseStatus(HttpStatus.CREATED)
    public AdminAcademicService.CourseAssignmentResponse assignCourse(
            @Valid @RequestBody CourseAssignmentRequest request) {
        return service.assignCourse(new AdminAcademicService.CourseAssignmentRequest(
                request.teacherId(), request.courseId(), request.classId()));
    }

    @DeleteMapping("/course-assignments")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void unassignCourse(@RequestParam Long courseId, @RequestParam Long classId) {
        service.unassignCourse(courseId, classId);
    }

    @PostMapping("/individual-enrollments")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void enrollStudent(@Valid @RequestBody IndividualEnrollmentRequest request) {
        service.enrollStudentInCourse(request.courseId(), request.studentId());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public FiliereResponse createFiliere(@Valid @RequestBody CreateNameRequest request) {
        return service.createFiliere(request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteFiliere(@PathVariable Long id) {
        service.deleteFiliere(id);
    }

    @PostMapping("/{filiereId}/classes")
    @ResponseStatus(HttpStatus.CREATED)
    public ClassResponse createClass(
            @PathVariable Long filiereId,
            @Valid @RequestBody CreateClassRequest request) {
        return service.createClass(filiereId, request);
    }

    @DeleteMapping("/classes/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteClass(@PathVariable Long id) {
        service.deleteClass(id);
    }

    @PostMapping("/classes/{classId}/students")
    @ResponseStatus(HttpStatus.CREATED)
    public StudentResponse createStudent(
            @PathVariable Long classId,
            @Valid @RequestBody CreateStudentRequest request) {
        return service.createStudent(classId, request);
    }

    @PutMapping("/students/{id}/account")
    public StudentResponse updateStudentAccount(
            @PathVariable Long id,
            @Valid @RequestBody UpdateStudentLoginRequest request) {
        return service.updateStudentAccount(id, request);
    }

    @PutMapping("/students/{id}/class")
    public StudentResponse transferStudentClass(
            @PathVariable Long id,
            @Valid @RequestBody TransferStudentClassRequest request) {
        return service.transferStudentClass(id, request.classId());
    }

    @DeleteMapping("/students/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteStudent(@PathVariable Long id) {
        service.deleteStudent(id);
    }

    public record CourseAssignmentRequest(
            @NotNull Long teacherId,
            @NotNull Long courseId,
            @NotNull Long classId) {}

    public record TransferStudentClassRequest(@NotNull Long classId) {}

    public record IndividualEnrollmentRequest(@NotNull Long courseId, @NotNull Long studentId) {}
    public record AdminCourseRequest(@NotNull Long teacherId, @NotBlank @Size(max = 200) String title,
                                    @Size(max = 5000) String description) {}
}
