package com.classflow.backendspringboot.admin.timetable;

import com.classflow.backendspringboot.student.timetable.TimetableSession;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.time.format.DateTimeFormatter;
import java.util.LinkedHashMap;
import java.util.Map;

@Service
public class ScheduleChangeNotificationService {

    private static final DateTimeFormatter INSTANT_FORMAT = DateTimeFormatter.ISO_INSTANT;

    private final JdbcTemplate jdbc;

    public ScheduleChangeNotificationService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public void publish(TimetableSession session, Long previousCourseId, Long previousClassId,
            Long previousTeacherId, boolean cancelled, boolean newlyCreated) {
        Map<Long, String> recipients = new LinkedHashMap<>();
        addTeacher(recipients, previousTeacherId);
        Long currentTeacherId = session.getTeacher() == null
                ? session.getCourse().getTeacher().getId()
                : session.getTeacher().getId();
        addTeacher(recipients, currentTeacherId);
        addStudents(recipients, previousCourseId, previousClassId);
        addStudents(recipients, session.getCourse().getId(),
                session.getAcademicClass() == null ? null : session.getAcademicClass().getId());

        String title = cancelled ? "Séance annulée"
                : newlyCreated ? "Nouvelle séance" : "Modification de séance";
        String body = notificationBody(session, cancelled, newlyCreated);
        String referencePrefix = "session-change:" + session.getId() + ":" + session.getChangeVersion() + ":";
        for (Map.Entry<Long, String> recipient : recipients.entrySet()) {
            Long recipientId = recipient.getKey();
            jdbc.update("""
                    INSERT INTO notifications(user_id,type,title,body,link,reference_key,read_flag)
                    VALUES (?,'SCHEDULE_CHANGE',?,?,?,?,FALSE)
                    ON DUPLICATE KEY UPDATE reference_key=VALUES(reference_key)
                    """, recipientId, title, body, recipient.getValue(), referencePrefix + recipientId);
        }
    }

    private void addTeacher(Map<Long, String> recipients, Long teacherId) {
        if (teacherId == null) return;
        jdbc.queryForList("""
                SELECT id FROM users
                WHERE id=? AND role='TEACHER' AND enabled=TRUE AND deleted_at IS NULL
                """, Long.class, teacherId).forEach(id -> recipients.put(id, "/teacher/timetable"));
    }

    private void addStudents(Map<Long, String> recipients, Long courseId, Long classId) {
        if (courseId == null || classId == null) return;
        jdbc.queryForList("""
                SELECT DISTINCT u.id
                FROM enrollments e
                JOIN students s ON s.user_id=e.student_id AND s.class_id=?
                JOIN users u ON u.id=e.student_id
                WHERE e.course_id=? AND u.role='STUDENT'
                  AND u.enabled=TRUE AND u.deleted_at IS NULL
                """, Long.class, classId, courseId).forEach(id -> recipients.put(id, "/student/timetable"));
    }

    private static String notificationBody(TimetableSession session, boolean cancelled, boolean newlyCreated) {
        String sessionName = session.getTitle() == null || session.getTitle().isBlank()
                ? session.getCourse().getTitle() : session.getTitle();
        StringBuilder body = new StringBuilder("La séance « ").append(sessionName).append(" » ");
        if (cancelled) {
            body.append("prévue le ").append(INSTANT_FORMAT.format(session.getStartsAt())).append(" est annulée.");
        } else if (newlyCreated) {
            body.append("a été ajoutée le ").append(INSTANT_FORMAT.format(session.getStartsAt())).append(".");
        } else {
            body.append("a été modifiée. Nouvelle date : ")
                    .append(INSTANT_FORMAT.format(session.getStartsAt())).append(" – ")
                    .append(INSTANT_FORMAT.format(session.getEndsAt())).append('.');
        }
        if (!cancelled && session.getRoom() != null && !session.getRoom().isBlank()) {
            body.append(" Salle : ").append(session.getRoom()).append('.');
        }
        if (session.getChangeNote() != null && !session.getChangeNote().isBlank()) {
            body.append(" Motif : ").append(session.getChangeNote().trim());
        }
        return body.toString();
    }
}
