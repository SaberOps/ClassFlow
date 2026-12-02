package com.classflow.backendspringboot.academic;

import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.classflow.backendspringboot.academic.dto.StudentCreatedResponse;
import com.classflow.backendspringboot.config.MethodSecurityConfig;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(AdminAcademicController.class)
@Import(MethodSecurityConfig.class)
class AdminAcademicControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private AdminAcademicService service;

    @Test
    @WithMockUser(roles = "TEACHER")
    void nonAdminCannotAssignCoursesToClasses() throws Exception {
        mockMvc.perform(post("/api/admin/filieres/course-assignments").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"teacherId": 4, "courseId": 12, "classId": 8}
                                """))
                .andExpect(status().isForbidden());

        verifyNoInteractions(service);
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void classCreationRequiresAnInitialStudent() throws Exception {
        mockMvc.perform(post("/api/admin/filieres/1/classes").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Year 1"}
                                """))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(service);
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void studentTransferRequiresExplicitConfirmation() throws Exception {
        mockMvc.perform(put("/api/admin/filieres/students/4/class").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"targetClassId": 2, "confirmed": false}
                                """))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(service);
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void confirmedStudentTransferDelegatesToService() throws Exception {
        mockMvc.perform(put("/api/admin/filieres/students/4/class").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"targetClassId": 2, "confirmed": true}
                                """))
                .andExpect(status().isOk());

        verify(service).transferStudent(4L, 2L);
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void studentCreationReturnsOneTimePasswordAndForcedChangeFlag() throws Exception {
        when(service.createStudent(eq(2L), any()))
                .thenReturn(new StudentCreatedResponse(
                        20L, "Ada", "Lovelace", "ada@example.test", "temporary-secret", true));

        mockMvc.perform(post("/api/admin/filieres/classes/2/students").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "firstName": "Ada",
                                  "lastName": "Lovelace",
                                  "email": "ada@example.test",
                                  "nationalId": "ID-42"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.temporaryPassword").value("temporary-secret"))
                .andExpect(jsonPath("$.mustChangePassword").value(true));
    }
}
