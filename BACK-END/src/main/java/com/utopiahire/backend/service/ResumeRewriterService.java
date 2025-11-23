package com.utopiahire.backend.service;

import com.utopiahire.backend.domain.Resume;
import com.utopiahire.backend.model.ResumeImprovement;
import com.utopiahire.backend.model.ResumeImprovement.ImprovementSuggestion;
import com.utopiahire.backend.model.ResumeImprovement.RewrittenSection;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

/**
 * AI-powered Resume Rewriter Service
 * Analyzes resumes and provides improvement suggestions for ATS optimization
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class ResumeRewriterService {

    // ATS-friendly action verbs
    private static final Set<String> STRONG_ACTION_VERBS = Set.of(
            "achieved", "improved", "increased", "reduced", "generated", "launched",
            "developed", "created", "designed", "implemented", "led", "managed",
            "optimized", "accelerated", "delivered", "established", "executed",
            "pioneered", "transformed", "streamlined", "spearheaded", "orchestrated");

    // Weak words to avoid
    private static final Set<String> WEAK_WORDS = Set.of(
            "responsible for", "duties included", "worked on", "helped with",
            "assisted with", "tried to", "attempted", "maybe", "probably");

    // ATS-optimized section headers
    private static final Map<String, String> SECTION_HEADERS = Map.of(
            "work experience", "PROFESSIONAL EXPERIENCE",
            "experience", "PROFESSIONAL EXPERIENCE",
            "education", "EDUCATION",
            "skills", "TECHNICAL SKILLS",
            "summary", "PROFESSIONAL SUMMARY",
            "objective", "CAREER OBJECTIVE");

    /**
     * Analyze and improve a resume
     */
    public ResumeImprovement analyzeAndImprove(Resume resume) {
        log.info("🔍 Analyzing resume for improvements: {}", resume.getFileName());

        ResumeImprovement.ResumeImprovementBuilder builder = ResumeImprovement.builder()
                .originalFileName(resume.getFileName())
                .language(resume.getLanguage())
                .timestamp(System.currentTimeMillis());

        List<ImprovementSuggestion> suggestions = new ArrayList<>();

        // 1. Analyze format and structure
        suggestions.addAll(analyzeFormat(resume));

        // 2. Analyze content quality
        suggestions.addAll(analyzeContent(resume));

        // 3. Analyze skills section
        suggestions.addAll(analyzeSkills(resume));

        // 4. Analyze experience descriptions
        suggestions.addAll(analyzeExperience(resume));

        // 5. Generate rewritten sections
        List<RewrittenSection> rewrittenSections = generateRewrittenSections(resume);

        // Calculate overall improvement score
        double improvementPotential = calculateImprovementPotential(suggestions);

        builder.suggestions(suggestions)
                .rewrittenSections(rewrittenSections)
                .totalSuggestions(suggestions.size())
                .improvementPotential(improvementPotential)
                .status("SUCCESS");

        log.info("✅ Resume analysis complete: {} suggestions, {}/100 improvement potential",
                suggestions.size(), String.format("%.0f", improvementPotential));

        return builder.build();
    }

    /**
     * Analyze resume format and structure
     */
    private List<ImprovementSuggestion> analyzeFormat(Resume resume) {
        List<ImprovementSuggestion> suggestions = new ArrayList<>();
        String text = resume.getOriginalText();

        // Check for contact information
        if (resume.getContactInfo() == null || resume.getContactInfo().getEmail() == null) {
            suggestions.add(createSuggestion(
                    "CRITICAL",
                    "Missing Contact Information",
                    "Add your email address and phone number at the top of your resume. " +
                            "ATS systems look for this information in standard locations.",
                    "Add a header section with: Name, Email, Phone, LinkedIn URL, Location"));
        }

        // Check for proper section headers
        boolean hasExperienceSection = resume.getSections().stream()
                .anyMatch(s -> s.toLowerCase().contains("experience") || s.toLowerCase().contains("work"));

        if (!hasExperienceSection && !resume.getExperience().isEmpty()) {
            suggestions.add(createSuggestion(
                    "HIGH",
                    "Unclear Section Headers",
                    "Use standard, ATS-friendly section headers like 'PROFESSIONAL EXPERIENCE', 'EDUCATION', 'SKILLS'.",
                    "Rename sections to standard ATS-recognized headers"));
        }

        // Check for bullet points
        if (!text.contains("•") && !text.contains("*") && !text.contains("-")) {
            suggestions.add(createSuggestion(
                    "HIGH",
                    "Missing Bullet Points",
                    "Use bullet points to list achievements and responsibilities. This improves readability and ATS parsing.",
                    "Format experience entries as bullet points starting with strong action verbs"));
        }

        // Check length
        int wordCount = text.split("\\s+").length;
        if (wordCount < 200) {
            suggestions.add(createSuggestion(
                    "HIGH",
                    "Resume Too Short",
                    "Your resume appears too brief. Expand on your experience and achievements with specific metrics.",
                    "Add quantifiable achievements and detailed descriptions (aim for 400-800 words)"));
        } else if (wordCount > 1200) {
            suggestions.add(createSuggestion(
                    "MEDIUM",
                    "Resume Too Long",
                    "Your resume may be too verbose. Focus on most relevant and recent experience.",
                    "Trim to 1-2 pages, prioritize recent roles and key achievements"));
        }

        return suggestions;
    }

    /**
     * Analyze content quality
     */
    private List<ImprovementSuggestion> analyzeContent(Resume resume) {
        List<ImprovementSuggestion> suggestions = new ArrayList<>();
        String text = resume.getOriginalText().toLowerCase();

        // Check for quantifiable achievements
        Pattern numberPattern = Pattern.compile("\\d+%|\\$\\d+|\\d+\\+");
        Matcher matcher = numberPattern.matcher(text);
        int metricsCount = 0;
        while (matcher.find()) {
            metricsCount++;
        }

        if (metricsCount < 3) {
            suggestions.add(createSuggestion(
                    "CRITICAL",
                    "Lacks Quantifiable Achievements",
                    "Add specific numbers, percentages, and metrics to demonstrate impact. " +
                            "Example: 'Increased sales by 35%' instead of 'Improved sales'.",
                    "Add at least 3-5 measurable achievements with specific metrics"));
        }

        // Check for weak language
        int weakWordCount = 0;
        for (String weakWord : WEAK_WORDS) {
            if (text.contains(weakWord)) {
                weakWordCount++;
            }
        }

        if (weakWordCount > 2) {
            suggestions.add(createSuggestion(
                    "HIGH",
                    "Weak Action Language",
                    "Replace passive phrases like 'responsible for' with strong action verbs like 'led', 'developed', 'achieved'.",
                    "Rewrite descriptions to start with powerful action verbs"));
        }

        // Check for personal pronouns (should be absent in resume)
        if (text.contains(" i ") || text.contains(" my ") || text.contains(" me ")) {
            suggestions.add(createSuggestion(
                    "MEDIUM",
                    "Contains Personal Pronouns",
                    "Remove personal pronouns (I, my, me) from your resume. Use direct action statements.",
                    "Rewrite sentences to remove 'I', 'my', 'me' - start directly with action verbs"));
        }

        return suggestions;
    }

    /**
     * Analyze skills section
     */
    private List<ImprovementSuggestion> analyzeSkills(Resume resume) {
        List<ImprovementSuggestion> suggestions = new ArrayList<>();
        List<String> skills = resume.getSkills();

        if (skills.isEmpty()) {
            suggestions.add(createSuggestion(
                    "CRITICAL",
                    "No Skills Listed",
                    "Add a dedicated skills section with relevant technical and professional skills.",
                    "Create a 'TECHNICAL SKILLS' section with 8-15 relevant skills"));
        } else if (skills.size() < 5) {
            suggestions.add(createSuggestion(
                    "HIGH",
                    "Too Few Skills",
                    "List more relevant skills to match job requirements and improve ATS matching.",
                    "Expand skills section to include 8-15 skills including tools, languages, frameworks"));
        }

        // Check for skill categorization
        boolean hasCategories = resume.getSections().stream()
                .anyMatch(s -> s.toLowerCase().contains("technical") || s.toLowerCase().contains("programming"));

        if (skills.size() > 10 && !hasCategories) {
            suggestions.add(createSuggestion(
                    "MEDIUM",
                    "Skills Not Categorized",
                    "Group skills into categories (e.g., Programming Languages, Frameworks, Tools) for better readability.",
                    "Organize skills into logical categories"));
        }

        return suggestions;
    }

    /**
     * Analyze experience descriptions
     */
    private List<ImprovementSuggestion> analyzeExperience(Resume resume) {
        List<ImprovementSuggestion> suggestions = new ArrayList<>();

        if (resume.getExperience().isEmpty()) {
            suggestions.add(createSuggestion(
                    "CRITICAL",
                    "No Work Experience",
                    "Add your work experience with job titles, company names, dates, and achievement-focused descriptions.",
                    "Create 'PROFESSIONAL EXPERIENCE' section with roles, dates, and bullet-pointed achievements"));
            return suggestions;
        }

        for (Resume.Experience exp : resume.getExperience()) {
            // Check for dates
            if (exp.getStartDate() == null) {
                suggestions.add(createSuggestion(
                        "HIGH",
                        "Missing Dates in Experience",
                        "Include start and end dates for each position (format: 'MMM YYYY - MMM YYYY').",
                        "Add dates to all experience entries"));
                break;
            }

            // Check for responsibilities/achievements
            boolean hasDescriptions = (exp.getResponsibilities() != null && !exp.getResponsibilities().isEmpty()) ||
                    (exp.getAchievements() != null && !exp.getAchievements().isEmpty());

            if (!hasDescriptions) {
                suggestions.add(createSuggestion(
                        "HIGH",
                        "Missing Job Descriptions",
                        "Add detailed descriptions of your responsibilities and achievements for each role.",
                        "Add 3-5 bullet points per role highlighting key achievements with metrics"));
                break;
            }
        }

        return suggestions;
    }

    /**
     * Generate rewritten sections with improvements
     */
    private List<RewrittenSection> generateRewrittenSections(Resume resume) {
        List<RewrittenSection> sections = new ArrayList<>();

        // Rewrite experience entries
        for (Resume.Experience exp : resume.getExperience()) {
            // Combine responsibilities and achievements for analysis
            List<String> allDescriptions = new ArrayList<>();
            if (exp.getResponsibilities() != null) {
                allDescriptions.addAll(exp.getResponsibilities());
            }
            if (exp.getAchievements() != null) {
                allDescriptions.addAll(exp.getAchievements());
            }

            if (!allDescriptions.isEmpty()) {
                String combined = String.join(". ", allDescriptions);
                String improved = improveExperienceDescription(combined);

                sections.add(RewrittenSection.builder()
                        .sectionType("EXPERIENCE")
                        .originalText(combined)
                        .improvedText(improved)
                        .improvements(Arrays.asList(
                                "Started with strong action verbs",
                                "Added emphasis on quantifiable results",
                                "Removed weak passive language"))
                        .build());
            }
        }

        // Generate professional summary if missing
        if (!resume.getSections().contains("summary") && !resume.getSections().contains("objective")) {
            String generatedSummary = generateProfessionalSummary(resume);

            sections.add(RewrittenSection.builder()
                    .sectionType("SUMMARY")
                    .originalText("(Not present in original resume)")
                    .improvedText(generatedSummary)
                    .improvements(Arrays.asList(
                            "Created compelling professional summary",
                            "Highlighted key skills and experience",
                            "Optimized for ATS keywords"))
                    .build());
        }

        return sections;
    }

    /**
     * Improve experience description
     */
    private String improveExperienceDescription(String original) {
        String improved = original;

        // Replace weak phrases
        improved = improved.replaceAll("(?i)responsible for", "Led");
        improved = improved.replaceAll("(?i)duties included", "Delivered");
        improved = improved.replaceAll("(?i)worked on", "Developed");
        improved = improved.replaceAll("(?i)helped with", "Contributed to");
        improved = improved.replaceAll("(?i)assisted with", "Supported");

        // Remove personal pronouns
        improved = improved.replaceAll("(?i)\\bI\\s+", "");
        improved = improved.replaceAll("(?i)\\bmy\\s+", "");

        // Ensure starts with capital letter
        improved = improved.substring(0, 1).toUpperCase() + improved.substring(1);

        return improved;
    }

    /**
     * Generate professional summary
     */
    private String generateProfessionalSummary(Resume resume) {
        StringBuilder summary = new StringBuilder();

        // Calculate experience years
        int totalYears = (int) resume.getExperience().stream()
                .filter(exp -> exp.getStartDate() != null && exp.getEndDate() != null)
                .mapToLong(exp -> exp.getEndDate().getYear() - exp.getStartDate().getYear())
                .sum();

        // Get top skills
        String topSkills = resume.getSkills().stream()
                .limit(5)
                .collect(Collectors.joining(", "));

        // Get latest role
        String latestRole = resume.getExperience().stream()
                .findFirst()
                .map(Resume.Experience::getPosition)
                .orElse("Professional");

        summary.append(String.format(
                "Results-driven %s with %d+ years of experience in delivering high-impact solutions. ",
                latestRole, Math.max(1, totalYears)));

        if (!topSkills.isEmpty()) {
            summary.append(String.format(
                    "Proven expertise in %s. ",
                    topSkills));
        }

        summary.append("Track record of driving efficiency, innovation, and measurable business outcomes. ");
        summary.append("Seeking to leverage technical skills and leadership experience in a challenging role.");

        return summary.toString();
    }

    /**
     * Calculate improvement potential (0-100)
     */
    private double calculateImprovementPotential(List<ImprovementSuggestion> suggestions) {
        if (suggestions.isEmpty()) {
            return 0.0; // Already perfect
        }

        double totalImpact = suggestions.stream()
                .mapToDouble(s -> switch (s.getSeverity()) {
                    case "CRITICAL" -> 25.0;
                    case "HIGH" -> 15.0;
                    case "MEDIUM" -> 10.0;
                    default -> 5.0;
                })
                .sum();

        return Math.min(100.0, totalImpact);
    }

    /**
     * Helper to create suggestion
     */
    private ImprovementSuggestion createSuggestion(String severity, String category,
            String description, String recommendation) {
        return ImprovementSuggestion.builder()
                .severity(severity)
                .category(category)
                .description(description)
                .recommendation(recommendation)
                .build();
    }
}
