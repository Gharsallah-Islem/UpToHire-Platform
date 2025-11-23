package com.utopiahire.backend.controller;

import com.utopiahire.backend.model.ComprehensiveAnalysisResult;
import com.utopiahire.backend.service.OrchestrationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

/**
 * Controller for comprehensive AI hiring pipeline orchestration.
 * Endpoint for full end-to-end candidate analysis.
 */
@Slf4j
@RestController
@RequestMapping("/api/orchestrate")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class OrchestrationController {

    private final OrchestrationService orchestrationService;

    /**
     * Execute comprehensive candidate analysis.
     * 
     * POST /api/orchestrate/analyze
     * 
     * Form Data:
     * - resume: PDF file (required)
     * - githubUsername: GitHub username (optional)
     * - language: en/ar/fr (optional, default: en)
     * - topN: Number of top matches (optional, default: 5)
     * 
     * Returns comprehensive analysis including:
     * - Parsed resume with skills
     * - GitHub digital footprint (if provided)
     * - Top job matches with boosted scores
     * - Bias audit reports for jobs
     * - Career insights and recommendations
     * - Overall candidate score and market readiness
     */
    @PostMapping("/analyze")
    public ResponseEntity<ComprehensiveAnalysisResult> comprehensiveAnalysis(
            @RequestParam("resume") MultipartFile resumeFile,
            @RequestParam(value = "githubUsername", required = false) String githubUsername,
            @RequestParam(value = "language", defaultValue = "en") String language,
            @RequestParam(value = "topN", defaultValue = "5") int topN) {

        log.info("🎯 Received comprehensive analysis request");
        log.info("   Resume: {}, GitHub: {}, Language: {}, TopN: {}",
                resumeFile.getOriginalFilename(),
                githubUsername != null ? githubUsername : "N/A",
                language,
                topN);

        try {
            // Validate inputs
            if (resumeFile.isEmpty()) {
                return ResponseEntity.badRequest().build();
            }

            // Execute pipeline
            ComprehensiveAnalysisResult result = orchestrationService.executeComprehensiveAnalysis(
                    resumeFile, githubUsername, language, topN);

            if ("SUCCESS".equals(result.getStatus())) {
                log.info("✅ Analysis successful - Candidate Score: {}/100, Readiness: {}",
                        String.format("%.1f", result.getCandidateScore()),
                        result.getMarketReadiness());
                return ResponseEntity.ok(result);
            } else {
                log.error("❌ Analysis failed: {}", result.getErrorMessage());
                return ResponseEntity.internalServerError().body(result);
            }

        } catch (Exception e) {
            log.error("❌ Orchestration error: {}", e.getMessage(), e);

            ComprehensiveAnalysisResult errorResult = ComprehensiveAnalysisResult.builder()
                    .status("FAILED")
                    .errorMessage(e.getMessage())
                    .timestamp(System.currentTimeMillis())
                    .build();

            return ResponseEntity.internalServerError().body(errorResult);
        }
    }

    /**
     * Quick analysis without GitHub footprint.
     * 
     * POST /api/orchestrate/quick-analyze
     */
    @PostMapping("/quick-analyze")
    public ResponseEntity<ComprehensiveAnalysisResult> quickAnalysis(
            @RequestParam("resume") MultipartFile resumeFile,
            @RequestParam(value = "language", defaultValue = "en") String language) {

        return comprehensiveAnalysis(resumeFile, null, language, 5);
    }

    /**
     * Generate PDF career insights report.
     * 
     * POST /api/orchestrate/report
     * 
     * Form Data:
     * - file: PDF resume file (required)
     * - githubUsername: GitHub username (optional)
     * 
     * Returns PDF blob for download
     */
    @PostMapping("/report")
    public ResponseEntity<byte[]> generateCareerReport(
            @RequestParam("file") MultipartFile resumeFile,
            @RequestParam(value = "githubUsername", required = false) String githubUsername) {

        log.info("🎯 Received PDF report generation request");
        log.info("   Resume: {}, GitHub: {}",
                resumeFile.getOriginalFilename(),
                githubUsername != null ? githubUsername : "N/A");

        try {
            // Validate inputs
            if (resumeFile.isEmpty()) {
                return ResponseEntity.badRequest().build();
            }

            // Generate PDF report
            byte[] pdfBytes = orchestrationService.generatePdfReport(resumeFile, githubUsername);

            // Set response headers for PDF download
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDispositionFormData("attachment", "career-insights.pdf");
            headers.setContentLength(pdfBytes.length);

            log.info("✅ PDF report generated successfully - Size: {} bytes", pdfBytes.length);
            return ResponseEntity.ok()
                    .headers(headers)
                    .body(pdfBytes);

        } catch (Exception e) {
            log.error("❌ PDF report generation error: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * Health check endpoint.
     */
    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("OrchestrationService is running - Full AI pipeline ready");
    }
}
