package com.classflow.backendspringboot.admin.requestdocument;

import com.classflow.backendspringboot.common.FileStorageService;
import com.classflow.backendspringboot.common.exception.NotFoundException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.ResultSetExtractor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.sql.ResultSet;
import java.sql.SQLException;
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
    public List<RequestDocumentItem> list() {
        return jdbc.query("""
                SELECT id,title,description,file_name,file_url,published_at
                FROM request_documents
                ORDER BY published_at DESC,id DESC
                """, (rs, row) -> map(rs));
    }

    @Transactional
    public RequestDocumentItem create(long adminId, RequestDocumentRequest request) {
        Content content = validate(request);
        requireOwnedFile(adminId, content.fileName(), content.fileUrl());
        jdbc.update("""
                INSERT INTO request_documents(title,description,file_name,file_url)
                VALUES (?,?,?,?)
                """, content.title(), content.description(), content.fileName(), content.fileUrl());
        Long id = jdbc.queryForObject("SELECT LAST_INSERT_ID()", Long.class);
        return find(id);
    }

    @Transactional
    public RequestDocumentItem update(long adminId, long id, RequestDocumentRequest request) {
        if (!exists(id)) throw new NotFoundException("Request document not found");
        Content content = validate(request);
        boolean replaceFile = StringUtils.hasText(content.fileName()) || StringUtils.hasText(content.fileUrl());
        if (replaceFile) requireOwnedFile(adminId, content.fileName(), content.fileUrl());

        int changed = replaceFile
                ? jdbc.update("""
                    UPDATE request_documents
                    SET title=?,description=?,file_name=?,file_url=?
                    WHERE id=?
                    """, content.title(), content.description(), content.fileName(), content.fileUrl(), id)
                : jdbc.update("UPDATE request_documents SET title=?,description=? WHERE id=?",
                    content.title(), content.description(), id);
        if (changed == 0) throw new NotFoundException("Request document not found");
        return find(id);
    }

    @Transactional
    public void delete(long id) {
        if (jdbc.update("DELETE FROM request_documents WHERE id=?", id) == 0) {
            throw new NotFoundException("Request document not found");
        }
    }

    private RequestDocumentItem find(long id) {
        return jdbc.query("""
                SELECT id,title,description,file_name,file_url,published_at
                FROM request_documents WHERE id=?
                """, (ResultSetExtractor<RequestDocumentItem>) result -> result.next() ? map(result) : null, id);
    }

    private boolean exists(long id) {
        Integer count = jdbc.queryForObject("SELECT COUNT(*) FROM request_documents WHERE id=?", Integer.class, id);
        return count != null && count > 0;
    }

    private Content validate(RequestDocumentRequest request) {
        if (request == null || !StringUtils.hasText(request.title()) || request.title().trim().length() > 200) {
            throw new IllegalArgumentException("A title of at most 200 characters is required");
        }
        if (request.description() != null && request.description().length() > 5000) {
            throw new IllegalArgumentException("Description must be at most 5000 characters");
        }
        String fileName = StringUtils.hasText(request.fileName()) ? request.fileName().trim() : null;
        String fileUrl = StringUtils.hasText(request.fileUrl()) ? request.fileUrl().trim() : null;
        if ((fileName == null) != (fileUrl == null)) {
            throw new IllegalArgumentException("File name and uploaded file URL must be provided together");
        }
        return new Content(request.title().trim(), request.description() == null ? null : request.description().trim(),
                fileName, fileUrl);
    }

    private void requireOwnedFile(long adminId, String fileName, String fileUrl) {
        if (fileName == null || fileName.length() > 255 || fileUrl == null
                || !fileUrl.matches("^/api/files/[1-9][0-9]*$")) {
            throw new IllegalArgumentException("Select a valid uploaded document");
        }
        try {
            long fileId = Long.parseLong(fileUrl.substring("/api/files/".length()));
            if (!files.isOwnedBy(fileId, adminId)) {
                throw new IllegalArgumentException("Document file must be uploaded by this administrator");
            }
        } catch (NumberFormatException ex) {
            throw new IllegalArgumentException("Select a valid uploaded document", ex);
        }
    }

    private static RequestDocumentItem map(ResultSet rs) throws SQLException {
        return new RequestDocumentItem(rs.getLong("id"), rs.getString("title"), rs.getString("description"),
                rs.getString("file_name"), rs.getString("file_url"), rs.getTimestamp("published_at").toInstant());
    }

    private record Content(String title, String description, String fileName, String fileUrl) {}

    public record RequestDocumentRequest(String title, String description, String fileName, String fileUrl) {}
    public record RequestDocumentItem(Long id, String title, String description, String fileName,
                                      String fileUrl, Instant publishedAt) {}
}
