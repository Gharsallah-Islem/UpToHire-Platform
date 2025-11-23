package com.utopiahire.backend.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Resume Improvement Analysis Result
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ResumeImprovement {

    private String originalFileName;
    private String language;
    private List<ImprovementSuggestion> suggestions;
    private List<RewrittenSection> rewrittenSections;
    private int totalSuggestions;
    private double improvementPotential; // 0-100 score
    private long timestamp;
    private String status;
    private String errorMessage;

    /**
     * Individual improvement suggestion
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ImprovementSuggestion {
        private String severity; // CRITICAL, HIGH, MEDIUM, LOW
        private String category;
        private String description;
        private String recommendation;
    }

    /**
     * Rewritten section with improvements
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RewrittenSection {
        private String sectionType; // EXPERIENCE, SUMMARY, SKILLS, etc.
        private String originalText;
        private String improvedText;
        private List<String> improvements;
    }
}
