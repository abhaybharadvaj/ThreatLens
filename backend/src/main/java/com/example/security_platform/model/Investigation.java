package com.example.security_platform.model;

import java.time.LocalDateTime;
import java.util.List;

/** AI investigation result, embedded inside an Incident document. */
public record Investigation(
        String summary,
        int riskScore,
        List<String> indicators,
        List<String> recommendedActions,
        String source,               // "rules" or "llm"
        LocalDateTime investigatedAt
) {
}
