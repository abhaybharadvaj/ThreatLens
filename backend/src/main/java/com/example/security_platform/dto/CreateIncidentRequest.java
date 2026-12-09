package com.example.security_platform.dto;

import com.example.security_platform.model.Severity;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.Map;

public record CreateIncidentRequest(
        @NotBlank String title,
        String description,
        String username,
        String sourceIp,
        @NotBlank String eventType,
        @NotNull Severity severity,
        @Min(0) Integer failedAttempts,
        @Min(1) Integer timeWindowMinutes,
        Map<String, Object> details
) {
}
