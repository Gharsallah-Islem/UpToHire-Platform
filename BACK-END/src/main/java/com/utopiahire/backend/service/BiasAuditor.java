package com.utopiahire.backend.service;

import com.utopiahire.backend.domain.Job;
import com.utopiahire.backend.model.BiasReport;
import com.utopiahire.backend.model.BiasReport.BiasIssue;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Service for detecting bias and discriminatory language in job descriptions.
 * Ensures compliance with equal opportunity employment standards.
 */
@Slf4j
@Service
public class BiasAuditor {

    // Bias pattern categories
    private static final Map<String, List<BiasPattern>> BIAS_PATTERNS = new HashMap<>();

    static {
        // Gender bias patterns
        BIAS_PATTERNS.put("GENDER", Arrays.asList(
                new BiasPattern("\\b(he|him|his)\\b(?!.*\\b(she|her)\\b)", "HIGH",
                        "Use of male-only pronouns", "Use gender-neutral pronouns (they/their)"),
                new BiasPattern("\\b(she|her|hers)\\b(?!.*\\b(he|him)\\b)", "HIGH",
                        "Use of female-only pronouns", "Use gender-neutral pronouns (they/their)"),
                new BiasPattern("\\b(man|men|guy|guys|gentleman|gentlemen)\\b", "MEDIUM",
                        "Gender-specific terms", "Use person, people, candidate, team member"),
                new BiasPattern("\\b(woman|women|lady|ladies|girl|girls)\\b", "MEDIUM",
                        "Gender-specific terms", "Use person, people, candidate, team member"),
                new BiasPattern("\\b(salesman|saleswoman|chairman|chairwoman)\\b", "HIGH",
                        "Gendered job titles", "Use salesperson, chairperson"),
                new BiasPattern("\\b(rockstar|ninja|guru|wizard)\\b", "MEDIUM",
                        "Masculine-coded language", "Use expert, specialist, professional")));

        // Age bias patterns
        BIAS_PATTERNS.put("AGE", Arrays.asList(
                new BiasPattern("\\b(young|youthful|energetic|dynamic)\\b", "HIGH",
                        "Age-biased language favoring youth", "Remove age implications"),
                new BiasPattern("\\b(recent graduate|new grad)\\b", "MEDIUM",
                        "Implies age preference", "Specify required experience level instead"),
                new BiasPattern("\\b(digital native|tech-savvy)\\b", "MEDIUM",
                        "Implies younger workers", "Specify technical skills required"),
                new BiasPattern("\\b(mature|experienced|seasoned)\\b", "MEDIUM",
                        "May discourage younger candidates", "Specify years of experience needed"),
                new BiasPattern("\\b(\\d+\\+?\\s*years?\\s*of\\s*experience)\\b", "LOW",
                        "May indirectly indicate age", "Ensure truly necessary for role")));

        // Race/ethnicity bias patterns
        BIAS_PATTERNS.put("RACE", Arrays.asList(
                new BiasPattern("\\b(native\\s+speaker|mother\\s+tongue)\\b", "HIGH",
                        "May discriminate based on national origin", "Specify language proficiency level"),
                new BiasPattern("\\b(cultural\\s+fit)\\b", "MEDIUM",
                        "Can be used to exclude diverse candidates", "Use 'team collaboration' or 'shared values'"),
                new BiasPattern("\\b(traditional\\s+name|ethnic\\s+name)\\b", "CRITICAL",
                        "Direct discrimination", "Remove entirely")));

        // Disability bias patterns
        BIAS_PATTERNS.put("DISABILITY", Arrays.asList(
                new BiasPattern("\\b(able-bodied|physically\\s+fit)\\b", "HIGH",
                        "Excludes candidates with disabilities", "Specify actual physical requirements if any"),
                new BiasPattern("\\b(must\\s+be\\s+able\\s+to\\s+stand|must\\s+be\\s+able\\s+to\\s+lift)\\b", "MEDIUM",
                        "May exclude disabilities", "Only include if essential job function"),
                new BiasPattern("\\b(perfect\\s+vision|20/20\\s+vision)\\b", "HIGH",
                        "Discriminates against visual impairments",
                        "Specify if truly essential with accommodations note")));

        // Socioeconomic bias patterns
        BIAS_PATTERNS.put("SOCIOECONOMIC", Arrays.asList(
                new BiasPattern("\\b(prestigious\\s+university|ivy\\s+league|top-tier\\s+school)\\b", "HIGH",
                        "Socioeconomic/educational elitism", "Focus on skills and competencies"),
                new BiasPattern("\\b(country\\s+club|golf)\\b", "MEDIUM",
                        "May indicate socioeconomic bias", "Remove non-job-related activities")));

        // Family status bias patterns
        BIAS_PATTERNS.put("FAMILY_STATUS", Arrays.asList(
                new BiasPattern("\\b(single|married|children|childcare)\\b", "CRITICAL",
                        "Family status discrimination", "Remove family-related requirements"),
                new BiasPattern("\\b(work-life\\s+balance)\\b", "LOW",
                        "May discourage certain candidates", "Focus on flexibility and support offered")));

        // Appearance bias patterns
        BIAS_PATTERNS.put("APPEARANCE", Arrays.asList(
                new BiasPattern("\\b(attractive|good-looking|professional\\s+appearance)\\b", "HIGH",
                        "Appearance-based discrimination", "Remove appearance requirements unless essential"),
                new BiasPattern("\\b(well-groomed|presentable)\\b", "MEDIUM",
                        "Subjective appearance standards", "Specify professional conduct instead")));
    }

