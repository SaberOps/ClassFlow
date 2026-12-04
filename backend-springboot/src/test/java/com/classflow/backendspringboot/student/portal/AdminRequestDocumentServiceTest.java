package com.classflow.backendspringboot.student.portal;

import com.classflow.backendspringboot.common.FileStorageService;
import com.classflow.backendspringboot.common.exception.NotFoundException;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

class AdminRequestDocumentServiceTest {
    @Test
    void cannotCreateADocumentFromAnotherUsersUpload() {
        JdbcTemplate jdbc = mock(JdbcTemplate.class);
        FileStorageService files = mock(FileStorageService.class);
        when(files.requireOwnedFile("/api/files/41", 9L))
                .thenThrow(new NotFoundException("File not found"));
        AdminRequestDocumentService service = new AdminRequestDocumentService(jdbc, files);

        assertThrows(NotFoundException.class, () -> service.create("Form", null, "/api/files/41", 9L));

        verifyNoInteractions(jdbc);
    }

    @Test
    void deletingUnknownDocumentReturnsNotFound() {
        JdbcTemplate jdbc = mock(JdbcTemplate.class);
        FileStorageService files = mock(FileStorageService.class);
        when(jdbc.update("DELETE FROM request_documents WHERE id=?", 12L)).thenReturn(0);
        AdminRequestDocumentService service = new AdminRequestDocumentService(jdbc, files);

        assertThrows(NotFoundException.class, () -> service.delete(12L));

        verify(jdbc).update("DELETE FROM request_documents WHERE id=?", 12L);
    }
}
