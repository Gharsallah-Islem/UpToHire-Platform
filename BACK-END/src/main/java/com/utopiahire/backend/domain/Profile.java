package com.utopiahire.backend.domain;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

/**
 * Domain object representing a combined user profile from resume and footprint
 * scanning.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Profile {

    @Builder.Default
    private List<String> skills = new ArrayList<>();

    private float[] embeddingVector;

    private String region;

    @Builder.Default
    private List<String> recommendations = new ArrayList<>();

    private String githubUrl;

    private String linkedinUrl;

    @Builder.Default
    private List<String> projects = new ArrayList<>();

    private Integer yearsExperience;

    private String educationLevel;
}
