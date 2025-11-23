package com.utopiahire.backend.controller;

import com.utopiahire.backend.domain.Job;
import com.utopiahire.backend.domain.Resume;
import com.utopiahire.backend.dto.ProcessResponse;
import com.utopiahire.backend.exception.AiProcessingException;
import com.utopiahire.backend.service.JobMatcherService;
import com.utopiahire.backend.service.JobService;
import com.utopiahire.backend.service.PdfReportService;
import com.utopiahire.backend.service.ResumeService;
import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Objects;

/**
 * Controller for processing resume uploads and generating career reports.
 */
@Slf4j
@RestController
@RequestMapping("/api/process")
@RequiredArgsConstructor
public class ProcessController {

        private final ResumeService resumeService;
        private final JobMatcherService jobMatcherService;
        private final JobService jobService;
        private final PdfReportService pdfReportService;

        /**
         * Process resume and generate career insights report.
         */
        @PostMapping
        public ResponseEntity<ProcessResponse> processResume(
                        @RequestParam("resume") @NotNull MultipartFile resume,
                        @RequestParam(value = "githubUrl", required = false) String githubUrl,
                        @RequestParam(value = "linkedinUrl", required = false) String linkedinUrl,
                        @RequestParam(value = "language", defaultValue = "en") String language,
                        @RequestParam(value = "region", required = false) String region,
                        @RequestParam(value = "topMatches", defaultValue = "5") int topMatches) {

                log.info("Processing resume: {} ({} bytes)",
                                resume.getOriginalFilename(),
                                resume.getSize());

                try {
                        // Step 1: Validate file
                        resumeService.validateResumeFile(resume);

                        // Step 2: Parse resume with CoreNLP
                        Resume parsedResume = resumeService.parseResume(resume, language);

                        // Step 3: Match with jobs
                        List<Job> availableJobs = jobService.getAllJobs();
                        List<JobMatcherService.JobMatch> jobMatches = jobMatcherService.matchJobs(
                                        parsedResume, availableJobs, topMatches);

                        // Step 4: Build response with parsed data and job matches
                        ProcessResponse response = ProcessResponse.builder()
                                        .status("success")
                                        .message("Resume parsed and matched successfully")
                                        .resumeData(buildResumeDataMap(parsedResume))
                                        .jobMatches(buildJobMatchesData(jobMatches))
                                        .inclusivityScore(85.0) // Placeholder
                                        .build();

                        log.info("Resume processing completed successfully for: {}. Found {} job matches",
                                        resume.getOriginalFilename(), jobMatches.size());

                        return ResponseEntity.ok(response);

                } catch (AiProcessingException e) {
                        log.error("Resume processing failed: {}", e.getMessage());

                        ProcessResponse errorResponse = ProcessResponse.builder()
                                        .status("error")
                                        .message(e.getMessage())
                                        .build();

                        return ResponseEntity.badRequest().body(errorResponse);
                }
        }

        /**
         * Build resume data map for response.
         */
        private java.util.Map<String, Object> buildResumeDataMap(Resume resume) {
                java.util.Map<String, Object> data = new java.util.HashMap<>();

                data.put("fileName", resume.getFileName());
                data.put("fileSizeBytes", resume.getFileSizeBytes());
                data.put("language", resume.getLanguage());
                data.put("sectionsFound", resume.getSections());
                data.put("skillsCount", resume.getSkills().size());
                data.put("skills", resume.getSkills());
                data.put("experienceCount", resume.getExperience().size());
                data.put("educationCount", resume.getEducation().size());
                data.put("keywordsCount", resume.getKeywords().size());

                if (resume.getContactInfo() != null) {
                        data.put("contactInfo", resume.getContactInfo());
                }

                if (!resume.getExperience().isEmpty()) {
                        data.put("experience", resume.getExperience());
                }

                if (!resume.getEducation().isEmpty()) {
                        data.put("education", resume.getEducation());
                }

                return data;
        }

