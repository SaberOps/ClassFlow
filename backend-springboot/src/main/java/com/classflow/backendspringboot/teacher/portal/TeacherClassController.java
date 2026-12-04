package com.classflow.backendspringboot.teacher.portal;

import com.classflow.backendspringboot.academic.TeacherClassAssignmentService;
import com.classflow.backendspringboot.common.CurrentTeacher;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/teacher/classes")
@PreAuthorize("hasRole('TEACHER')")
public class TeacherClassController {
    private final TeacherClassAssignmentService service;
    private final CurrentTeacher currentTeacher;

    public TeacherClassController(TeacherClassAssignmentService service, CurrentTeacher currentTeacher) {
        this.service = service;
        this.currentTeacher = currentTeacher;
    }

    @GetMapping
    public List<TeacherClassAssignmentService.TeacherClassDto> assignedClasses(Authentication authentication) {
        return service.assignedToTeacher(currentTeacher.require(authentication).getId());
    }
}
