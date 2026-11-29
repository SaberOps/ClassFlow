package com.classflow.backendspringboot.student.course.task;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface CourseTaskRepository extends JpaRepository<CourseTask, Long> {
    List<CourseTask> findByCourseIdOrderByCreatedAtAscIdAsc(Long courseId);
    Optional<CourseTask> findByIdAndCourseTeacherId(Long id, Long teacherId);
    Optional<CourseTask> findByIdAndCourseId(Long id, Long courseId);
}
