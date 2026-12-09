package com.example.security_platform.dto;

import java.util.List;

/** Response returned by the Python AI service. */
public record AiInvestigationResponse(
        String summary,
        int riskScore,
        List<String> indicators,
        List<String> recommendedActions,
        String source
) {
}
