package com.classflow.backendspringboot.student.portal;

import com.classflow.backendspringboot.config.MethodSecurityConfig;
import com.classflow.backendspringboot.user.User;
import com.classflow.backendspringboot.user.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Optional;

import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(AdminRequestDocumentController.class)
@Import(MethodSecurityConfig.class)
class AdminRequestDocumentControllerTest {
    @Autowired
    MockMvc mockMvc;
    @MockitoBean
    AdminRequestDocumentService service;
    @MockitoBean
    UserRepository users;

    @Test
    @WithMockUser(roles = "TEACHER")
    void nonAdminCannotCreateRequestDocuments() throws Exception {
        mockMvc.perform(post("/api/admin/request-documents").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title":"Form","fileUrl":"/api/files/41"}
                                """))
                .andExpect(status().isForbidden());

        verifyNoInteractions(service, users);
    }

    @Test
    @WithMockUser(username = "admin@example.test", roles = "ADMIN")
    void adminCanCreateDocumentUsingTheirUploadedFile() throws Exception {
        User admin = new User();
        admin.setId(9L);
        when(users.findByEmailIgnoreCaseAndDeletedAtIsNull("admin@example.test"))
                .thenReturn(Optional.of(admin));

        mockMvc.perform(post("/api/admin/request-documents").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title":"Formulaire","description":"Demande","fileUrl":"/api/files/41"}
                                """))
                .andExpect(status().isCreated());

        verify(service).create("Formulaire", "Demande", "/api/files/41", 9L);
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void titleIsRequired() throws Exception {
        mockMvc.perform(post("/api/admin/request-documents").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title":" ","fileUrl":"/api/files/41"}
                                """))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(service, users);
    }
}
