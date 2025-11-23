package com.utopiahire.backend.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DigitalFootprint {

    // GitHub Data
    private String githubUsername;
    private Integer totalRepositories;
    private Integer totalStars;
    private Integer totalForks;
    private Integer totalContributions;
    private List<Repository> repositories;
    private Map<String, Integer> languageStats; // Language -> Lines of Code
    private Map<String, Integer> primaryLanguages; // Frontend compatibility (same as languageStats)
    private List<String> topSkills; // Extracted from repos

    // LinkedIn Data
    private String linkedinUrl;
    private String headline;
    private Integer connections;
    private List<String> certifications;
    private List<String> endorsements;

    // Calculated Scores
    private double activityScore; // 0-100: Based on contributions, commits
    private double diversityScore; // 0-100: Based on language/tech diversity
    private double impactScore; // 0-100: Based on stars, forks, popularity
    private double overallFootprintScore; // 0-100: Weighted average
    private double overallScore; // Frontend compatibility (same as overallFootprintScore)

    // Metadata
    private long lastUpdated;
    private String status; // "SUCCESS", "PARTIAL", "FAILED"
    private String errorMessage;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Repository {
        private String name;
        private String description;
        private String language;
        private Integer stars;
        private Integer forks;
        private String url;
        private boolean isForked;
        private long lastUpdated;
    }
}
