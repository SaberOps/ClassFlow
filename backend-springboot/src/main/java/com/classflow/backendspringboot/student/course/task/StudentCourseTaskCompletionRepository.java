package com.classflow.backendspringboot.student.course.task;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface StudentCourseTaskCompletionRepository extends JpaRepository<StudentCourseTaskCompletion, Long> {
    @Query("select c.task.id from StudentCourseTaskCompletion c where c.student.id = :studentId and c.task.course.id = :courseId and c.completed = true")
    List<Long> findCompletedTaskIdsByStudentIdAndCourseId(@Param("studentId") Long studentId, @Param("courseId") Long courseId);

    Optional<StudentCourseTaskCompletion> findByTaskIdAndStudentId(Long taskId, Long studentId);
}
