package com.utopiahire.backend.controller;

import com.utopiahire.backend.domain.Job;
import com.utopiahire.backend.service.JobScraperService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * REST controller for job scraping operations
 */
@RestController
@RequestMapping("/api/jobs/scrape")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = "*")
public class JobScraperController {

    private final JobScraperService jobScraperService;

    /**
     * Search for jobs from web scraping
     * GET /api/jobs/scrape?title=Software
     * Engineer&location=Remote&skills=Java,Python&level=Mid&limit=20
     */
    @GetMapping
    public ResponseEntity<List<Job>> searchJobs(
            @RequestParam(required = false) String title,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) List<String> skills,
            @RequestParam(required = false) String level,
            @RequestParam(defaultValue = "20") int limit) {

        log.info("🔍 Job search request: title='{}', location='{}', skills={}, level='{}', limit={}",
                title, location, skills, level, limit);

        try {
            List<Job> jobs = jobScraperService.searchJobs(
                    skills != null ? skills : List.of(),
                    title != null ? title : "Software Developer",
                    location,
                    level,
                    limit);

            log.info("✅ Found {} jobs", jobs.size());
            return ResponseEntity.ok(jobs);

        } catch (Exception e) {
            log.error("❌ Error searching jobs: {}", e.getMessage());
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * Clear job cache
     * POST /api/jobs/cache/clear
     */
    @PostMapping("/cache/clear")
    public ResponseEntity<Map<String, String>> clearCache() {
        log.info("🗑️ Clearing job cache...");

        try {
            jobScraperService.clearCache();
            return ResponseEntity.ok(Map.of(
                    "status", "success",
                    "message", "Job cache cleared successfully"));
        } catch (Exception e) {
            log.error("❌ Error clearing cache: {}", e.getMessage());
            return ResponseEntity.internalServerError()
                    .body(Map.of("status", "error", "message", e.getMessage()));
        }
    }

    /**
     * Get cache status
     * GET /api/jobs/cache/status
     */
    @GetMapping("/cache/status")
    public ResponseEntity<Map<String, Object>> getCacheStatus() {
        log.info("📊 Getting cache status...");

        try {
            Map<String, Object> status = jobScraperService.getCacheStatus();
            return ResponseEntity.ok(status);
        } catch (Exception e) {
            log.error("❌ Error getting cache status: {}", e.getMessage());
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * Test JSearch API directly
     * GET /api/jobs/scrape/test
     */
    @GetMapping("/test")
    public ResponseEntity<Map<String, Object>> testApi() {
        log.info("🧪 Testing JSearch API connection...");

        try {
            // Test with a simple query
            List<Job> jobs = jobScraperService.searchJobs(
                    List.of("Java", "Python"),
                    "Software Engineer",
                    "Remote",
                    "Mid",
                    5);

            Map<String, Object> result = Map.of(
                    "status", jobs.isEmpty() ? "warning" : "success",
                    "message", jobs.isEmpty() 
                        ? "API call succeeded but returned 0 jobs - check API key or quota" 
                        : "API is working correctly",
                    "jobsFound", jobs.size(),
                    "sampleJob", jobs.isEmpty() ? "N/A" : jobs.get(0).getTitle());

            return ResponseEntity.ok(result);

        } catch (Exception e) {
            log.error("❌ API test failed: {}", e.getMessage(), e);
            return ResponseEntity.ok(Map.of(
                    "status", "error",
                    "message", e.getMessage(),
                    "suggestion", "Check your RapidAPI key in application.properties"));
        }
    }

    /**
     * Health check
     * GET /api/jobs/health
     */
    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        return ResponseEntity.ok(Map.of(
                "status", "healthy",
                "service", "JobScraperService"));
    }
}
