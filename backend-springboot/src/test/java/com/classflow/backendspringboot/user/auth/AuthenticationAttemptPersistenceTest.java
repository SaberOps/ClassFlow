package com.classflow.backendspringboot.user.auth;

import com.classflow.backendspringboot.user.Role;
import com.classflow.backendspringboot.user.User;
import com.classflow.backendspringboot.user.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;

@SpringBootTest
@AutoConfigureMockMvc
class AuthenticationAttemptPersistenceTest {
    @Autowired private MockMvc mockMvc;
    @Autowired private UserRepository users;
    @Autowired private PasswordEncoder passwords;
    @Autowired private JdbcTemplate jdbc;

    @Test
    @Transactional
    void rejectedLoginPersistsAnAttemptAgainstTheAccount() throws Exception {
        String email = "lockout-" + UUID.randomUUID() + "@classflow.test";
        User user = new User();
        user.setFirstName("Login");
        user.setLastName("Audit");
        user.setEmail(email);
        user.setPasswordHash(passwords.encode("CorrectPass123!"));
        user.setRole(Role.STUDENT);
        user = users.saveAndFlush(user);

        mockMvc.perform(post("/api/auth/login")
                        .with(SecurityMockMvcRequestPostProcessors.csrf())
                        .contentType(APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"incorrect\"}"))
                .andExpect(status().isUnauthorized());

        Integer attempts = jdbc.queryForObject(
                "SELECT COUNT(*) FROM login_attempts WHERE user_id = ? AND attempted_email = ? AND succeeded = FALSE",
                Integer.class,
                user.getId(),
                email);
        assertEquals(1, attempts);
    }

    @Test
    @Transactional
    void invalidEmailAndInvalidPasswordReturnTheSameNeutralError() throws Exception {
        String email = "generic-error-" + UUID.randomUUID() + "@classflow.test";
        User user = new User();
        user.setFirstName("Generic");
        user.setLastName("Error");
        user.setEmail(email);
        user.setPasswordHash(passwords.encode("CorrectPass123!"));
        user.setRole(Role.STUDENT);
        users.saveAndFlush(user);

        mockMvc.perform(post("/api/auth/login")
                        .with(SecurityMockMvcRequestPostProcessors.csrf())
                        .contentType(APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"wrong\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.detail").value("Invalid email or password"));
        mockMvc.perform(post("/api/auth/login")
                        .with(SecurityMockMvcRequestPostProcessors.csrf())
                        .contentType(APPLICATION_JSON)
                        .content("{\"email\":\"unknown-" + UUID.randomUUID()
                                + "@classflow.test\",\"password\":\"wrong\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.detail").value("Invalid email or password"));
    }

    @Test
    @Transactional
    void logoutInvalidatesTheAuthenticatedSessionAndProtectedApiAccess() throws Exception {
        String email = "logout-" + UUID.randomUUID() + "@classflow.test";
        User user = new User();
        user.setFirstName("Logout");
        user.setLastName("Audit");
        user.setEmail(email);
        user.setPasswordHash(passwords.encode("CorrectPass123!"));
        user.setRole(Role.STUDENT);
        users.saveAndFlush(user);

        var loginResult = mockMvc.perform(post("/api/auth/login")
                        .with(SecurityMockMvcRequestPostProcessors.csrf())
                        .contentType(APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"CorrectPass123!\"}"))
                .andExpect(status().isOk())
                .andReturn();
        MockHttpSession session = (MockHttpSession) loginResult.getRequest().getSession(false);
        assertNotNull(session);

        mockMvc.perform(get("/api/auth/me").session(session))
                .andExpect(status().isOk());
        mockMvc.perform(post("/api/auth/logout")
                        .session(session)
                        .with(SecurityMockMvcRequestPostProcessors.csrf()))
                .andExpect(status().isNoContent());

        assertTrue(session.isInvalid());
        mockMvc.perform(get("/api/auth/me"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @Transactional
    void studentSessionIsForbiddenFromTeacherApi() throws Exception {
        String email = "role-check-" + UUID.randomUUID() + "@classflow.test";
        User user = new User();
        user.setFirstName("Role");
        user.setLastName("Check");
        user.setEmail(email);
        user.setPasswordHash(passwords.encode("CorrectPass123!"));
        user.setRole(Role.STUDENT);
        users.saveAndFlush(user);

        var loginResult = mockMvc.perform(post("/api/auth/login")
                        .with(SecurityMockMvcRequestPostProcessors.csrf())
                        .contentType(APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"CorrectPass123!\"}"))
                .andExpect(status().isOk())
                .andReturn();
        MockHttpSession session = (MockHttpSession) loginResult.getRequest().getSession(false);
        assertNotNull(session);

        mockMvc.perform(get("/api/teacher/courses").session(session))
                .andExpect(status().isForbidden());
    }

    @Test
    @Transactional
    void everyRoleIsForbiddenFromTheOtherRoleApis() throws Exception {
        MockHttpSession student = loginAs(Role.STUDENT);
        MockHttpSession teacher = loginAs(Role.TEACHER);
        MockHttpSession admin = loginAs(Role.ADMIN);

        mockMvc.perform(get("/api/admin/users").session(student)).andExpect(status().isForbidden());
        mockMvc.perform(get("/api/teacher/courses").session(student)).andExpect(status().isForbidden());
        mockMvc.perform(get("/api/student/attendance").session(teacher)).andExpect(status().isForbidden());
        mockMvc.perform(get("/api/admin/users").session(teacher)).andExpect(status().isForbidden());
        mockMvc.perform(get("/api/student/attendance").session(admin)).andExpect(status().isForbidden());
        mockMvc.perform(get("/api/teacher/courses").session(admin)).andExpect(status().isForbidden());
    }

    private MockHttpSession loginAs(Role role) throws Exception {
        String email = "cross-role-" + role.name().toLowerCase() + "-" + UUID.randomUUID() + "@classflow.test";
        User user = new User();
        user.setFirstName("Cross");
        user.setLastName("Role");
        user.setEmail(email);
        user.setPasswordHash(passwords.encode("CorrectPass123!"));
        user.setRole(role);
        users.saveAndFlush(user);

        var result = mockMvc.perform(post("/api/auth/login")
                        .with(SecurityMockMvcRequestPostProcessors.csrf())
                        .contentType(APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"CorrectPass123!\"}"))
                .andExpect(status().isOk())
                .andReturn();
        return (MockHttpSession) result.getRequest().getSession(false);
    }
}
