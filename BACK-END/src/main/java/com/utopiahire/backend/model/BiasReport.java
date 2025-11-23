package com.utopiahire.backend.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BiasReport {

    private String jobId;
    private String jobTitle;
    private double overallBiasScore; // 0-100 (0 = no bias, 100 = severe bias)
    private Double overallScore; // Frontend compatibility (inverse of overallBiasScore: 100 - bias = quality)
    private String riskLevel; // "LOW", "MEDIUM", "HIGH", "CRITICAL"
    private List<BiasIssue> issues;
    private Integer totalIssues; // Frontend compatibility - total count of issues
    private Map<String, Integer> issuesBySeverity; // Frontend compatibility - count by severity
    private List<String> recommendations;
    private boolean isCompliant; // True if passes bias audit

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class BiasIssue {
        private String category; // "GENDER", "AGE", "RACE", "DISABILITY", etc.
        private String severity; // "LOW", "MEDIUM", "HIGH", "CRITICAL"
        private String detectedText; // The problematic phrase
        private String text; // Frontend compatibility (alias for detectedText)
        private String context; // Surrounding text
        private String explanation; // Why this is problematic
        private String reason; // Frontend compatibility (alias for explanation)
        private String suggestion; // Neutral alternative
        private int position; // Character position in text
    }
}
