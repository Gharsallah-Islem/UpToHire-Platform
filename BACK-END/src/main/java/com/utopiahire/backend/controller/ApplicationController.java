package com.utopiahire.backend.controller;

import com.utopiahire.backend.domain.Job;
import com.utopiahire.backend.dto.ApplyJobRequest;
import com.utopiahire.backend.dto.ApplicationResponse;
import com.utopiahire.backend.model.Application;
import com.utopiahire.backend.model.Application.ApplicationStatus;
import com.utopiahire.backend.model.User;
import com.utopiahire.backend.repository.ApplicationRepository;
import com.utopiahire.backend.repository.UserRepository;
import com.utopiahire.backend.service.JobService;
import com.utopiahire.backend.service.EmailMonitoringService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Controller for job application management.
 */
@Slf4j
@RestController
@RequestMapping("/api/applications")
@RequiredArgsConstructor
public class ApplicationController {

    private final ApplicationRepository applicationRepository;
    private final UserRepository userRepository;
    private final JobService jobService;
    private final EmailMonitoringService emailMonitoringService;

    /**
     * Apply to a job.
     * POST /api/applications/apply
     */
    @PostMapping("/apply")
    public ResponseEntity<ApplicationResponse> applyToJob(@Valid @RequestBody ApplyJobRequest request) {
        User user = getCurrentUser();

        // Check if job exists
        Job job = jobService.getJobById(request.getJobId());
        if (job == null) {
            log.warn("Job not found: {}", request.getJobId());
            return ResponseEntity.notFound().build();
        }

        // Check if already applied
        if (applicationRepository.existsByUserIdAndJobId(user.getId(), request.getJobId())) {
            log.warn("User {} already applied to job {}", user.getUsername(), request.getJobId());
            return ResponseEntity.badRequest().build();
        }

        // Create application
        Application application = Application.builder()
                .user(user)
                .jobId(request.getJobId())
                .coverLetter(request.getCoverLetter())
                .status(ApplicationStatus.PENDING)
                .build();

        Application savedApplication = applicationRepository.save(application);
        log.info("User {} applied to job {}", user.getUsername(), request.getJobId());

        ApplicationResponse response = buildApplicationResponse(savedApplication, job);
        return ResponseEntity.ok(response);
    }

    /**
     * Get current user's applications.
     * GET /api/applications/my-applications
     */
    @GetMapping("/my-applications")
    public ResponseEntity<List<ApplicationResponse>> getMyApplications() {
        User user = getCurrentUser();

        List<Application> applications = applicationRepository.findByUserId(user.getId());

        List<ApplicationResponse> responses = applications.stream()
                .map(app -> {
                    Job job = jobService.getJobById(app.getJobId());
                    return buildApplicationResponse(app, job);
                })
                .collect(Collectors.toList());

        log.info("Retrieved {} applications for user {}", responses.size(), user.getUsername());
        return ResponseEntity.ok(responses);
    }

    /**
     * Get application by ID.
     * GET /api/applications/{applicationId}
     */
    @GetMapping("/{applicationId}")
    public ResponseEntity<ApplicationResponse> getApplication(@PathVariable Long applicationId) {
        User user = getCurrentUser();

        Application application = applicationRepository.findById(applicationId)
                .orElse(null);

        if (application == null) {
            log.warn("Application not found: {}", applicationId);
            return ResponseEntity.notFound().build();
        }

        // Ensure user owns this application
        if (!application.getUser().getId().equals(user.getId())) {
            log.warn("User {} attempted to access application {} owned by another user",
                    user.getUsername(), applicationId);
            return ResponseEntity.status(403).build();
        }

        Job job = jobService.getJobById(application.getJobId());
        ApplicationResponse response = buildApplicationResponse(application, job);

        return ResponseEntity.ok(response);
    }

    /**
     * Withdraw application.
     * PUT /api/applications/{applicationId}/withdraw
     */
    @PutMapping("/{applicationId}/withdraw")
    public ResponseEntity<ApplicationResponse> withdrawApplication(@PathVariable Long applicationId) {
        User user = getCurrentUser();

        Application application = applicationRepository.findById(applicationId)
                .orElse(null);

        if (application == null) {
            log.warn("Application not found: {}", applicationId);
            return ResponseEntity.notFound().build();
        }

        // Ensure user owns this application
        if (!application.getUser().getId().equals(user.getId())) {
            log.warn("User {} attempted to withdraw application {} owned by another user",
                    user.getUsername(), applicationId);
            return ResponseEntity.status(403).build();
        }

        // Update status to withdrawn
        application.setStatus(ApplicationStatus.WITHDRAWN);
        Application savedApplication = applicationRepository.save(application);

        log.info("User {} withdrew application {}", user.getUsername(), applicationId);

        Job job = jobService.getJobById(application.getJobId());
        ApplicationResponse response = buildApplicationResponse(savedApplication, job);

        return ResponseEntity.ok(response);
    }