        /**
         * Build job matches data for response.
         */
        private java.util.List<java.util.Map<String, Object>> buildJobMatchesData(
                        List<JobMatcherService.JobMatch> matches) {
                return matches.stream()
                                .map(match -> {
                                        java.util.Map<String, Object> matchData = new java.util.HashMap<>();
                                        matchData.put("jobId", match.getJob().getId());
                                        matchData.put("title", match.getJob().getTitle());
                                        matchData.put("company", match.getJob().getCompany());
                                        matchData.put("location", match.getJob().getLocation());
                                        matchData.put("description", match.getJob().getDescription());
                                        matchData.put("salaryRange", match.getJob().getSalaryRange());
                                        matchData.put("experienceLevel", match.getJob().getExperienceLevel());
                                        matchData.put("matchScore", Math.round(match.getScore() * 100));
                                        matchData.put("similarityScore", Math.round(match.getSimilarityScore() * 100));
                                        matchData.put("skillMatchScore",
                                                        Math.round(match.getSkillMatchScore() * 100));
                                        matchData.put("matchedSkills", match.getMatchedSkills());
                                        matchData.put("missingSkills", match.getMissingSkills());
                                        matchData.put("explanation", match.getExplanation());
                                        return matchData;
                                })
                                .collect(java.util.stream.Collectors.toList());
        }

        /**
         * Generate and download PDF career insights report.
         */
        @PostMapping("/download-report")
        public ResponseEntity<byte[]> downloadPdfReport(
                        @RequestParam("resume") MultipartFile file,
                        @RequestParam(defaultValue = "en") String language,
                        @RequestParam(defaultValue = "5") int topMatches) {

                log.info("Generating PDF report for file: {}", file.getOriginalFilename());

                try {
                        // Validate file
                        if (file.isEmpty()) {
                                log.error("Empty file uploaded");
                                return ResponseEntity.badRequest().build();
                        }

                        if (!Objects.requireNonNull(file.getOriginalFilename()).toLowerCase().endsWith(".pdf")) {
                                log.error("Invalid file type: {}", file.getOriginalFilename());
                                return ResponseEntity.badRequest().build();
                        }

                        // Step 1: Parse resume
                        Resume resume = resumeService.parseResume(file, language);

                        // Step 3: Match jobs
                        List<Job> allJobs = jobService.getAllJobs();
                        List<JobMatcherService.JobMatch> jobMatches = jobMatcherService.matchJobs(resume, allJobs,
                                        topMatches);

                        // Step 4: Generate PDF report
                        byte[] pdfBytes = pdfReportService.generateCareerInsightsReport(resume, jobMatches);

                        String filename = "career-insights-report-" + System.currentTimeMillis() + ".pdf";

                        log.info("PDF report generated successfully. Size: {} bytes", pdfBytes.length);

                        return ResponseEntity.ok()
                                        .header("Content-Type", "application/pdf")
                                        .header("Content-Disposition", "attachment; filename=\"" + filename + "\"")
                                        .body(pdfBytes);

                } catch (Exception e) {
                        log.error("Error generating PDF report", e);
                        return ResponseEntity.status(500).build();
                }
        }

        /**
         * Download generated report.
         * TODO: Implement secure file download with expiration
         */
        @GetMapping("/download/{sessionId}")
        public ResponseEntity<byte[]> downloadReport(@PathVariable String sessionId) {
                log.info("Download request for session: {}", sessionId);

                // TODO: Implement secure download
                // 1. Validate session ID
                // 2. Check expiration
                // 3. Retrieve PDF from temp storage
                // 4. Return PDF bytes with proper headers
                // 5. Schedule cleanup

                return ResponseEntity.ok()
                                .header("Content-Type", "application/pdf")
                                .header("Content-Disposition", "attachment; filename=career-insights.pdf")
                                .body(new byte[0]);
        }
}
