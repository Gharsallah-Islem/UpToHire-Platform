package com.utopiahire.backend.controller;

import com.utopiahire.backend.domain.Job;
import com.utopiahire.backend.model.BiasReport;
import com.utopiahire.backend.service.BiasAuditor;
import com.utopiahire.backend.service.JobService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@RestController
@RequestMapping("/api/bias")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class BiasController {

    private final BiasAuditor biasAuditor;
    private final JobService jobService;

    /**
     * Audit a specific job for bias
     * GET /api/bias/audit/{jobId}
     */
    @GetMapping("/audit/{jobId}")
    public ResponseEntity<BiasReport> auditJob(@PathVariable String jobId) {
        log.info("📊 Received bias audit request for job: {}", jobId);

        try {
            Job job = jobService.getJobById(jobId);
            if (job == null) {
                return ResponseEntity.notFound().build();
            }

            BiasReport report = biasAuditor.auditJob(job);
            return ResponseEntity.ok(report);

        } catch (Exception e) {
            log.error("❌ Error auditing job: {}", e.getMessage());
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * Audit all jobs and return summary
     * GET /api/bias/audit-all
     */
    @GetMapping("/audit-all")
    public ResponseEntity<Map<String, Object>> auditAllJobs() {
        log.info("📊 Auditing all jobs for bias...");

        try {
            List<Job> jobs = jobService.getAllJobs();
            List<BiasReport> reports = jobs.stream()
                    .map(biasAuditor::auditJob)
                    .collect(Collectors.toList());

            // Calculate summary statistics
            long compliantJobs = reports.stream().filter(BiasReport::isCompliant).count();
            long criticalIssues = reports.stream()
                    .filter(r -> "CRITICAL".equals(r.getRiskLevel()))
                    .count();

            double avgScore = reports.stream()
                    .mapToDouble(BiasReport::getOverallBiasScore)
                    .average()
                    .orElse(0.0);

            Map<String, Object> summary = new HashMap<>();
            summary.put("totalJobs", jobs.size());
            summary.put("compliantJobs", compliantJobs);
            summary.put("nonCompliantJobs", jobs.size() - compliantJobs);
            summary.put("criticalRiskJobs", criticalIssues);
            summary.put("averageBiasScore", avgScore);
            summary.put("reports", reports);

            return ResponseEntity.ok(summary);

        } catch (Exception e) {
            log.error("❌ Error auditing all jobs: {}", e.getMessage());
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * Test bias detection with custom text
     * POST /api/bias/test
     */
    @PostMapping("/test")
    public ResponseEntity<BiasReport> testBiasDetection(@RequestBody TestRequest request) {
        log.info("📊 Testing bias detection on custom text");

        try {
            Job testJob = new Job();
            testJob.setId("test-" + System.currentTimeMillis());
            testJob.setTitle(request.getTitle() != null ? request.getTitle() : "Test Job");
            testJob.setDescription(request.getDescription());

            BiasReport report = biasAuditor.auditJob(testJob);
            return ResponseEntity.ok(report);

        } catch (Exception e) {
            log.error("❌ Error testing bias detection: {}", e.getMessage());
            return ResponseEntity.internalServerError().build();
        }
    }

    @lombok.Data
    public static class TestRequest {
        private String title;
        private String description;
    }
}
