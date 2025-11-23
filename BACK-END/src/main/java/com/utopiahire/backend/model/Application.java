package com.utopiahire.backend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * JPA entity for job applications.
 * Tracks user applications to jobs with status and match scores.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "applications", indexes = {
        @Index(name = "idx_user_id", columnList = "user_id"),
        @Index(name = "idx_job_id", columnList = "job_id"),
        @Index(name = "idx_user_job", columnList = "user_id, job_id", unique = true)
})
public class Application {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "job_id", nullable = false, length = 100)
    private String jobId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private ApplicationStatus status = ApplicationStatus.PENDING;

    @Lob
    @Column(name = "cover_letter", columnDefinition = "TEXT")
    private String coverLetter;

    @Column(name = "applied_at", nullable = false, updatable = false)
    private LocalDateTime appliedAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Column(name = "match_score")
    private Double matchScore;

    @Column(name = "skill_match_score")
    private Double skillMatchScore;

    @Column(name = "semantic_score")
    private Double semanticScore;

    /**
     * Set timestamps before persisting.
     */
    @PrePersist
    protected void onCreate() {
        appliedAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    /**
     * Update timestamp before updating.
     */
    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    /**
     * Application status enum.
     */
    public enum ApplicationStatus {
        PENDING, // Just applied, waiting for review
        REVIEWED, // Reviewed by recruiter
        INTERVIEW, // Scheduled for interview
        REJECTED, // Application rejected
        WITHDRAWN // Withdrawn by applicant
    }
}
