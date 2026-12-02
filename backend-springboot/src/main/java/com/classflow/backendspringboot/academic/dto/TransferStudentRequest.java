package com.classflow.backendspringboot.academic.dto;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotNull;

public record TransferStudentRequest(
        @NotNull Long targetClassId,
        @NotNull @AssertTrue(message = "Student class transfer must be confirmed") Boolean confirmed) {
}
