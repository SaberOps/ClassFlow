package com.classflow.backendspringboot.student.submission;

import com.classflow.backendspringboot.common.AssignmentStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.Instant;

public final class SubmissionDtos {

    private SubmissionDtos() {}

    public record SubmitRequest(
            @NotBlank @Size(max = 255) String fileName,
            @NotBlank @Size(max = 500) String fileUrl,
            @Size(max = 5000) String comment
    ) {}

    public record SubmissionDto(
            Long id,
            Instant submittedAt,
            String fileName,
            String fileUrl,
            String comment,
            AssignmentStatus status,
            BigDecimal score,
            String teacherFeedback,
            Instant gradedAt
    ) {}
}
