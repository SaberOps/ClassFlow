package com.classflow.backendspringboot.academic.dto;

public record StudentCreatedResponse(
        Long id,
        String firstName,
        String lastName,
        String email,
        String temporaryPassword,
        boolean mustChangePassword) {
}
