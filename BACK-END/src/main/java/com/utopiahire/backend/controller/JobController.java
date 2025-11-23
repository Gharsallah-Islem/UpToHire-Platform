package com.utopiahire.backend.controller;

import com.utopiahire.backend.domain.Job;
import com.utopiahire.backend.service.JobService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * REST Controller for Job operations.
 */
@Slf4j
@RestController
@RequestMapping("/api/jobs")
@RequiredArgsConstructor
public class JobController {

    private final JobService jobService;

    /**
     * Get all jobs.
     * GET /api/jobs
     */
    @GetMapping
    public ResponseEntity<List<Job>> getAllJobs() {
        log.info("Fetching all jobs");
        List<Job> jobs = jobService.getAllJobs();
        log.info("Returning {} jobs", jobs.size());
        return ResponseEntity.ok(jobs);
    }

    /**
     * Get job by ID.
     * GET /api/jobs/{jobId}
     */
    @GetMapping("/{jobId}")
    public ResponseEntity<Job> getJobById(@PathVariable String jobId) {
        log.info("Fetching job with ID: {}", jobId);
        Job job = jobService.getJobById(jobId);

        if (job == null) {
            log.warn("Job not found: {}", jobId);
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(job);
    }

    /**
     * Search jobs by criteria.
     * GET
     * /api/jobs/search?location=Remote&experienceLevel=Senior&skills=Java,Spring
     */
    @GetMapping("/search")
    public ResponseEntity<List<Job>> searchJobs(
            @RequestParam(required = false) String location,
            @RequestParam(required = false) String experienceLevel,
            @RequestParam(required = false) List<String> skills) {
        log.info("Searching jobs - location: {}, experience: {}, skills: {}",
                location, experienceLevel, skills);

        List<Job> jobs = jobService.getJobs(location, experienceLevel, skills);
        log.info("Found {} matching jobs", jobs.size());

        return ResponseEntity.ok(jobs);
    }

    /**
     * Health check endpoint.
     * GET /api/jobs/health
     */
    @GetMapping("/health")
    public ResponseEntity<String> health() {
        int jobCount = jobService.getAllJobs().size();
        return ResponseEntity.ok("Job service is healthy - " + jobCount + " jobs available");
    }

    /**
     * Create new job (ADMIN only).
     * POST /api/jobs
     */
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Job> createJob(@Valid @RequestBody Job job) {
        log.info("Creating new job: {}", job.getTitle());
        Job createdJob = jobService.addJob(job);
        log.info("Job created with ID: {}", createdJob.getId());
        return ResponseEntity.ok(createdJob);
    }

    /**
     * Update existing job (ADMIN only).
     * PUT /api/jobs/{jobId}
     */
    @PutMapping("/{jobId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Job> updateJob(@PathVariable String jobId, @Valid @RequestBody Job job) {
        log.info("Updating job with ID: {}", jobId);

        // Ensure the job exists
        Job existingJob = jobService.getJobById(jobId);
        if (existingJob == null) {
            log.warn("Job not found for update: {}", jobId);
            return ResponseEntity.notFound().build();
        }

        // Set the ID to ensure update
        job.setId(jobId);
        Job updatedJob = jobService.updateJob(job);

        log.info("Job updated: {}", jobId);
        return ResponseEntity.ok(updatedJob);
    }

    /**
     * Delete job (ADMIN only).
     * DELETE /api/jobs/{jobId}
     */
    @DeleteMapping("/{jobId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteJob(@PathVariable String jobId) {
        log.info("Deleting job with ID: {}", jobId);

        Job existingJob = jobService.getJobById(jobId);
        if (existingJob == null) {
            log.warn("Job not found for deletion: {}", jobId);
            return ResponseEntity.notFound().build();
        }

        jobService.deleteJob(jobId);
        log.info("Job deleted: {}", jobId);
        return ResponseEntity.noContent().build();
    }
}
