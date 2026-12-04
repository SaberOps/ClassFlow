package com.classflow.backendspringboot.academic;

import com.classflow.backendspringboot.common.exception.NotFoundException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TeacherClassAssignmentService {
    private final JdbcTemplate jdbc;

    public TeacherClassAssignmentService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Transactional(readOnly = true)
    public AssignmentOptions options() {
        List<TeacherOption> teachers = jdbc.query("""
                SELECT id,first_name,last_name
                FROM users
                WHERE role='TEACHER' AND enabled=TRUE AND deleted_at IS NULL
                ORDER BY last_name,first_name
                """, (rs, row) -> new TeacherOption(
                rs.getLong("id"), rs.getString("first_name"), rs.getString("last_name")));
        List<ClassOption> classes = jdbc.query("""
                SELECT c.id,c.name,f.name AS filiere_name
                FROM classes c JOIN filieres f ON f.id=c.filiere_id
                ORDER BY f.name,c.name
                """, (rs, row) -> new ClassOption(
                rs.getLong("id"), rs.getString("name"), rs.getString("filiere_name")));
        List<AssignmentOption> assignments = jdbc.query("""
                SELECT teacher_id,class_id FROM teacher_class_assignments
                ORDER BY teacher_id,class_id
                """, (rs, row) -> new AssignmentOption(
                rs.getLong("teacher_id"), rs.getLong("class_id")));
        return new AssignmentOptions(teachers, classes, assignments);
    }

    @Transactional
    public void assign(long teacherId, long classId) {
        Integer teacherCount = jdbc.queryForObject("""
                SELECT COUNT(*) FROM users
                WHERE id=? AND role='TEACHER' AND enabled=TRUE AND deleted_at IS NULL
                """, Integer.class, teacherId);
        if (teacherCount == null || teacherCount == 0) {
            throw new NotFoundException("Active teacher not found");
        }
        Integer classCount = jdbc.queryForObject(
                "SELECT COUNT(*) FROM classes WHERE id=?", Integer.class, classId);
        if (classCount == null || classCount == 0) {
            throw new NotFoundException("Class not found");
        }
        jdbc.update("""
                INSERT INTO teacher_class_assignments(teacher_id,class_id)
                VALUES (?,?)
                ON DUPLICATE KEY UPDATE class_id=VALUES(class_id)
                """, teacherId, classId);
    }

    @Transactional
    public void unassign(long teacherId, long classId) {
        if (jdbc.update("""
                DELETE FROM teacher_class_assignments
                WHERE teacher_id=? AND class_id=?
                """, teacherId, classId) == 0) {
            throw new NotFoundException("Teacher/class assignment not found");
        }
    }

    @Transactional(readOnly = true)
    public List<TeacherClassDto> assignedToTeacher(long teacherId) {
        return jdbc.query("""
                SELECT c.id,c.name,f.name AS filiere_name,COUNT(s.id) AS student_count
                FROM teacher_class_assignments a
                JOIN classes c ON c.id=a.class_id
                JOIN filieres f ON f.id=c.filiere_id
                LEFT JOIN students s ON s.class_id=c.id
                WHERE a.teacher_id=?
                GROUP BY c.id,c.name,f.name
                ORDER BY f.name,c.name
                """, (rs, row) -> new TeacherClassDto(
                rs.getLong("id"), rs.getString("name"), rs.getString("filiere_name"),
                rs.getLong("student_count")), teacherId);
    }

    public record AssignmentOptions(
            List<TeacherOption> teachers, List<ClassOption> classes, List<AssignmentOption> assignments) {}
    public record TeacherOption(Long id, String firstName, String lastName) {}
    public record ClassOption(Long id, String name, String filiereName) {}
    public record AssignmentOption(Long teacherId, Long classId) {}
    public record TeacherClassDto(Long id, String name, String filiereName, long studentCount) {}
}
