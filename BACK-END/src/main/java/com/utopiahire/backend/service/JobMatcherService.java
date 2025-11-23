package com.utopiahire.backend.service;

import com.utopiahire.backend.domain.Job;
import com.utopiahire.backend.domain.Resume;
import com.utopiahire.backend.exception.AiProcessingException;
import com.utopiahire.backend.model.DigitalFootprint;
import com.utopiahire.backend.util.EmbeddingUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

/**
 * Service for AI-powered job matching using embeddings and similarity scoring.
 * Matches resumes to jobs based on semantic similarity.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class JobMatcherService {

    private final EmbeddingService embeddingService;

    /**
     * Match a resume to jobs and return ranked results.
     *
     * @param resume The parsed resume
     * @param jobs   List of available jobs
     * @param topN   Number of top matches to return
     * @return List of job matches with scores
     */
    public List<JobMatch> matchJobs(Resume resume, List<Job> jobs, int topN) throws AiProcessingException {
        return matchJobsWithFootprint(resume, jobs, topN, null);
    }

    /**
     * Enhanced matching with digital footprint integration.
     *
     * @param resume           The parsed resume
     * @param jobs             List of available jobs
     * @param topN             Number of top matches to return
     * @param digitalFootprint Optional GitHub/LinkedIn footprint data
     * @return List of job matches with boosted scores
     */
    public List<JobMatch> matchJobsWithFootprint(Resume resume, List<Job> jobs, int topN,
            DigitalFootprint digitalFootprint) throws AiProcessingException {
        log.info("Matching resume to {} jobs, returning top {}", jobs.size(), topN);

        try {
            // Step 1: Create resume embedding vector
            String resumeText = buildResumeText(resume);
            float[] resumeEmbedding = embeddingService.getEmbedding(resumeText);

            // Step 2: Calculate similarity scores for all jobs
            List<JobMatch> matches = new ArrayList<>();

            for (Job job : jobs) {
                // Create job description text
                String jobText = buildJobText(job);

                // Get job embedding
                float[] jobEmbedding = embeddingService.getEmbedding(jobText);

                // Calculate cosine similarity
                double similarity = EmbeddingUtils.cosineSimilarity(resumeEmbedding, jobEmbedding);

                // Calculate skill match score
                double skillScore = calculateSkillMatchScore(resume.getSkills(), job.getRequiredSkills());

                // Combined score (70% semantic similarity + 30% skill match)
                double baseScore = (similarity * 0.7) + (skillScore * 0.3);

                // Apply digital footprint boost if available
                double finalScoreDecimal = baseScore;
                double footprintBoost = 0.0;

                if (digitalFootprint != null && "SUCCESS".equals(digitalFootprint.getStatus())) {
                    footprintBoost = calculateFootprintBoost(digitalFootprint, job);
                    finalScoreDecimal = baseScore + (footprintBoost * 0.2); // Up to 20% boost
                    finalScoreDecimal = Math.min(1.0, finalScoreDecimal); // Cap at 100%
                }

                // Get matched and missing skills
                List<String> matchedSkills = findMatchedSkills(resume.getSkills(), job.getRequiredSkills());
                List<String> missingSkills = findMissingSkills(resume.getSkills(), job.getRequiredSkills());

                // Create match with explanation (convert to 0-100 scale for frontend)
                JobMatch match = JobMatch.builder()
                        .job(job)
                        // Frontend-compatible fields (0-100 scale)
                        .finalScore(finalScoreDecimal * 100.0)
                        .matchScore(baseScore * 100.0)
                        .skillScore(skillScore * 100.0)
                        .semanticScore(similarity * 100.0)
                        .githubBoost(footprintBoost * 100.0)
                        // Legacy fields (0-1 scale)
                        .score(finalScoreDecimal)
                        .similarityScore(similarity)
                        .skillMatchScore(skillScore)
                        .footprintScore(
                                digitalFootprint != null ? digitalFootprint.getOverallFootprintScore() / 100.0 : 0)
                        .footprintBoost(footprintBoost)
                        // Skills (using both field names for compatibility)
                        .matchingSkills(matchedSkills) // Frontend expects this
                        .matchedSkills(matchedSkills) // Legacy support
                        .missingSkills(missingSkills)
                        .explanation(
                                generateEnhancedExplanation(finalScoreDecimal, similarity, skillScore, footprintBoost))
                        .build();

                matches.add(match);
            }

            // Step 3: Sort by score and return top N
            List<JobMatch> topMatches = matches.stream()
                    .sorted(Comparator.comparingDouble(JobMatch::getScore).reversed())
                    .limit(topN)
                    .collect(Collectors.toList());

            log.info("Found {} top matches. Best match score: {}/100",
                    topMatches.size(),
                    topMatches.isEmpty() ? 0 : String.format("%.1f", topMatches.get(0).getFinalScore()));

            return topMatches;

        } catch (Exception e) {
            log.error("Job matching failed: {}", e.getMessage(), e);
            throw new AiProcessingException("Failed to match jobs: " + e.getMessage());
        }
    }

    /**
     * Calculate digital footprint boost based on GitHub profile relevance.
     */
    private double calculateFootprintBoost(DigitalFootprint footprint, Job job) {
        double boost = 0.0;

        // Base boost from overall footprint score (0-0.4)
        boost += (footprint.getOverallFootprintScore() / 100.0) * 0.4;

        // Bonus for matching technologies (0-0.3)
        if (footprint.getTopSkills() != null && job.getRequiredSkills() != null) {
            Set<String> footprintSkills = footprint.getTopSkills().stream()
                    .map(String::toLowerCase)
                    .collect(Collectors.toSet());

            Set<String> jobSkills = job.getRequiredSkills().stream()
                    .map(String::toLowerCase)
                    .collect(Collectors.toSet());

            long matchCount = jobSkills.stream()
                    .filter(footprintSkills::contains)
                    .count();

            if (!jobSkills.isEmpty()) {
                boost += ((double) matchCount / jobSkills.size()) * 0.3;
            }
        }

        // Bonus for high-impact profile (0-0.3)
        if (footprint.getImpactScore() > 50) {
            boost += (footprint.getImpactScore() / 100.0) * 0.3;
        }

        return Math.min(1.0, boost); // Cap at 100%
    }

    /**
     * Match a resume to jobs and return ranked results.
     *
     * @param resume The parsed resume
     * @param jobs   List of available jobs
     * @param topN   Number of top matches to return
     * @return List of job matches with scores
     */
    public List<JobMatch> matchJobsOld(Resume resume, List<Job> jobs, int topN) throws AiProcessingException {
        log.info("Matching resume to {} jobs, returning top {}", jobs.size(), topN);

        try {
            // Step 1: Create resume embedding vector
            String resumeText = buildResumeText(resume);
            float[] resumeEmbedding = embeddingService.getEmbedding(resumeText);

            // Step 2: Calculate similarity scores for all jobs
            List<JobMatch> matches = new ArrayList<>();

            for (Job job : jobs) {
                // Create job description text
                String jobText = buildJobText(job);

                // Get job embedding
                float[] jobEmbedding = embeddingService.getEmbedding(jobText);

                // Calculate cosine similarity
                double similarity = EmbeddingUtils.cosineSimilarity(resumeEmbedding, jobEmbedding);

                // Calculate skill match score
                double skillScore = calculateSkillMatchScore(resume.getSkills(), job.getRequiredSkills());

                // Combined score (70% semantic similarity + 30% skill match)
                double finalScore = (similarity * 0.7) + (skillScore * 0.3);

                // Create match with explanation
                JobMatch match = JobMatch.builder()
                        .job(job)
                        .score(finalScore)
                        .similarityScore(similarity)
                        .skillMatchScore(skillScore)
                        .matchedSkills(findMatchedSkills(resume.getSkills(), job.getRequiredSkills()))
                        .missingSkills(findMissingSkills(resume.getSkills(), job.getRequiredSkills()))
                        .explanation(generateExplanation(finalScore, similarity, skillScore))
                        .build();

                matches.add(match);
            }

            // Step 3: Sort by score and return top N
            List<JobMatch> topMatches = matches.stream()
                    .sorted(Comparator.comparingDouble(JobMatch::getScore).reversed())
                    .limit(topN)
                    .collect(Collectors.toList());

            log.info("Found {} top matches. Best match score: {}",
                    topMatches.size(),
                    topMatches.isEmpty() ? 0 : topMatches.get(0).getScore());

            return topMatches;

        } catch (Exception e) {
            log.error("Job matching failed: {}", e.getMessage(), e);
            throw new AiProcessingException("Failed to match jobs: " + e.getMessage());
        }
    }

    /**
     * Build comprehensive text from resume for embedding.
     */
    private String buildResumeText(Resume resume) {
        StringBuilder text = new StringBuilder();

        // Add skills
        if (!resume.getSkills().isEmpty()) {
            text.append("Skills: ").append(String.join(", ", resume.getSkills())).append(". ");
        }

        // Add experience
        if (!resume.getExperience().isEmpty()) {
            text.append("Experience: ");
            resume.getExperience().forEach(exp -> {
                text.append(exp.getPosition()).append(" at ").append(exp.getCompany()).append(". ");
                exp.getResponsibilities().forEach(resp -> text.append(resp).append(". "));
            });
        }

        // Add education
        if (!resume.getEducation().isEmpty()) {
            text.append("Education: ");
            resume.getEducation().forEach(edu -> {
                text.append(edu.getDegree()).append(" in ").append(edu.getFieldOfStudy())
                        .append(" from ").append(edu.getInstitution()).append(". ");
            });
        }

        // Add keywords for additional context
        if (!resume.getKeywords().isEmpty()) {
            text.append("Keywords: ").append(String.join(", ", resume.getKeywords()));
        }

        return text.toString();
    }

    /**
     * Build comprehensive text from job for embedding.
     */
    private String buildJobText(Job job) {
        StringBuilder text = new StringBuilder();

        text.append("Job Title: ").append(job.getTitle()).append(". ");
        text.append("Description: ").append(job.getDescription()).append(". ");

        if (!job.getRequiredSkills().isEmpty()) {
            text.append("Required Skills: ").append(String.join(", ", job.getRequiredSkills())).append(". ");
        }

        if (job.getExperienceLevel() != null) {
            text.append("Experience Level: ").append(job.getExperienceLevel()).append(". ");
        }

        if (job.getLocation() != null) {
            text.append("Location: ").append(job.getLocation()).append(".");
        }

        return text.toString();
    }

    /**
     * Calculate skill match score based on overlapping skills.
     */
    private double calculateSkillMatchScore(List<String> resumeSkills, List<String> jobSkills) {
        if (jobSkills == null || jobSkills.isEmpty()) {
            return 0.5; // Default score if no skills specified
        }

        // Normalize skills to lowercase for comparison
        Set<String> resumeSkillsNormalized = resumeSkills.stream()
                .map(String::toLowerCase)
                .collect(Collectors.toSet());

        Set<String> jobSkillsNormalized = jobSkills.stream()
                .map(String::toLowerCase)
                .collect(Collectors.toSet());

        // Count matched skills
        long matchedCount = jobSkillsNormalized.stream()
                .filter(resumeSkillsNormalized::contains)
                .count();

        return (double) matchedCount / jobSkills.size();
    }

    /**
     * Find skills that match between resume and job.
     */
    private List<String> findMatchedSkills(List<String> resumeSkills, List<String> jobSkills) {
        Set<String> resumeSkillsNormalized = resumeSkills.stream()
                .map(String::toLowerCase)
                .collect(Collectors.toSet());

        return jobSkills.stream()
                .filter(skill -> resumeSkillsNormalized.contains(skill.toLowerCase()))
                .collect(Collectors.toList());
    }

    /**
     * Find skills required by job but missing from resume.
     */
    private List<String> findMissingSkills(List<String> resumeSkills, List<String> jobSkills) {
        Set<String> resumeSkillsNormalized = resumeSkills.stream()
                .map(String::toLowerCase)
                .collect(Collectors.toSet());

        return jobSkills.stream()
                .filter(skill -> !resumeSkillsNormalized.contains(skill.toLowerCase()))
                .collect(Collectors.toList());
    }

    /**
     * Generate explanation for match score.
     */
    private String generateExplanation(double finalScore, double similarityScore, double skillScore) {
        return generateEnhancedExplanation(finalScore, similarityScore, skillScore, 0.0);
    }

    /**
     * Generate enhanced explanation with footprint boost.
     */
    private String generateEnhancedExplanation(double finalScore, double similarityScore,
            double skillScore, double footprintBoost) {
        StringBuilder explanation = new StringBuilder();

        if (finalScore >= 0.8) {
            explanation.append("Excellent match! ");
        } else if (finalScore >= 0.6) {
            explanation.append("Good match. ");
        } else if (finalScore >= 0.4) {
            explanation.append("Moderate match. ");
        } else {
            explanation.append("Limited match. ");
        }

        explanation.append(String.format("Semantic similarity: %.0f%%, ", similarityScore * 100));
        explanation.append(String.format("Skill match: %.0f%%", skillScore * 100));

        if (footprintBoost > 0) {
            explanation.append(String.format(", Digital footprint boost: +%.0f%%", footprintBoost * 100));
        }

        explanation.append(".");

        return explanation.toString();
    }

    /**
     * Inner class representing a job match result.
     */
    @lombok.Data
    @lombok.Builder
    @lombok.NoArgsConstructor
    @lombok.AllArgsConstructor
    public static class JobMatch {
        private Job job;

        // Core scores (0-100 for frontend compatibility)
        private Double finalScore; // Combined final score (0-100)
        private Double matchScore; // Overall match score (0-100)
        private Double skillScore; // Skill match score (0-100)
        private Double semanticScore; // Semantic similarity score (0-100)
        private Double githubBoost; // GitHub footprint boost (0-100)

        // Legacy fields (kept for backward compatibility, 0-1 scale)
        private double score;
        private double similarityScore;
        private double skillMatchScore;
        private double footprintScore; // Overall digital footprint score (0-1)
        private double footprintBoost; // Boost applied from footprint (0-0.2)

        // Skills analysis
        private List<String> matchingSkills; // Frontend uses "matchingSkills"
        private List<String> matchedSkills; // Legacy - keep for backward compatibility
        private List<String> missingSkills;
        private String explanation;
    }
}
