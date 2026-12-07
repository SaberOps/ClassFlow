package com.classflow.backendspringboot.user.auth;

import com.classflow.backendspringboot.user.Role;
import com.classflow.backendspringboot.user.User;
import com.classflow.backendspringboot.user.UserRepository;
import com.classflow.backendspringboot.user.auth.dto.AuthResponse;
import com.classflow.backendspringboot.user.auth.dto.LoginRequest;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.session.SessionAuthenticationStrategy;
import org.springframework.security.web.context.SecurityContextRepository;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.same;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthenticationControllerTest {

    @Mock
    AuthenticationManager authenticationManager;

    @Mock
    SecurityContextRepository securityContextRepository;

    @Mock
    SessionAuthenticationStrategy sessionAuthenticationStrategy;

    @Mock
    UserRepository users;

    @Mock
    JdbcTemplate jdbc;

    private AuthenticationController controller;

    @BeforeEach
    void setUp() {
        controller = new AuthenticationController(
                authenticationManager, securityContextRepository, sessionAuthenticationStrategy, users, jdbc, 5, 900);
    }

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void loginSavesAuthenticatedContextInSessionAndReturnsSafeAccountDetails() {
        var authentication = UsernamePasswordAuthenticationToken.authenticated(
                "admin@classflow.test",
                null,
                List.of(new SimpleGrantedAuthority("ROLE_ADMIN")));
        User account = new User();
        account.setEmail("admin@classflow.test");
        account.setRole(Role.ADMIN);
        when(users.findByEmailIgnoreCaseAndDeletedAtIsNull("admin@classflow.test"))
                .thenReturn(java.util.Optional.of(account));
        when(authenticationManager.authenticate(any())).thenReturn(authentication);
        HttpServletRequest request = new MockHttpServletRequest();
        HttpServletResponse response = new MockHttpServletResponse();

        AuthResponse result = controller.login(
                new LoginRequest("admin@classflow.test", "password"), request, response);

        assertEquals(new AuthResponse("admin@classflow.test", Role.ADMIN, false), result);
        verify(sessionAuthenticationStrategy).onAuthentication(same(authentication), same(request), same(response));
        verify(securityContextRepository).saveContext(any(SecurityContext.class), same(request), same(response));
        assertEquals(authentication, SecurityContextHolder.getContext().getAuthentication());
    }

    @Test
    void fifthFailedAttemptLocksAccountForFifteenMinutes() {
        User account = new User();
        account.setEmail("teacher@classflow.test");
        account.setFailedLoginAttempts(4);
        when(users.findByEmailIgnoreCaseAndDeletedAtIsNull("teacher@classflow.test"))
                .thenReturn(java.util.Optional.of(account));

        controller.recordFailure("teacher@classflow.test");

        assertEquals(5, account.getFailedLoginAttempts());
        assertEquals(true, account.isLoginLocked(java.time.Instant.now()));
        verify(users).save(account);
        verify(jdbc).update("INSERT INTO login_attempts(user_id,attempted_email,succeeded) VALUES (?,?,FALSE)",
                account.getId(), "teacher@classflow.test");
    }

    @Test
    void failedLoginWhileLockedIsJournaledWithoutExtendingTheLock() {
        User account = new User();
        account.setId(37L);
        account.setEmail("teacher@classflow.test");
        account.setFailedLoginAttempts(5);
        java.time.Instant existingLock = java.time.Instant.now().plusSeconds(300);
        account.setLockedUntil(existingLock);
        when(users.findByEmailIgnoreCaseAndDeletedAtIsNull("teacher@classflow.test"))
                .thenReturn(java.util.Optional.of(account));

        controller.recordFailure("teacher@classflow.test");

        assertEquals(5, account.getFailedLoginAttempts());
        assertEquals(existingLock, account.getLockedUntil());
        verify(jdbc).update("INSERT INTO login_attempts(user_id,attempted_email,succeeded) VALUES (?,?,FALSE)",
                37L, "teacher@classflow.test");
        verify(users, never()).save(any(User.class));
    }

    @Test
    void failedLoginForUnknownEmailIsAlsoJournaled() {
        when(users.findByEmailIgnoreCaseAndDeletedAtIsNull("unknown@classflow.test"))
                .thenReturn(java.util.Optional.empty());

        controller.recordFailure(" unknown@classflow.test ");

        verify(jdbc).update("INSERT INTO login_attempts(user_id,attempted_email,succeeded) VALUES (?,?,FALSE)",
                null, "unknown@classflow.test");
    }
}
