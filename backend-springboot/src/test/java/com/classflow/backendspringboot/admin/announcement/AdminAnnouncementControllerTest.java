package com.classflow.backendspringboot.admin.announcement;

import com.classflow.backendspringboot.config.MethodSecurityConfig;
import com.classflow.backendspringboot.user.UserRepository;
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

@WebMvcTest(AdminAnnouncementController.class)
@Import(MethodSecurityConfig.class)
class AdminAnnouncementControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private AdminAnnouncementService service;

    @MockitoBean
    private UserRepository users;

    @Test
    @WithMockUser(roles = "TEACHER")
    void nonAdminCannotReadAdminAnnouncements() throws Exception {
        mockMvc.perform(get("/api/admin/announcements"))
                .andExpect(status().isForbidden());

        verifyNoInteractions(service, users);
    }
}
