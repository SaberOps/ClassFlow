package com.classflow.backendspringboot.student.portal;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class StudentNotificationScheduler {
    private final JdbcTemplate jdbc;
    private final int deadlineNoticeHours;

    public StudentNotificationScheduler(JdbcTemplate jdbc,
            @Value("${classflow.notifications.assignment-deadline-hours:24}") int deadlineNoticeHours) {
        this.jdbc = jdbc;
        this.deadlineNoticeHours = Math.max(1, deadlineNoticeHours);
    }

    @Scheduled(fixedDelay = 300000)
    @Transactional
    public void publishStudentNotifications() {
        jdbc.update("""
            INSERT INTO notifications(user_id,type,title,body,link,reference_key,read_flag)
            SELECT e.student_id,'DEADLINE','Échéance proche',
                   CONCAT('Le devoir « ',a.title,' » arrive bientôt à échéance.'),
                   CONCAT('/student/assignments/',a.id),
                   CONCAT('assignment-due:',a.id,':',e.student_id),FALSE
            FROM assignments a
            JOIN enrollments e ON e.course_id=a.course_id
            JOIN users u ON u.id=e.student_id AND u.role='STUDENT' AND u.enabled=TRUE AND u.deleted_at IS NULL
            WHERE a.due_at>CURRENT_TIMESTAMP(6)
              AND a.due_at<=TIMESTAMPADD(HOUR, ?, CURRENT_TIMESTAMP(6))
            ON DUPLICATE KEY UPDATE reference_key=VALUES(reference_key)
            """, deadlineNoticeHours);

        jdbc.update("""
            INSERT INTO notifications(user_id,type,title,body,link,reference_key,read_flag)
            SELECT u.id,'ANNOUNCEMENT','Nouvelle annonce',a.title,
                   '/student/feed',CONCAT('announcement:',a.id,':',u.id),FALSE
            FROM announcements a
            JOIN users u ON u.role='STUDENT' AND u.enabled=TRUE AND u.deleted_at IS NULL
            LEFT JOIN students s ON s.user_id=u.id
            LEFT JOIN classes cl ON cl.id=s.class_id
            WHERE a.course_id IS NULL
              AND (a.target_type='ALL'
                   OR (a.target_type='CLASS' AND a.target_id=s.class_id)
                   OR (a.target_type='DEPARTMENT' AND a.target_id=cl.filiere_id))
            UNION ALL
            SELECT e.student_id,'ANNOUNCEMENT','Nouvelle annonce',a.title,
                   '/student/feed',CONCAT('announcement:',a.id,':',e.student_id),FALSE
            FROM announcements a
            JOIN enrollments e ON e.course_id=a.course_id
            JOIN users u ON u.id=e.student_id AND u.role='STUDENT' AND u.enabled=TRUE AND u.deleted_at IS NULL
            WHERE a.course_id IS NOT NULL
            UNION ALL
            SELECT DISTINCT c.teacher_id,'ANNOUNCEMENT','Nouvelle annonce',a.title,
                   '/teacher/notifications',CONCAT('announcement:',a.id,':',c.teacher_id),FALSE
            FROM announcements a
            JOIN courses c ON c.id=a.course_id
            JOIN users u ON u.id=c.teacher_id AND u.role='TEACHER' AND u.enabled=TRUE AND u.deleted_at IS NULL
            WHERE a.course_id IS NOT NULL AND c.active=TRUE
            UNION ALL
            SELECT DISTINCT c.teacher_id,'ANNOUNCEMENT','Nouvelle annonce',a.title,
                   '/teacher/notifications',CONCAT('announcement:',a.id,':',c.teacher_id),FALSE
            FROM announcements a
            CROSS JOIN courses c
            JOIN course_class_assignments cca ON cca.course_id=c.id
            JOIN classes cl ON cl.id=cca.class_id
            JOIN users u ON u.id=c.teacher_id AND u.role='TEACHER' AND u.enabled=TRUE AND u.deleted_at IS NULL
            WHERE a.course_id IS NULL AND c.active=TRUE
              AND ((a.target_type='CLASS' AND a.target_id=cl.id)
                   OR (a.target_type='DEPARTMENT' AND a.target_id=cl.filiere_id))
            ON DUPLICATE KEY UPDATE reference_key=VALUES(reference_key)
            """);

        jdbc.update("""
            INSERT INTO notifications(user_id,type,title,body,link,reference_key,read_flag)
            SELECT e.student_id,'COURSE_CONTENT','Nouveau contenu de cours',r.title,
                   CONCAT('/student/courses/',r.course_id),
                   CONCAT('resource:',r.id,':',e.student_id,':',DATE_FORMAT(r.updated_at,'%Y%m%d%H%i%s%f')),FALSE
            FROM resources r
            JOIN enrollments e ON e.course_id=r.course_id
            JOIN users u ON u.id=e.student_id AND u.role='STUDENT' AND u.enabled=TRUE AND u.deleted_at IS NULL
            WHERE r.updated_at>=DATE_SUB(CURRENT_TIMESTAMP(6),INTERVAL 10 MINUTE)
              AND r.updated_at<=CURRENT_TIMESTAMP(6)
            ON DUPLICATE KEY UPDATE reference_key=VALUES(reference_key)
            """);

        jdbc.update("""
            INSERT INTO notifications(user_id,type,title,body,link,reference_key,read_flag)
            SELECT e.student_id,'SCHEDULE_CHANGE','Modification de séance',
                   CONCAT('La séance « ',COALESCE(t.title,c.title),' » a été modifiée.'),
                   '/student/timetable',CONCAT('session-change:',t.id,':',t.change_version,':',e.student_id),FALSE
            FROM timetable_sessions t
            JOIN courses c ON c.id=t.course_id
            JOIN enrollments e ON e.course_id=t.course_id
            JOIN students s ON s.user_id=e.student_id AND s.class_id=t.class_id
            JOIN users u ON u.id=e.student_id AND u.role='STUDENT' AND u.enabled=TRUE AND u.deleted_at IS NULL
            WHERE t.last_minute_change=TRUE
              AND t.starts_at BETWEEN CURRENT_TIMESTAMP(6) AND DATE_ADD(CURRENT_TIMESTAMP(6),INTERVAL 48 HOUR)
            UNION ALL
            SELECT COALESCE(t.teacher_id,c.teacher_id),'SCHEDULE_CHANGE','Modification de séance',
                   CONCAT('La séance « ',COALESCE(t.title,c.title),' » a été modifiée.'),
                   '/teacher/timetable',
                   CONCAT('session-change:',t.id,':',t.change_version,':',COALESCE(t.teacher_id,c.teacher_id)),FALSE
            FROM timetable_sessions t
            JOIN courses c ON c.id=t.course_id
            JOIN users u ON u.id=COALESCE(t.teacher_id,c.teacher_id)
                         AND u.role='TEACHER' AND u.enabled=TRUE AND u.deleted_at IS NULL
            WHERE t.last_minute_change=TRUE
              AND t.starts_at BETWEEN CURRENT_TIMESTAMP(6) AND DATE_ADD(CURRENT_TIMESTAMP(6),INTERVAL 48 HOUR)
            ON DUPLICATE KEY UPDATE reference_key=VALUES(reference_key)
            """);
    }
}
