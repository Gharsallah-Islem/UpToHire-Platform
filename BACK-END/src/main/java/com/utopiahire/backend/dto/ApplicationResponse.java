package com.utopiahire.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * DTO for application response with job details.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ApplicationResponse {

    private Long id;

    private String jobId;

    private String jobTitle;

    private String jobCompany;

    private String jobLocation;

    private String status;

    private String coverLetter;

    private LocalDateTime appliedAt;

    private LocalDateTime updatedAt;

    private Double matchScore;

    private Double skillMatchScore;

    private Double semanticScore;
}
