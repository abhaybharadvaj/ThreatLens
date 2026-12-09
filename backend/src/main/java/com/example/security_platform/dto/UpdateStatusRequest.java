package com.example.security_platform.dto;

import com.example.security_platform.model.IncidentStatus;
import jakarta.validation.constraints.NotNull;

public record UpdateStatusRequest(@NotNull IncidentStatus status) {
}
