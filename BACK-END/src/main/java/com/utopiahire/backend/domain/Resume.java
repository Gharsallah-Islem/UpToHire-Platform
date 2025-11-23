package com.utopiahire.backend.domain;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Domain object representing a parsed and analyzed resume.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Resume {

    // Raw content
    private String originalText;
    private String fileName;
    private long fileSizeBytes;

    // Contact Information
    private ContactInfo contactInfo;

    // Resume Sections
    @Builder.Default
    private List<Education> education = new ArrayList<>();

    @Builder.Default
    private List<Experience> experience = new ArrayList<>();

    @Builder.Default
    private List<String> skills = new ArrayList<>();

    @Builder.Default
    private List<String> sections = new ArrayList<>();

    private String optimizedText;

    @Builder.Default
    private Map<String, Double> atsScores = new HashMap<>();

    private String language;

    @Builder.Default
    private List<String> keywords = new ArrayList<>();

    private Double overallScore;

    // Nested classes for structured data
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ContactInfo {
        private String name;
        private String email;
        private String phone;
        private String location;
        private String linkedIn;
        private String github;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Education {
        private String institution;
        private String degree;
        private String fieldOfStudy;
        private LocalDate startDate;
        private LocalDate endDate;
        private String location;
        @Builder.Default
        private List<String> achievements = new ArrayList<>();
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Experience {
        private String company;
        private String position;
        private String location;
        private LocalDate startDate;
        private LocalDate endDate;
        private boolean current;
        @Builder.Default
        private List<String> responsibilities = new ArrayList<>();
        @Builder.Default
        private List<String> achievements = new ArrayList<>();
    }
}
