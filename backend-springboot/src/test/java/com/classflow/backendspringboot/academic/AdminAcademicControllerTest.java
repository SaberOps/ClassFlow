package com.classflow.backendspringboot.academic;

import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.verify;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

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
    void adminCanRequestAStudentClassTransfer() throws Exception {
        mockMvc.perform(put("/api/admin/filieres/students/41/class").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"classId": 12}
                                """))
                .andExpect(status().isOk());

        verify(service).transferStudentClass(41L, 12L);
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void classTransferRequiresTargetClassId() throws Exception {
        mockMvc.perform(put("/api/admin/filieres/students/41/class").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(service);
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void classCreationRequiresAnInitialStudent() throws Exception {
        mockMvc.perform(post("/api/admin/filieres/3/classes").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Year 1"}
                                """))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(service);
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void adminCanIndividuallyEnrollAStudentIntoACourse() throws Exception {
        mockMvc.perform(post("/api/admin/filieres/individual-enrollments").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"courseId": 12, "studentId": 41}
                                """))
                .andExpect(status().isNoContent());

        verify(service).enrollStudentInCourse(12L, 41L);
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void individualEnrollmentRequiresBothIds() throws Exception {
        mockMvc.perform(post("/api/admin/filieres/individual-enrollments").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(service);
    }
}
