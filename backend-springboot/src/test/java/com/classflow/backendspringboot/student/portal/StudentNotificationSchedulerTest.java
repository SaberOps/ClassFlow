package com.classflow.backendspringboot.student.portal;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.jdbc.core.JdbcTemplate;

import static org.mockito.ArgumentMatchers.contains;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
class StudentNotificationSchedulerTest {
    @Mock JdbcTemplate jdbc;

    @Test
    void publishesRequiredStudentEventsWithConfiguredDeadlineHorizonAndDeduplicationKeys() {
        StudentNotificationScheduler scheduler = new StudentNotificationScheduler(jdbc, 36);

        scheduler.publishStudentNotifications();

        verify(jdbc).update(contains("assignment-due:"), eq(36));
        verify(jdbc).update(contains("announcement:"));
        verify(jdbc).update(contains("resource:"));
        verify(jdbc).update(contains("session-change:"));
        verify(jdbc).update(contains("ON DUPLICATE KEY UPDATE"), eq(36));
    }
}
