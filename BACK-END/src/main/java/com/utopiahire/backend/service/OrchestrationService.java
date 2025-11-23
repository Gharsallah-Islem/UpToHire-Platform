package com.utopiahire.backend.service;

import com.utopiahire.backend.domain.Job;
import com.utopiahire.backend.domain.Resume;
import com.utopiahire.backend.exception.AiProcessingException;
import com.utopiahire.backend.model.BiasReport;
import com.utopiahire.backend.model.ComprehensiveAnalysisResult;
import com.utopiahire.backend.model.DigitalFootprint;
import com.utopiahire.backend.service.JobMatcherService.JobMatch;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.*;
import java.util.stream.Collectors;

/**
 * Orchestration service that coordinates the entire AI hiring pipeline:
 * 1. Resume parsing
 * 2. Digital footprint analysis
 * 3. Job matching with boosted scores
 * 4. Bias detection on jobs
 * 5. Career insights generation
 * 6. Comprehensive reporting
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class OrchestrationService {

    private final ResumeService resumeService;
    private final ResumeRewriterService resumeRewriterService;
    private final FootprintService footprintService;
    private final JobMatcherService jobMatcherService;
    private final JobService jobService;
    private final JobScraperService jobScraperService;
    private final BiasAuditor biasAuditor;
    private final PdfReportService pdfReportService;

    /**
     * Execute comprehensive analysis pipeline.
     * 
     * @param resumeFile     Uploaded resume PDF
     * @param githubUsername Optional GitHub username
     * @param language       Resume language (en, ar, fr)
     * @param topN           Number of top job matches to return
     * @return Comprehensive analysis with all insights
     */
    public ComprehensiveAnalysisResult executeComprehensiveAnalysis(
            MultipartFile resumeFile,
            String githubUsername,
            String language,
            int topN) throws Exception {

        long startTime = System.currentTimeMillis();
        log.info("🚀 Starting comprehensive analysis pipeline...");
        log.info("   Resume: {}, GitHub: {}, Language: {}",
                resumeFile.getOriginalFilename(),
                githubUsername != null ? githubUsername : "N/A",
                language);

        try {
            // STEP 1: Parse Resume
            log.info("📄 Step 1/7: Parsing resume...");
            Resume parsedResume = resumeService.parseResume(resumeFile, language);
            int skillsExtracted = parsedResume.getSkills().size();
            double atsScore = parsedResume.getAtsScores().getOrDefault("overall", 0.0);
            log.info("   ✅ Extracted {} skills from resume, ATS Score: {}/100",
                    skillsExtracted, String.format("%.1f", atsScore));

            // STEP 1.5: Analyze Resume and Generate Improvements
            log.info("✍️ Step 2/7: Analyzing resume for improvements...");
            com.utopiahire.backend.model.ResumeImprovement resumeImprovement = resumeRewriterService
                    .analyzeAndImprove(parsedResume);
            log.info("   ✅ Generated {} improvement suggestions, {}/100 improvement potential",
                    resumeImprovement.getTotalSuggestions(),
                    String.format("%.0f", resumeImprovement.getImprovementPotential()));

            // STEP 2: Analyze Digital Footprint (if GitHub provided)
            log.info("🔍 Step 3/7: Analyzing digital footprint...");
            DigitalFootprint digitalFootprint = null;
            boolean hasGitHub = false;
            double footprintScore = 0.0;

            if (githubUsername != null && !githubUsername.trim().isEmpty()) {
                String cleanUsername = footprintService.extractGitHubUsername(githubUsername);
                digitalFootprint = footprintService.analyzeGitHubFootprint(cleanUsername);

                if ("SUCCESS".equals(digitalFootprint.getStatus())) {
                    hasGitHub = true;
                    footprintScore = digitalFootprint.getOverallFootprintScore();
                    log.info("   ✅ GitHub profile analyzed: {}/100 score",
                            String.format("%.1f", footprintScore));
                } else {
                    log.warn("   ⚠️ GitHub analysis failed: {}", digitalFootprint.getErrorMessage());
                }
            } else {
                log.info("   ⏭️ No GitHub username provided, skipping footprint analysis");
            }

            // STEP 3: Get All Jobs (scrape from web + load local jobs)
            log.info("💼 Step 4/7: Loading and scraping job listings...");

            // Scrape real jobs from web based on user profile
            List<String> userSkills = parsedResume.getSkills();
            
            // Filter skills to only include technical keywords (remove French text, sentences, etc.)
            List<String> cleanSkills = filterTechnicalSkills(userSkills);
            
            String jobTitle = inferJobTitle(parsedResume);
            String location = extractLocation(parsedResume);
            String experienceLevel = inferExperienceLevel(parsedResume);

            log.info("   🔍 Scraping jobs: title='{}', location='{}', skills={}",
                    jobTitle, location, cleanSkills.stream().limit(5).collect(Collectors.toList()));
            log.info("   📝 Original skills count: {}, Filtered to: {}", userSkills.size(), cleanSkills.size());

            log.info("   📞 Calling jobScraperService.searchJobs()...");
            List<Job> scrapedJobs = jobScraperService.searchJobs(
                    cleanSkills, jobTitle, location, experienceLevel, 20);
            log.info("   📥 Scraper returned {} jobs", scrapedJobs.size());

            if (scrapedJobs.isEmpty()) {
                log.error("   ❌❌❌ JOB SCRAPER RETURNED 0 JOBS!");
                log.error("   This means the JSearch API call failed or returned no results");
                log.error("   Check the logs above for API errors");
                log.error("   Falling back to local CSV jobs only");
            } else {
                log.info("   ✅ Successfully scraped {} real jobs from JSearch API", scrapedJobs.size());
                // Log first scraped job for verification
                if (!scrapedJobs.isEmpty()) {
                    Job firstJob = scrapedJobs.get(0);
                    log.info("   📋 Sample scraped job: '{}' at '{}' (source: {})",
                            firstJob.getTitle(), firstJob.getCompany(), firstJob.getSource());
                }
            }

            // Combine with local sample jobs
            List<Job> localJobs = jobService.getAllJobs();
            log.info("   📂 Loaded {} local jobs from CSV", localJobs.size());
            
            List<Job> allJobs = new ArrayList<>();
            allJobs.addAll(scrapedJobs);
            allJobs.addAll(localJobs);

            log.info("   ✅ Total jobs for matching: {} ({} scraped + {} local)",
                    allJobs.size(), scrapedJobs.size(), localJobs.size());

            // STEP 4: Match Jobs (with digital footprint boost)
            log.info("🎯 Step 5/7: Matching resume to jobs...");
            List<JobMatch> topMatches = jobMatcherService.matchJobsWithFootprint(
                    parsedResume, allJobs, topN, digitalFootprint);

            JobMatch bestMatch = topMatches.isEmpty() ? null : topMatches.get(0);
            double avgScore = topMatches.stream()
                    .mapToDouble(JobMatch::getScore)
                    .average()
                    .orElse(0.0);

            log.info("   ✅ Top {} matches found. Best: {}/100",
                    topMatches.size(),
                    bestMatch != null ? String.format("%.1f", bestMatch.getScore() * 100) : "N/A");

            // STEP 5: Audit Jobs for Bias
            log.info("⚖️ Step 6/7: Auditing jobs for bias...");
            List<BiasReport> biasReports = topMatches.stream()
                    .map(match -> biasAuditor.auditJob(match.getJob()))
                    .collect(Collectors.toList());

            long compliantJobs = biasReports.stream()
                    .filter(BiasReport::isCompliant)
                    .count();
            long biasedJobs = biasReports.size() - compliantJobs;

            log.info("   ✅ Bias audit complete: {}/{} jobs compliant",
                    compliantJobs, biasReports.size());

            // STEP 6: Generate Career Insights
            log.info("💡 Step 7/7: Generating career insights...");
            List<String> topSkills = parsedResume.getSkills().stream()
                    .limit(10)
                    .collect(Collectors.toList());

            List<String> skillGaps = generateSkillGaps(parsedResume, topMatches);
            List<String> learningRecommendations = generateLearningRecommendations(skillGaps);
            Map<String, Integer> industryDemand = analyzeIndustryDemand(allJobs);

            // Calculate overall candidate score
            double candidateScore = calculateCandidateScore(
                    parsedResume, digitalFootprint, topMatches, biasReports);
            String marketReadiness = determineMarketReadiness(candidateScore);

            long processingTime = System.currentTimeMillis() - startTime;

            log.info("✨ Analysis complete in {}ms", processingTime);
            log.info("   📊 Candidate Score: {}/100", String.format("%.1f", candidateScore));
            log.info("   🎯 Market Readiness: {}", marketReadiness);

            // Build comprehensive result
            return ComprehensiveAnalysisResult.builder()
                    // Resume data (with frontend compatibility)
                    .parsedResume(parsedResume)
                    .resume(parsedResume) // Frontend expects "resume"
                    .skillsExtracted(skillsExtracted)
                    .resumeSummary(generateResumeSummary(parsedResume))
                    .resumeImprovement(resumeImprovement)
                    .atsScores(parsedResume.getAtsScores())
                    // Digital footprint
                    .digitalFootprint(digitalFootprint)
                    .hasGitHubProfile(hasGitHub)
                    .footprintScore(footprintScore)
                    // Job matching
                    .topMatches(topMatches)
                    .bestMatch(bestMatch)
                    .averageMatchScore(avgScore)
                    .totalJobsAnalyzed(allJobs.size())
                    // Bias reports (with frontend compatibility)
                    .jobBiasReports(biasReports)
                    .biasReports(biasReports) // Frontend expects "biasReports"
                    .compliantJobs((int) compliantJobs)
                    .biasedJobs((int) biasedJobs)
                    // Career insights (with frontend compatibility)
                    .topSkills(topSkills)
                    .skillGaps(skillGaps)
                    .learningRecommendations(learningRecommendations)
                    .careerRecommendations(learningRecommendations) // Frontend expects "careerRecommendations"
                    .learningPath(learningRecommendations) // Frontend expects "learningPath"
                    .industryDemand(industryDemand)
                    // Overall metrics
                    .candidateScore(candidateScore)
                    .marketReadiness(marketReadiness)
                    .processingTimeMs(processingTime)
                    .timestamp(System.currentTimeMillis())
                    .status("SUCCESS")
                    .build();

        } catch (Exception e) {
            long processingTime = System.currentTimeMillis() - startTime;
            log.error("❌ Comprehensive analysis failed: {}", e.getMessage(), e);

            return ComprehensiveAnalysisResult.builder()
                    .status("FAILED")
                    .errorMessage(e.getMessage())
                    .processingTimeMs(processingTime)
                    .timestamp(System.currentTimeMillis())
                    .build();
        }
    }

    /**
     * Generate resume summary.
     */
    private String generateResumeSummary(Resume resume) {
        StringBuilder summary = new StringBuilder();

        if (resume.getContactInfo() != null && resume.getContactInfo().getName() != null) {
            summary.append(resume.getContactInfo().getName()).append(" | ");
        }

        if (!resume.getExperience().isEmpty()) {
            long totalYears = resume.getExperience().stream()
                    .filter(exp -> exp.getStartDate() != null && exp.getEndDate() != null)
                    .mapToLong(exp -> exp.getEndDate().getYear() - exp.getStartDate().getYear())
                    .sum();
            if (totalYears > 0) {
                summary.append(totalYears).append("+ years experience | ");
            }
        }

        summary.append(resume.getSkills().size()).append(" skills | ");
        summary.append(resume.getEducation().size()).append(" degree(s)");

        return summary.toString();
    }

    /**
     * Identify skill gaps from job matches.
     */
    private List<String> generateSkillGaps(Resume resume, List<JobMatch> topMatches) {
        Set<String> allMissingSkills = new HashSet<>();

        for (JobMatch match : topMatches) {
            allMissingSkills.addAll(match.getMissingSkills());
        }

        // Count frequency and return most common gaps
        Map<String, Long> skillFrequency = allMissingSkills.stream()
                .collect(Collectors.groupingBy(s -> s, Collectors.counting()));

        return skillFrequency.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .limit(10)
                .map(Map.Entry::getKey)
                .collect(Collectors.toList());
    }

    /**
     * Generate learning recommendations based on skill gaps.
     */
    private List<String> generateLearningRecommendations(List<String> skillGaps) {
        List<String> recommendations = new ArrayList<>();

        for (String skill : skillGaps.stream().limit(5).collect(Collectors.toList())) {
            recommendations.add(String.format("Learn %s - High demand skill across top job matches", skill));
        }

        if (recommendations.isEmpty()) {
            recommendations.add("Great! Your skills align well with available positions.");
        }

        return recommendations;
    }

    /**
     * Analyze industry demand from job listings.
     */
    private Map<String, Integer> analyzeIndustryDemand(List<Job> jobs) {
        Map<String, Integer> demand = new HashMap<>();

        for (Job job : jobs) {
            for (String skill : job.getRequiredSkills()) {
                demand.merge(skill, 1, Integer::sum);
            }
        }

        return demand.entrySet().stream()
                .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
                .limit(15)
                .collect(Collectors.toMap(
                        Map.Entry::getKey,
                        Map.Entry::getValue,
                        (e1, e2) -> e1,
                        LinkedHashMap::new));
    }

    /**
     * Infer job title from resume content
     */
    private String inferJobTitle(Resume resume) {
        // Try to extract from common patterns in resume text
        String text = resume.getOriginalText().toLowerCase();

        // Common job titles to look for
        if (text.contains("software engineer") || text.contains("software developer")) {
            return "Software Engineer";
        } else if (text.contains("full stack") || text.contains("full-stack")) {
            return "Full Stack Developer";
        } else if (text.contains("frontend") || text.contains("front-end")) {
            return "Frontend Developer";
        } else if (text.contains("backend") || text.contains("back-end")) {
            return "Backend Developer";
        } else if (text.contains("data scientist")) {
            return "Data Scientist";
        } else if (text.contains("data engineer")) {
            return "Data Engineer";
        } else if (text.contains("devops")) {
            return "DevOps Engineer";
        } else if (text.contains("machine learning") || text.contains("ml engineer")) {
            return "Machine Learning Engineer";
        } else if (text.contains("web developer")) {
            return "Web Developer";
        } else if (text.contains("mobile developer")) {
            return "Mobile Developer";
        } else {
            // Default based on skills
            List<String> skills = resume.getSkills();
            if (skills.contains("React") || skills.contains("JavaScript") || skills.contains("TypeScript")) {
                return "Frontend Developer";
            } else if (skills.contains("Java") || skills.contains("Spring") || skills.contains("Python")) {
                return "Software Engineer";
            }
        }

        return "Software Developer"; // Default
    }

    /**
     * Extract location from resume contact info
     */
    private String extractLocation(Resume resume) {
        if (resume.getContactInfo() != null) {
            String location = resume.getContactInfo().getLocation();
            if (location != null && !location.isEmpty() && !location.contains("[REDACTED]")) {
                return location;
            }
        }

        // Default to remote or popular locations
        return "Remote";
    }

    /**
     * Infer experience level from resume
     */
    private String inferExperienceLevel(Resume resume) {
        String text = resume.getOriginalText().toLowerCase();

        // Check for experience years mentioned
        if (text.contains("10+ years") || text.contains("senior") || text.contains("lead")) {
            return "Senior";
        } else if (text.contains("5+ years") || text.contains("mid-level") || text.contains("intermediate")) {
            return "Mid";
        } else if (text.contains("entry") || text.contains("junior") || text.contains("graduate")) {
            return "Entry";
        }

        // Infer from number of experiences
        int experienceCount = resume.getExperience() != null ? resume.getExperience().size() : 0;
        if (experienceCount >= 4) {
            return "Senior";
        } else if (experienceCount >= 2) {
            return "Mid";
        } else {
            return "Entry";
        }
    }

    /**
     * Calculate overall candidate score.
     */
    private double calculateCandidateScore(Resume resume, DigitalFootprint footprint,
            List<JobMatch> matches, List<BiasReport> biasReports) {
        double score = 0.0;

        // Resume strength (0-30 points)
        double resumeScore = Math.min(30, resume.getSkills().size() * 1.5);
        score += resumeScore;

        // Digital footprint (0-20 points)
        if (footprint != null && "SUCCESS".equals(footprint.getStatus())) {
            score += (footprint.getOverallFootprintScore() / 100.0) * 20;
        }

        // Job match quality (0-35 points)
        if (!matches.isEmpty()) {
            double avgMatchScore = matches.stream()
                    .mapToDouble(JobMatch::getScore)
                    .average()
                    .orElse(0.0);
            score += avgMatchScore * 35;
        }

        // Bias-free job alignment (0-15 points)
        if (!biasReports.isEmpty()) {
            long compliantMatches = biasReports.stream()
                    .filter(BiasReport::isCompliant)
                    .count();
            score += ((double) compliantMatches / biasReports.size()) * 15;
        }

        return Math.min(100, score);
    }

    /**
     * Determine market readiness level.
     */
    private String determineMarketReadiness(double score) {
        if (score >= 80)
            return "EXCELLENT";
        if (score >= 60)
            return "GOOD";
        if (score >= 40)
            return "FAIR";
        return "NEEDS_IMPROVEMENT";
    }

    /**
     * Generate PDF career insights report.
     * 
     * @param resumeFile     Uploaded resume PDF
     * @param githubUsername Optional GitHub username
     * @return PDF bytes for download
     */
    public byte[] generatePdfReport(MultipartFile resumeFile, String githubUsername) throws Exception {
        log.info("📄 Generating PDF career insights report...");

        try {
            // Parse resume
            Resume parsedResume = resumeService.parseResume(resumeFile, "en");
            log.info("   ✅ Resume parsed: {} skills extracted", parsedResume.getSkills().size());

            // Get all jobs
            List<Job> allJobs = new ArrayList<>();
            allJobs.addAll(jobService.getAllJobs());
            
            // Optionally scrape more jobs
            List<String> cleanSkills = filterTechnicalSkills(parsedResume.getSkills());
            String jobTitle = inferJobTitle(parsedResume);
            String location = extractLocation(parsedResume);
            String experienceLevel = inferExperienceLevel(parsedResume);
            
            List<Job> scrapedJobs = jobScraperService.searchJobs(
                    cleanSkills, jobTitle, location, experienceLevel, 10);
            allJobs.addAll(scrapedJobs);
            
            log.info("   ✅ Loaded {} total jobs for matching", allJobs.size());

            // Analyze digital footprint if GitHub provided
            DigitalFootprint digitalFootprint = null;
            if (githubUsername != null && !githubUsername.trim().isEmpty()) {
                String cleanUsername = footprintService.extractGitHubUsername(githubUsername);
                digitalFootprint = footprintService.analyzeGitHubFootprint(cleanUsername);
                if ("SUCCESS".equals(digitalFootprint.getStatus())) {
                    log.info("   ✅ GitHub footprint analyzed: {}/100", 
                            String.format("%.1f", digitalFootprint.getOverallFootprintScore()));
                }
            }

            // Match jobs
            List<JobMatch> topMatches = jobMatcherService.matchJobsWithFootprint(
                    parsedResume, allJobs, 10, digitalFootprint);
            log.info("   ✅ Matched {} jobs", topMatches.size());

            // Generate PDF
            byte[] pdfBytes = pdfReportService.generateCareerInsightsReport(parsedResume, topMatches);
            log.info("   ✅ PDF generated: {} bytes", pdfBytes.length);

            return pdfBytes;

        } catch (Exception e) {
            log.error("❌ PDF report generation failed: {}", e.getMessage(), e);
            throw new AiProcessingException("Failed to generate PDF report: " + e.getMessage());
        }
    }

    /**
     * Filter skills to only include clean technical keywords suitable for job search.
     * Removes sentences, dates, French text, and non-technical terms.
     */
    private List<String> filterTechnicalSkills(List<String> skills) {
        // Common technical skills and technologies
        Set<String> technicalKeywords = Set.of(
                "java", "python", "javascript", "typescript", "react", "angular", "vue",
                "node", "nodejs", "spring", "boot", "django", "flask", "express",
                "sql", "mysql", "postgresql", "mongodb", "redis", "docker", "kubernetes",
                "aws", "azure", "gcp", "git", "jenkins", "terraform", "ansible",
                "html", "css", "sass", "tailwind", "bootstrap", "material",
                "rest", "api", "graphql", "microservices", "oauth", "jwt",
                "php", "symfony", "laravel", "ruby", "rails", "go", "rust",
                "c++", "c#", ".net", "kotlin", "swift", "flutter", "react native",
                "tensorflow", "pytorch", "keras", "scikit", "pandas", "numpy",
                "agile", "scrum", "devops", "ci/cd", "testing", "junit", "jest"
        );

        List<String> cleanSkills = new ArrayList<>();
        
        for (String skill : skills) {
            if (skill == null || skill.trim().isEmpty()) continue;
            
            String lowerSkill = skill.toLowerCase().trim();
            
            // Skip if contains dates, French months, or special characters
            if (lowerSkill.matches(".*\\d{4}.*")) continue; // Contains year
            if (lowerSkill.contains("mai") || lowerSkill.contains("juin") || 
                lowerSkill.contains("août") || lowerSkill.contains("janvier")) continue;
            if (lowerSkill.contains("—") || lowerSkill.contains("–")) continue;
            if (lowerSkill.contains("(") || lowerSkill.contains(")")) continue;
            if (lowerSkill.contains(".") && !lowerSkill.equals("c#") && !lowerSkill.equals(".net")) continue;
            if (lowerSkill.length() > 25) continue; // Too long
            
            // Extract just the technical keyword
            for (String keyword : technicalKeywords) {
                if (lowerSkill.contains(keyword)) {
                    // Add the keyword itself, not the full skill text
                    String cleanKeyword = keyword;
                    if (keyword.equals("boot") && lowerSkill.contains("spring")) {
                        cleanKeyword = "Spring Boot";
                    } else if (keyword.equals("react native")) {
                        cleanKeyword = "React Native";
                    } else if (keyword.equals("node") || keyword.equals("nodejs")) {
                        cleanKeyword = "Node.js";
                    } else {
                        // Capitalize first letter
                        cleanKeyword = keyword.substring(0, 1).toUpperCase() + keyword.substring(1);
                    }
                    cleanSkills.add(cleanKeyword);
                    break; // Only add once per skill
                }
            }
        }

        return cleanSkills.stream()
                .distinct()
                .limit(10)
                .collect(Collectors.toList());
    }
}
