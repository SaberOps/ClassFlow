package com.classflow.backendspringboot.admin.course;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin/courses")
@PreAuthorize("hasRole('ADMIN')")
public class AdminCourseController {
    private final AdminCourseService service;

    public AdminCourseController(AdminCourseService service) {
        this.service = service;
    }

    @GetMapping
    public List<AdminCourseService.CourseItem> list() {
        return service.list();
    }

    @PostMapping
    @org.springframework.web.bind.annotation.ResponseStatus(HttpStatus.CREATED)
    public AdminCourseService.CourseItem create(@Valid @RequestBody CourseRequest request) {
        return service.create(request.toServiceRequest());
    }

    @PutMapping("/{courseId}")
    public AdminCourseService.CourseItem update(
            @PathVariable long courseId,
            @Valid @RequestBody CourseRequest request) {
        return service.update(courseId, request.toServiceRequest());
    }

    @PatchMapping("/{courseId}/status")
    public AdminCourseService.CourseItem setActive(
            @PathVariable long courseId,
            @Valid @RequestBody CourseStatusRequest request) {
        return service.setActive(courseId, request.active());
    }

    @PostMapping("/{courseId}/enrollments")
    public ResponseEntity<AdminCourseService.EnrollmentResult> enroll(
            @PathVariable long courseId,
            @Valid @RequestBody EnrollStudentRequest request) {
        AdminCourseService.EnrollmentResult result = service.enroll(courseId, request.studentId());
        return ResponseEntity.status(result.created() ? HttpStatus.CREATED : HttpStatus.OK).body(result);
    }

    public record CourseRequest(
            @NotBlank @Size(max = 200) String title,
            @Size(max = 5000) String description,
            @Size(max = 5000) String objectives,
            @NotNull Long teacherId,
            @NotNull Boolean active) {
        AdminCourseService.CourseRequest toServiceRequest() {
            return new AdminCourseService.CourseRequest(title, description, objectives, teacherId, active);
        }
    }

    public record CourseStatusRequest(@NotNull Boolean active) {}

    public record EnrollStudentRequest(@NotNull Long studentId) {}
}