    /**
     * Audit a job description for bias.
     */
    public BiasReport auditJob(Job job) {
        log.info("🔍 Auditing job '{}' for bias...", job.getTitle());

        String fullText = job.getTitle() + " " + job.getDescription();
        List<BiasIssue> issues = new ArrayList<>();

        // Scan for all bias patterns
        for (Map.Entry<String, List<BiasPattern>> entry : BIAS_PATTERNS.entrySet()) {
            String category = entry.getKey();
            List<BiasPattern> patterns = entry.getValue();

            for (BiasPattern pattern : patterns) {
                issues.addAll(detectPattern(fullText, category, pattern));
            }
        }

        // Calculate overall bias score
        double biasScore = calculateBiasScore(issues);
        String riskLevel = determineRiskLevel(biasScore);
        boolean isCompliant = biasScore < 30; // Threshold for compliance

        // Generate recommendations
        List<String> recommendations = generateRecommendations(issues);

        // Calculate issues by severity for frontend
        Map<String, Integer> issuesBySeverity = new HashMap<>();
        issuesBySeverity.put("LOW", 0);
        issuesBySeverity.put("MEDIUM", 0);
        issuesBySeverity.put("HIGH", 0);
        issuesBySeverity.put("CRITICAL", 0);

        for (BiasIssue issue : issues) {
            String severity = issue.getSeverity();
            issuesBySeverity.put(severity, issuesBySeverity.getOrDefault(severity, 0) + 1);
        }

        // Calculate issues by category for frontend
        Map<String, Integer> issuesByCategory = new HashMap<>();
        for (BiasIssue issue : issues) {
            String category = issue.getCategory();
            issuesByCategory.put(category, issuesByCategory.getOrDefault(category, 0) + 1);
        }

        BiasReport report = BiasReport.builder()
                .jobId(job.getId())
                .jobTitle(job.getTitle())
                .overallBiasScore(biasScore)
                .overallScore(100.0 - biasScore) // Frontend expects quality score (higher is better)
                .riskLevel(riskLevel)
                .issues(issues)
                .totalIssues(issues.size())
                .issuesBySeverity(issuesBySeverity)
                .recommendations(recommendations)
                .isCompliant(isCompliant)
                .build();

        log.info("✅ Bias audit complete: {} issues, {}/100 score, {} risk",
                issues.size(), String.format("%.1f", biasScore), riskLevel);

        return report;
    }

