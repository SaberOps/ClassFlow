package com.classflow.backendspringboot.admin.announcement;

import com.classflow.backendspringboot.common.exception.NotFoundException;
import com.classflow.backendspringboot.user.User;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Instant;
import java.util.List;
import java.util.Locale;

@Service
public class AdminAnnouncementService {
    private final JdbcTemplate jdbc;

    public AdminAnnouncementService(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    @Transactional(readOnly = true)
    public List<AnnouncementSummary> list() {
        return jdbc.query("""
                SELECT a.id, a.title, a.body, a.target_type, a.target_id, a.published_at,
                       u.first_name, u.last_name
                FROM announcements a JOIN users u ON u.id = a.author_id
                ORDER BY a.published_at DESC, a.id DESC
                """, (rs, row) -> map(rs));
    }

    @Transactional
    public AnnouncementSummary create(User author, AdminAnnouncementController.AnnouncementRequest request) {
        String title = request.title().trim();
        String body = request.body().trim();
        String targetType = request.targetType().trim().toUpperCase(Locale.ROOT);
        if (!StringUtils.hasText(title) || title.length() > 200 || !StringUtils.hasText(body)) {
            throw new IllegalArgumentException("Announcement title and body are required");
        }
        Long targetId = request.targetId();
        if ("ALL".equals(targetType)) {
            targetId = null;
        } else if (targetId == null || targetId <= 0) {
            throw new IllegalArgumentException("A target is required for this audience");
        } else if ("CLASS".equals(targetType)) {
            requireTarget("SELECT COUNT(*) FROM classes WHERE id=?", targetId);
        } else if ("DEPARTMENT".equals(targetType)) {
            requireTarget("SELECT COUNT(*) FROM filieres WHERE id=?", targetId);
        } else {
            throw new IllegalArgumentException("Unsupported announcement audience");
        }

        jdbc.update("INSERT INTO announcements(author_id,title,body,target_type,target_id) VALUES(?,?,?,?,?)",
                author.getId(), title, body, targetType, targetId);
        Long id = jdbc.queryForObject("SELECT LAST_INSERT_ID()", Long.class);
        return jdbc.queryForObject("""
                SELECT a.id, a.title, a.body, a.target_type, a.target_id, a.published_at,
                       u.first_name, u.last_name
                FROM announcements a JOIN users u ON u.id = a.author_id WHERE a.id=?
                """, (rs, row) -> map(rs), id);
    }

    @Transactional
    public AnnouncementSummary update(long id, AdminAnnouncementController.AnnouncementRequest request) {
        Integer exists = jdbc.queryForObject("SELECT COUNT(*) FROM announcements WHERE id=?", Integer.class, id);
        if (exists == null || exists == 0) throw new NotFoundException("Announcement not found");
        String title = request.title().trim();
        String body = request.body().trim();
        String targetType = request.targetType().trim().toUpperCase(Locale.ROOT);
        if (!StringUtils.hasText(title) || title.length() > 200 || !StringUtils.hasText(body)) {
            throw new IllegalArgumentException("Announcement title and body are required");
        }
        Long targetId = request.targetId();
        if ("ALL".equals(targetType)) targetId = null;
        else if (targetId == null || targetId <= 0) throw new IllegalArgumentException("A target is required for this audience");
        else if ("CLASS".equals(targetType)) requireTarget("SELECT COUNT(*) FROM classes WHERE id=?", targetId);
        else if ("DEPARTMENT".equals(targetType)) requireTarget("SELECT COUNT(*) FROM filieres WHERE id=?", targetId);
        else throw new IllegalArgumentException("Unsupported announcement audience");

        jdbc.update("UPDATE announcements SET title=?, body=?, target_type=?, target_id=? WHERE id=?",
                title, body, targetType, targetId, id);
        clearAnnouncementNotifications(id);
        return jdbc.queryForObject("""
                SELECT a.id, a.title, a.body, a.target_type, a.target_id, a.published_at,
                       u.first_name, u.last_name
                FROM announcements a JOIN users u ON u.id = a.author_id WHERE a.id=?
                """, (rs, row) -> map(rs), id);
    }

    @Transactional
    public void delete(long id) {
        if (jdbc.update("DELETE FROM announcements WHERE id=?", id) == 0) {
            throw new NotFoundException("Announcement not found");
        }
        clearAnnouncementNotifications(id);
    }

    private void clearAnnouncementNotifications(long announcementId) {
        jdbc.update("""
                DELETE FROM notifications
                WHERE type='ANNOUNCEMENT' AND reference_key LIKE CONCAT('announcement:', ?, ':%')
                """, announcementId);
    }

    private void requireTarget(String sql, long id) {
        Integer count = jdbc.queryForObject(sql, Integer.class, id);
        if (count == null || count == 0) throw new NotFoundException("Announcement target not found");
    }

    private static AnnouncementSummary map(ResultSet rs) throws SQLException {
        return new AnnouncementSummary(rs.getLong("id"), rs.getString("title"), rs.getString("body"),
                rs.getString("target_type"), (Long) rs.getObject("target_id"),
                rs.getString("first_name") + " " + rs.getString("last_name"),
                rs.getTimestamp("published_at").toInstant());
    }

    public record AnnouncementSummary(Long id, String title, String body, String targetType, Long targetId,
                                      String authorName, Instant publishedAt) {}
}
