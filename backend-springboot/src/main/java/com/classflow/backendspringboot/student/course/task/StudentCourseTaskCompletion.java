package com.classflow.backendspringboot.student.course.task;

import com.classflow.backendspringboot.user.User;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "student_course_task_completions",
        uniqueConstraints = @UniqueConstraint(name = "uk_student_course_task", columnNames = {"task_id", "student_id"}))
public class StudentCourseTaskCompletion {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "task_id", nullable = false)
    private CourseTask task;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private User student;

    @Column(nullable = false)
    private boolean completed;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    public Long getId() { return id; }
    public CourseTask getTask() { return task; }
    public void setTask(CourseTask task) { this.task = task; }
    public User getStudent() { return student; }
    public void setStudent(User student) { this.student = student; }
    public boolean isCompleted() { return completed; }
    public void setCompleted(boolean completed) { this.completed = completed; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
