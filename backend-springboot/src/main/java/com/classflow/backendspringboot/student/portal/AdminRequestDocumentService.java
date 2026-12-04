package com.classflow.backendspringboot.student.portal;

import com.classflow.backendspringboot.common.FileStorageService;
import com.classflow.backendspringboot.common.exception.NotFoundException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
public class AdminRequestDocumentService {
    private final JdbcTemplate jdbc;
    private final FileStorageService files;

    public AdminRequestDocumentService(JdbcTemplate jdbc, FileStorageService files) {
        this.jdbc = jdbc;
        this.files = files;
    }

    @Transactional(readOnly = true)
    public List<RequestDocumentDto> list() {
        return jdbc.query("""
                SELECT id,title,description,file_name,file_url,published_at
                FROM request_documents ORDER BY published_at DESC,id DESC
                """, (rs, row) -> new RequestDocumentDto(
                rs.getLong("id"),
                rs.getString("title"),
                rs.getString("description"),
                rs.getString("file_name"),
                rs.getString("file_url"),
                rs.getTimestamp("published_at").toInstant()));
    }

    @Transactional
    public RequestDocumentDto create(String title, String description, String fileUrl, long adminId) {
        FileStorageService.StoredFile file = files.requireOwnedFile(fileUrl, adminId);
        jdbc.update("""
                INSERT INTO request_documents(title,description,file_name,file_url)
                VALUES (?,?,?,?)
                """, title.trim(), blankToNull(description), file.fileName(), file.url());
        Long id = jdbc.queryForObject("SELECT LAST_INSERT_ID()", Long.class);
        return get(id);
    }

    @Transactional
    public RequestDocumentDto update(
            long id, String title, String description, String fileUrl, long adminId) {
        RequestDocumentDto existing = get(id);
        String fileName = existing.fileName();
        String savedFileUrl = existing.fileUrl();
        if (!existing.fileUrl().equals(fileUrl)) {
            FileStorageService.StoredFile file = files.requireOwnedFile(fileUrl, adminId);
            fileName = file.fileName();
            savedFileUrl = file.url();
        }
        jdbc.update("""
                UPDATE request_documents
                SET title=?,description=?,file_name=?,file_url=?
                WHERE id=?
                """, title.trim(), blankToNull(description), fileName, savedFileUrl, id);
        return get(id);
    }

    @Transactional
    public void delete(long id) {
        if (jdbc.update("DELETE FROM request_documents WHERE id=?", id) == 0) {
            throw new NotFoundException("Request document not found");
        }
    }

    private RequestDocumentDto get(long id) {
        return jdbc.query("""
                SELECT id,title,description,file_name,file_url,published_at
                FROM request_documents WHERE id=?
                """, rs -> rs.next()
                ? new RequestDocumentDto(
                    rs.getLong("id"),
                    rs.getString("title"),
                    rs.getString("description"),
                    rs.getString("file_name"),
                    rs.getString("file_url"),
                    rs.getTimestamp("published_at").toInstant())
                : throwNotFound(), id);
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private RequestDocumentDto throwNotFound() {
        throw new NotFoundException("Request document not found");
    }

    public record RequestDocumentDto(
            Long id, String title, String description, String fileName, String fileUrl, Instant publishedAt) {}
}
