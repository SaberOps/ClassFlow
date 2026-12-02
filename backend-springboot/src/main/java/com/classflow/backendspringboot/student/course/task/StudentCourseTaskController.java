package com.classflow.backendspringboot.student.course.task;

import com.classflow.backendspringboot.common.CurrentStudent;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/student/courses/{courseId}/tasks")
@PreAuthorize("hasRole('STUDENT')")
public class StudentCourseTaskController {
    private final StudentCourseTaskService service;
    private final CurrentStudent currentStudent;

    public StudentCourseTaskController(StudentCourseTaskService service, CurrentStudent currentStudent) {
        this.service = service;
        this.currentStudent = currentStudent;
    }

    @PutMapping("/{taskId}/completion")
    public CompletionResponse setCompletion(Authentication auth, @PathVariable long courseId,
            @PathVariable long taskId, @Valid @RequestBody CompletionRequest request) {
        return service.setCompletion(currentStudent.require(auth), courseId, taskId, request.completed());
    }

    public record CompletionRequest(@NotNull Boolean completed) {}
    public record CompletionResponse(Long taskId, boolean completed) {}
}
