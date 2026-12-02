package com.classflow.backendspringboot.teacher.course;

import com.classflow.backendspringboot.common.exception.NotFoundException;
import com.classflow.backendspringboot.student.course.Course;
import com.classflow.backendspringboot.student.course.CourseRepository;
import com.classflow.backendspringboot.student.course.task.CourseTask;
import com.classflow.backendspringboot.student.course.task.CourseTaskRepository;
import com.classflow.backendspringboot.user.User;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import java.util.List;

@Service
public class TeacherCourseTaskService {
    private final CourseRepository courses;
    private final CourseTaskRepository tasks;

    public TeacherCourseTaskService(CourseRepository courses, CourseTaskRepository tasks) {
        this.courses = courses;
        this.tasks = tasks;
    }

    @Transactional(readOnly = true)
    public List<TaskItem> list(User teacher, long courseId) {
        requireCourse(teacher, courseId);
        return tasks.findByCourseIdOrderByCreatedAtAscIdAsc(courseId).stream().map(this::toItem).toList();
    }

    @Transactional
    public TaskItem create(User teacher, long courseId, TeacherCourseTaskController.TaskRequest request) {
        CourseTask task = new CourseTask();
        task.setCourse(requireCourse(teacher, courseId));
        apply(task, request);
        return toItem(tasks.save(task));
    }

    @Transactional
    public TaskItem update(User teacher, long courseId, long taskId, TeacherCourseTaskController.TaskRequest request) {
        requireCourse(teacher, courseId);
        CourseTask task = tasks.findByIdAndCourseTeacherId(taskId, teacher.getId())
                .filter(existing -> existing.getCourse().getId() == courseId)
                .orElseThrow(() -> new NotFoundException("Course task not found"));
        apply(task, request);
        return toItem(tasks.save(task));
    }

    @Transactional
    public void delete(User teacher, long courseId, long taskId) {
        requireCourse(teacher, courseId);
        CourseTask task = tasks.findByIdAndCourseTeacherId(taskId, teacher.getId())
                .filter(existing -> existing.getCourse().getId() == courseId)
                .orElseThrow(() -> new NotFoundException("Course task not found"));
        tasks.delete(task);
    }

    private Course requireCourse(User teacher, long courseId) {
        return courses.findByIdAndTeacherIdAndActiveTrue(courseId, teacher.getId())
                .orElseThrow(() -> new NotFoundException("Course not found"));
    }

    private static void apply(CourseTask task, TeacherCourseTaskController.TaskRequest request) {
        if (!StringUtils.hasText(request.title())) throw new IllegalArgumentException("Task title is required");
        task.setTitle(request.title().trim());
        task.setDescription(StringUtils.hasText(request.description()) ? request.description().trim() : null);
        task.setDueAt(request.dueAt());
    }

    private TaskItem toItem(CourseTask task) {
        return new TaskItem(task.getId(), task.getCourse().getId(), task.getTitle(), task.getDescription(), task.getDueAt(), task.getCreatedAt());
    }

    public record TaskItem(Long id, Long courseId, String title, String description, java.time.Instant dueAt,
                           java.time.Instant createdAt) {}
}
