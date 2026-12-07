package com.classflow.backendspringboot.user.admin;

import com.classflow.backendspringboot.user.Role;
import com.classflow.backendspringboot.user.User;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
class AdminUserPersistenceTest {

    @Autowired
    private AdminUserService service;

    @Autowired
    private AdminUserRepository repository;

    @Test
    void deleteKeepsAccountRecordAndDisablesLogin() {
        String email = "retained-" + UUID.randomUUID() + "@fst.utm.tn";
        User user = new User();
        user.setFirstName("Retained");
        user.setLastName("History");
        user.setEmail(email);
        user.setPasswordHash("existing-password-hash");
        user.setRole(Role.TEACHER);
        user.setEnabled(true);
        User persisted = repository.saveAndFlush(user);

        service.delete(persisted.getId(), "admin@fst.utm.tn");

        User retained = repository.findById(persisted.getId()).orElseThrow();
        assertFalse(retained.isEnabled());
        assertNotNull(retained.getDeletedAt());
        assertEquals(email, retained.getEmail());
        assertEquals("existing-password-hash", retained.getPasswordHash());
        assertTrue(repository.findByIdAndDeletedAtIsNull(persisted.getId()).isEmpty());
    }
}