    /**
     * Check if user has applied to a job.
     * GET /api/applications/job/{jobId}/status
     */
    @GetMapping("/job/{jobId}/status")
    public ResponseEntity<Map<String, Object>> checkApplicationStatus(@PathVariable String jobId) {
        User user = getCurrentUser();

        boolean hasApplied = applicationRepository.existsByUserIdAndJobId(user.getId(), jobId);

        Map<String, Object> status = new HashMap<>();
        status.put("hasApplied", hasApplied);

        if (hasApplied) {
            Application application = applicationRepository.findByUserIdAndJobId(user.getId(), jobId)
                    .orElse(null);
            if (application != null) {
                status.put("status", application.getStatus().name());
                status.put("appliedAt", application.getAppliedAt());
                status.put("applicationId", application.getId());
            }
        }

        return ResponseEntity.ok(status);
    }

    /**
     * Build ApplicationResponse DTO from Application entity and Job.
     */
    private ApplicationResponse buildApplicationResponse(Application application, Job job) {
        return ApplicationResponse.builder()
                .id(application.getId())
                .jobId(application.getJobId())
                .jobTitle(job != null ? job.getTitle() : "Unknown")
                .jobCompany(job != null ? job.getCompany() : "Unknown")
                .jobLocation(job != null ? job.getLocation() : "Unknown")
                .status(application.getStatus().name())
                .coverLetter(application.getCoverLetter())
                .appliedAt(application.getAppliedAt())
                .updatedAt(application.getUpdatedAt())
                .matchScore(application.getMatchScore())
                .skillMatchScore(application.getSkillMatchScore())
                .semanticScore(application.getSemanticScore())
                .build();
    }

    /**
     * Get the currently authenticated user from SecurityContext.
     */
    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String username = authentication.getName();

        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));
    }

    /**
     * Check email inbox for application responses (manual trigger).
     * POST /api/applications/check-inbox
     */
    @PostMapping("/check-inbox")
    public ResponseEntity<Map<String, Object>> checkInbox() {
        User user = getCurrentUser();
        log.info("📧 Manual inbox check triggered for user: {}", user.getUsername());
        Map<String, Object> result = emailMonitoringService.checkInboxNow(user);
        return ResponseEntity.ok(result);
    }

    /**
     * Get application statistics for current user.
     * GET /api/applications/stats
     */
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getApplicationStats() {
        User user = getCurrentUser();

        long total = applicationRepository.countByUserId(user.getId());
        long pending = applicationRepository.countByUserIdAndStatus(user.getId(), ApplicationStatus.PENDING);
        long reviewed = applicationRepository.countByUserIdAndStatus(user.getId(), ApplicationStatus.REVIEWED);
        long interview = applicationRepository.countByUserIdAndStatus(user.getId(), ApplicationStatus.INTERVIEW);
        long rejected = applicationRepository.countByUserIdAndStatus(user.getId(), ApplicationStatus.REJECTED);
        long withdrawn = applicationRepository.countByUserIdAndStatus(user.getId(), ApplicationStatus.WITHDRAWN);

        Map<String, Object> stats = new HashMap<>();
        stats.put("total", total);
        stats.put("pending", pending);
        stats.put("reviewed", reviewed);
        stats.put("interview", interview);
        stats.put("rejected", rejected);
        stats.put("withdrawn", withdrawn);

        // Calculate success rate
        double successRate = total > 0 ? ((double) interview / total) * 100 : 0;
        stats.put("successRate", Math.round(successRate * 10) / 10.0);

        return ResponseEntity.ok(stats);
    }

    /**
     * Configure email monitoring settings for current user.
     * POST /api/applications/email-config
     */
    @PostMapping("/email-config")
    public ResponseEntity<Map<String, Object>> configureEmailMonitoring(@RequestBody Map<String, Object> config) {
        User user = getCurrentUser();

        try {
            // Update email monitoring settings
            user.setEmailMonitoringEnabled((Boolean) config.getOrDefault("enabled", false));
            user.setMonitoringEmail((String) config.get("email"));
            user.setMonitoringEmailPassword((String) config.get("password")); // App Password
            user.setMonitoringEmailHost((String) config.getOrDefault("host", "imap.gmail.com"));
            user.setMonitoringEmailPort((Integer) config.getOrDefault("port", 993));

            userRepository.save(user);

            Map<String, Object> response = new HashMap<>();
            response.put("status", "success");
            response.put("message", "Email monitoring configured successfully");
            response.put("enabled", user.isEmailMonitoringEnabled());
            response.put("email", user.getMonitoringEmail());
            response.put("host", user.getMonitoringEmailHost());

            log.info("✅ Email monitoring configured for user: {}", user.getUsername());

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            log.error("❌ Error configuring email monitoring: {}", e.getMessage(), e);
            Map<String, Object> error = new HashMap<>();
            error.put("status", "error");
            error.put("message", "Failed to configure email monitoring: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    /**
     * Get email monitoring configuration for current user.
     * GET /api/applications/email-config
     */
    @GetMapping("/email-config")
    public ResponseEntity<Map<String, Object>> getEmailMonitoringConfig() {
        User user = getCurrentUser();

        Map<String, Object> config = new HashMap<>();
        config.put("enabled", user.isEmailMonitoringEnabled());
        config.put("email", user.getMonitoringEmail());
        config.put("host", user.getMonitoringEmailHost());
        config.put("port", user.getMonitoringEmailPort());
        config.put("configured", user.getMonitoringEmail() != null && !user.getMonitoringEmail().isEmpty());

        return ResponseEntity.ok(config);
    }
}
