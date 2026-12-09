package com.example.security_platform.dto;

import com.example.security_platform.model.Incident;

import java.util.Map;

/** Payload sent to the Python AI service. */
public record AiInvestigationRequest(
        String id,
        String title,
        String description,
        String username,
        String sourceIp,
        String eventType,
        String severity,
        Integer failedAttempts,
        Integer timeWindowMinutes,
        Map<String, Object> details,
        String createdAt
) {
    public static AiInvestigationRequest from(Incident i) {
        return new AiInvestigationRequest(
                i.getId(), i.getTitle(), i.getDescription(), i.getUsername(),
                i.getSourceIp(), i.getEventType(),
                i.getSeverity() == null ? null : i.getSeverity().name(),
                i.getFailedAttempts(), i.getTimeWindowMinutes(), i.getDetails(),
                i.getCreatedAt() == null ? null : i.getCreatedAt().toString());
    }
}
