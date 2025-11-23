package com.utopiahire.backend.repository;

import com.utopiahire.backend.model.Application;
import com.utopiahire.backend.model.Application.ApplicationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Repository for application management.
 * Provides queries for tracking user job applications.
 */
@Repository
public interface ApplicationRepository extends JpaRepository<Application, Long> {

    /**
     * Find all applications by user ID.
     */
    List<Application> findByUserId(Long userId);

    /**
     * Find application by user ID and job ID.
     */
    Optional<Application> findByUserIdAndJobId(Long userId, String jobId);

    /**
     * Find all applications for a specific job.
     */
    List<Application> findByJobId(String jobId);

    /**
     * Find applications by user ID and status.
     */
    List<Application> findByUserIdAndStatus(Long userId, ApplicationStatus status);

    /**
     * Count applications by user ID.
     */
    long countByUserId(Long userId);

    /**
     * Count applications by user ID and status.
     */
    long countByUserIdAndStatus(Long userId, ApplicationStatus status);

    /**
     * Check if user has applied to a job.
     */
    boolean existsByUserIdAndJobId(Long userId, String jobId);

    /**
     * Delete all applications by user ID (for account deletion).
     */
    void deleteByUserId(Long userId);
}
