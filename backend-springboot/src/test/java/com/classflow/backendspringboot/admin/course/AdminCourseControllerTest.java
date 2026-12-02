package com.classflow.backendspringboot.admin.course;

import com.classflow.backendspringboot.config.MethodSecurityConfig;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.Mockito.verifyNoInteractions;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(AdminCourseController.class)
@Import(MethodSecurityConfig.class)
class AdminCourseControllerTest {
    @Autowired private MockMvc mockMvc;
    @MockitoBean private AdminCourseService service;

    @Test
    @WithMockUser(roles = "TEACHER")
    void nonAdminCannotReadTheAdminCourseCatalog() throws Exception {
        mockMvc.perform(get("/api/admin/courses"))
                .andExpect(status().isForbidden());

        verifyNoInteractions(service);
    }
}
