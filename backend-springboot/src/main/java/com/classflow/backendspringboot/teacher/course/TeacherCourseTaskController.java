package com.classflow.backendspringboot.teacher.course;

import com.classflow.backendspringboot.common.CurrentTeacher;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.time.Instant;

@RestController
@RequestMapping("/api/teacher/courses/{courseId}/tasks")
@PreAuthorize("hasRole('TEACHER')")
public class TeacherCourseTaskController {
    private final TeacherCourseTaskService service;
    private final CurrentTeacher currentTeacher;

    public TeacherCourseTaskController(TeacherCourseTaskService service, CurrentTeacher currentTeacher) {
        this.service = service;
        this.currentTeacher = currentTeacher;
    }

    @GetMapping
    public List<TeacherCourseTaskService.TaskItem> list(Authentication auth, @PathVariable long courseId) {
        return service.list(currentTeacher.require(auth), courseId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TeacherCourseTaskService.TaskItem create(Authentication auth, @PathVariable long courseId,
                                                     @Valid @RequestBody TaskRequest request) {
        return service.create(currentTeacher.require(auth), courseId, request);
    }

    @PutMapping("/{taskId}")
    public TeacherCourseTaskService.TaskItem update(Authentication auth, @PathVariable long courseId,
                                                     @PathVariable long taskId,
                                                     @Valid @RequestBody TaskRequest request) {
        return service.update(currentTeacher.require(auth), courseId, taskId, request);
    }

    @DeleteMapping("/{taskId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(Authentication auth, @PathVariable long courseId, @PathVariable long taskId) {
        service.delete(currentTeacher.require(auth), courseId, taskId);
    }

    public record TaskRequest(@NotBlank @Size(max = 200) String title, @Size(max = 20000) String description,
                              @NotNull Instant dueAt) {}
}
