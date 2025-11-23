package com.utopiahire.backend.controller;

import com.utopiahire.backend.model.DigitalFootprint;
import com.utopiahire.backend.service.FootprintService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/footprint")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class FootprintController {

    private final FootprintService footprintService;

    /**
     * Analyze GitHub digital footprint
     * 
     * GET /api/footprint/github?username=octocat
     * or
     * GET /api/footprint/github?username=https://github.com/octocat
     */
    @GetMapping("/github")
    public ResponseEntity<DigitalFootprint> analyzeGitHub(
            @RequestParam String username) {

        log.info("📊 Received GitHub footprint request for: {}", username);

        try {
            // Extract username from URL if needed
            String cleanUsername = footprintService.extractGitHubUsername(username);

            if (cleanUsername == null || cleanUsername.isEmpty()) {
                return ResponseEntity.badRequest().build();
            }

            // Analyze footprint
            DigitalFootprint footprint = footprintService.analyzeGitHubFootprint(cleanUsername);

            if ("FAILED".equals(footprint.getStatus())) {
                return ResponseEntity.notFound().build();
            }

            return ResponseEntity.ok(footprint);

        } catch (Exception e) {
            log.error("❌ Error analyzing GitHub footprint: {}", e.getMessage());
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * Health check endpoint
     */
    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("FootprintService is running");
    }

    /**
     * Auto-fetch and analyze LinkedIn profile from URL
     * GET /api/footprint/linkedin/auto?url=https://linkedin.com/in/username
     */
    @GetMapping("/linkedin/auto")
    public ResponseEntity<DigitalFootprint> analyzeLinkedInAuto(
            @RequestParam String url) {

        log.info("📊 Received auto-fetch LinkedIn footprint request for: {}", url);

        try {
            // Auto-fetch and analyze LinkedIn profile
            DigitalFootprint footprint = footprintService.analyzeLinkedInFootprintAuto(url);

            if ("FAILED".equals(footprint.getStatus())) {
                return ResponseEntity.status(503).body(footprint); // Service Unavailable
            } else if ("PARTIAL".equals(footprint.getStatus())) {
                return ResponseEntity.status(206).body(footprint); // Partial Content
            }

            return ResponseEntity.ok(footprint);

        } catch (Exception e) {
            log.error("❌ Error auto-analyzing LinkedIn footprint: {}", e.getMessage());
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * Analyze LinkedIn digital footprint (Manual)
     * POST /api/footprint/linkedin
     * Body: { "linkedinUrl": "...", "headline": "...", "connections": 500, ... }
     */
    @PostMapping("/linkedin")
    public ResponseEntity<DigitalFootprint> analyzeLinkedIn(
            @RequestBody LinkedInFootprintRequest request) {

        log.info("📊 Received LinkedIn footprint request for: {}", request.getLinkedinUrl());

        try {
            // Analyze footprint with provided data
            DigitalFootprint footprint = footprintService.analyzeLinkedInFootprint(
                    request.getLinkedinUrl(),
                    request.getHeadline(),
                    request.getConnections(),
                    request.getCertifications(),
                    request.getEndorsements());

            if ("FAILED".equals(footprint.getStatus())) {
                return ResponseEntity.badRequest().build();
            }

            return ResponseEntity.ok(footprint);

        } catch (Exception e) {
            log.error("❌ Error analyzing LinkedIn footprint: {}", e.getMessage());
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * Analyze combined GitHub + LinkedIn footprint
     * POST /api/footprint/combined
     * Body: { "githubUsername": "...", "linkedinUrl": "...", ... }
     */
    @PostMapping("/combined")
    public ResponseEntity<DigitalFootprint> analyzeCombined(
            @RequestBody CombinedFootprintRequest request) {

        log.info("📊 Received combined footprint request: GitHub={}, LinkedIn={}",
                request.getGithubUsername(), request.getLinkedinUrl());

        try {
            // Analyze combined footprint
            DigitalFootprint footprint = footprintService.analyzeCombinedFootprint(
                    request.getGithubUsername(),
                    request.getLinkedinUrl(),
                    request.getHeadline(),
                    request.getConnections(),
                    request.getCertifications(),
                    request.getEndorsements());

            if ("FAILED".equals(footprint.getStatus())) {
                return ResponseEntity.badRequest().build();
            }

            return ResponseEntity.ok(footprint);

        } catch (Exception e) {
            log.error("❌ Error analyzing combined footprint: {}", e.getMessage());
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * Request DTO for LinkedIn footprint
     */
    @Data
    public static class LinkedInFootprintRequest {
        private String linkedinUrl;
        private String headline;
        private Integer connections;
        private List<String> certifications;
        private List<String> endorsements;
    }

    /**
     * Request DTO for combined footprint
     */
    @Data
    public static class CombinedFootprintRequest {
        private String githubUsername;
        private String linkedinUrl;
        private String headline;
        private Integer connections;
        private List<String> certifications;
        private List<String> endorsements;
    }
}
