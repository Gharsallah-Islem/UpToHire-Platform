package com.utopiahire.backend.domain;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

/**
 * Domain object representing a job listing with matching information.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Job {

    private String id;

    private String jobId; // External job ID from scraping service

    private String title;

    private String description;

    private String location;

    private String company;

    private float[] embeddingVector;

    @Builder.Default
    private Double matchScore = 0.0;

    private String experienceLevel;

    private String employmentType;

    private String type; // Alias for employmentType (Full-time, Part-time, etc.)

    private String source; // Job source (LinkedIn, Indeed, Glassdoor, etc.)

    private String url;

    private String applicationUrl; // Direct application link from scraper

    private String salaryRange;

    private String salary; // Alias for salaryRange

    private String postedDate; // When the job was posted

    @Builder.Default
    private List<String> requiredSkills = new ArrayList<>();

    /**
     * Calculate similarity percentage (0-100).
     */
    public Double getMatchPercentage() {
        return matchScore != null ? matchScore * 100 : 0.0;
    }
}