    /**
     * Detect a specific bias pattern in text.
     */
    private List<BiasIssue> detectPattern(String text, String category, BiasPattern pattern) {
        List<BiasIssue> issues = new ArrayList<>();
        Pattern regex = Pattern.compile(pattern.regex, Pattern.CASE_INSENSITIVE);
        Matcher matcher = regex.matcher(text);

        while (matcher.find()) {
            String detectedText = matcher.group();
            int position = matcher.start();

            // Extract context (30 chars before and after)
            int contextStart = Math.max(0, position - 30);
            int contextEnd = Math.min(text.length(), position + detectedText.length() + 30);
            String context = text.substring(contextStart, contextEnd);

            BiasIssue issue = BiasIssue.builder()
                    .category(category)
                    .severity(pattern.severity)
                    .detectedText(detectedText)
                    .text(detectedText) // Frontend compatibility
                    .context("..." + context + "...")
                    .explanation(pattern.explanation)
                    .reason(pattern.explanation) // Frontend compatibility
                    .suggestion(pattern.suggestion)
                    .position(position)
                    .build();

            issues.add(issue);
        }

        return issues;
    }

    /**
     * Calculate overall bias score from issues.
     */
    private double calculateBiasScore(List<BiasIssue> issues) {
        if (issues.isEmpty()) {
            return 0.0;
        }

        double totalScore = 0.0;
        for (BiasIssue issue : issues) {
            switch (issue.getSeverity()) {
                case "CRITICAL":
                    totalScore += 25;
                    break;
                case "HIGH":
                    totalScore += 15;
                    break;
                case "MEDIUM":
                    totalScore += 8;
                    break;
                case "LOW":
                    totalScore += 3;
                    break;
            }
        }

        return Math.min(100, totalScore);
    }

    /**
     * Determine risk level from bias score.
     */
    private String determineRiskLevel(double score) {
        if (score >= 50)
            return "CRITICAL";
        if (score >= 30)
            return "HIGH";
        if (score >= 15)
            return "MEDIUM";
        return "LOW";
    }

    /**
     * Generate recommendations based on detected issues.
     */
    private List<String> generateRecommendations(List<BiasIssue> issues) {
        List<String> recommendations = new ArrayList<>();

        // Group issues by category
        Map<String, Long> issuesByCategory = new HashMap<>();
        for (BiasIssue issue : issues) {
            issuesByCategory.merge(issue.getCategory(), 1L, Long::sum);
        }

        // Add category-specific recommendations
        if (issuesByCategory.containsKey("GENDER")) {
            recommendations
                    .add("Review job description for gender-neutral language. Use 'they/their' instead of 'he/she'.");
        }
        if (issuesByCategory.containsKey("AGE")) {
            recommendations.add("Remove age-related terms. Focus on skills and experience requirements.");
        }
        if (issuesByCategory.containsKey("RACE")) {
            recommendations.add("Ensure language is inclusive of all backgrounds. Avoid cultural assumptions.");
        }
        if (issuesByCategory.containsKey("DISABILITY")) {
            recommendations.add("Only include physical requirements if essential. Note accommodation availability.");
        }

        // General recommendations
        if (!issues.isEmpty()) {
            recommendations.add("Consider having diverse team members review job descriptions.");
            recommendations.add("Use inclusive language tools and bias checkers before posting.");
        } else {
            recommendations.add("Great job! No bias detected. Keep using inclusive language.");
        }

        return recommendations;
    }

    /**
     * Inner class for bias pattern definitions.
     */
    private static class BiasPattern {
        final String regex;
        final String severity;
        final String explanation;
        final String suggestion;

        BiasPattern(String regex, String severity, String explanation, String suggestion) {
            this.regex = regex;
            this.severity = severity;
            this.explanation = explanation;
            this.suggestion = suggestion;
        }
    }
}
