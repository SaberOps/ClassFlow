package com.classflow.backendspringboot.academic.dto;

public record ClassCreatedResponse(
        Long id,
        String name,
        StudentCreatedResponse initialStudent) {
}
