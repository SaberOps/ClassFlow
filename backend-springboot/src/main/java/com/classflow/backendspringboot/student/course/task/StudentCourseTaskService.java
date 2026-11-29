package com.classflow.backendspringboot.student.course.task;

import com.classflow.backendspringboot.academic.enrollment.EnrollmentRepository;
import com.classflow.backendspringboot.common.exception.NotFoundException;
import com.classflow.backendspringboot.user.User;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.Instant;

@Service
public class StudentCourseTaskService {
    private final EnrollmentRepository enrollments;
    private final CourseTaskRepository tasks;
    private final StudentCourseTaskCompletionRepository completions;

    public StudentCourseTaskService(EnrollmentRepository enrollments, CourseTaskRepository tasks,
                                    StudentCourseTaskCompletionRepository completions) {
        this.enrollments = enrollments;
        this.tasks = tasks;
        this.completions = completions;
    }

    @Transactional
    public StudentCourseTaskController.CompletionResponse setCompletion(User student, long courseId,
                                                                        long taskId, boolean completed) {
        if (!enrollments.existsByCourseIdAndStudentId(courseId, student.getId())) {
            throw new NotFoundException("Course task not found");
        }
        CourseTask task = tasks.findByIdAndCourseId(taskId, courseId)
                .orElseThrow(() -> new NotFoundException("Course task not found"));
        if (completed) {
            StudentCourseTaskCompletion state = completions.findByTaskIdAndStudentId(taskId, student.getId())
                    .orElseGet(() -> {
                        StudentCourseTaskCompletion created = new StudentCourseTaskCompletion();
                        created.setTask(task);
                        created.setStudent(student);
                        return created;
                    });
            state.setCompleted(true);
            state.setUpdatedAt(Instant.now());
            completions.save(state);
        } else {
            completions.findByTaskIdAndStudentId(taskId, student.getId()).ifPresent(state -> {
                state.setCompleted(false);
                state.setUpdatedAt(Instant.now());
                completions.save(state);
            });
        }
        return new StudentCourseTaskController.CompletionResponse(taskId, completed);
    }
}
