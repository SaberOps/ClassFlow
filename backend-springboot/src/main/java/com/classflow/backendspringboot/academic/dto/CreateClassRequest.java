package com.classflow.backendspringboot.academic.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateClassRequest(
        @NotBlank @Size(max = 120) String name,
        @NotNull @Valid CreateStudentRequest initialStudent) {
}
