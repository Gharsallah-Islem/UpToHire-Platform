package com.utopiahire.backend.service;

import com.utopiahire.backend.domain.Resume;
import com.utopiahire.backend.exception.AiProcessingException;
import edu.stanford.nlp.pipeline.CoreDocument;
import edu.stanford.nlp.pipeline.StanfordCoreNLP;
import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

/**
 * Service for parsing and analyzing resumes.
 * Handles PDF extraction, text parsing, and structure detection.
 */
@Slf4j
@Service
public class ResumeService {

    private final StanfordCoreNLP englishPipeline;
    private final StanfordCoreNLP arabicPipeline;
    private final StanfordCoreNLP frenchPipeline;
    private final EncryptionService encryptionService;
    private final AnonymizationService anonymizationService;

    public ResumeService(
            @Qualifier("coreNlpPipeline") StanfordCoreNLP englishPipeline,
            @Qualifier("coreNlpPipelineArabic") StanfordCoreNLP arabicPipeline,
            @Qualifier("coreNlpPipelineFrench") StanfordCoreNLP frenchPipeline,
            EncryptionService encryptionService,
            AnonymizationService anonymizationService) {
        this.englishPipeline = englishPipeline;
        this.arabicPipeline = arabicPipeline;
        this.frenchPipeline = frenchPipeline;
        this.encryptionService = encryptionService;
        this.anonymizationService = anonymizationService;
    }

    // Common resume section headers
    private static final Set<String> EDUCATION_KEYWORDS = Set.of(
            "education", "academic", "degree", "university", "college", "school",
            "bachelor", "master", "phd", "doctorate", "diploma");

    private static final Set<String> EXPERIENCE_KEYWORDS = Set.of(
            "experience", "employment", "work history", "professional experience",
            "career", "positions", "jobs", "work experience");

    private static final Set<String> SKILLS_KEYWORDS = Set.of(
            "skills", "technical skills", "competencies", "expertise",
            "proficiencies", "abilities", "technologies");

    // Regex patterns
    private static final Pattern EMAIL_PATTERN = Pattern.compile(
            "[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}");

    private static final Pattern PHONE_PATTERN = Pattern.compile(
            "(?:\\+?\\d{1,3}[-.\\s]?)?\\(?\\d{1,4}\\)?[-.\\s]?\\d{1,4}[-.\\s]?\\d{1,9}");

    private static final Pattern LINKEDIN_PATTERN = Pattern.compile(
            "(?:https?://)?(?:www\\.)?linkedin\\.com/in/([a-zA-Z0-9-]+)",
            Pattern.CASE_INSENSITIVE);

    private static final Pattern GITHUB_PATTERN = Pattern.compile(
            "(?:https?://)?(?:www\\.)?github\\.com/([a-zA-Z0-9-]+)",
            Pattern.CASE_INSENSITIVE);

    // Common date formats
    private static final List<DateTimeFormatter> DATE_FORMATTERS = Arrays.asList(
            DateTimeFormatter.ofPattern("MMM yyyy"),
            DateTimeFormatter.ofPattern("MMMM yyyy"),
            DateTimeFormatter.ofPattern("MM/yyyy"),
            DateTimeFormatter.ofPattern("yyyy-MM"),
            DateTimeFormatter.ofPattern("yyyy"));

    /**
     * Parse a resume PDF file and extract structured information.
     */
    public Resume parseResume(MultipartFile file, String language) throws AiProcessingException {
        log.info("Starting resume parsing for file: {} ({} bytes)",
                file.getOriginalFilename(), file.getSize());

        byte[] decryptedData = null;

        try {
            // Step 1: Encrypt file data immediately (privacy-by-design)
            byte[] fileBytes = file.getBytes();
            byte[] encryptedData = encryptionService.encrypt(fileBytes);
            log.info("🔒 File encrypted with AES-256 ({} bytes → {} bytes)",
                    fileBytes.length, encryptedData.length);

            // Step 2: Decrypt only in memory for processing
            decryptedData = encryptionService.decrypt(encryptedData);
            log.debug("🔓 File decrypted in memory for processing");

            // Step 3: Extract text from decrypted PDF bytes
            String rawText = extractTextFromPdfBytes(decryptedData);
            log.debug("Extracted {} characters from PDF", rawText.length());

            // Step 3.5: Anonymize PII from resume text (privacy-by-design)
            String anonymizedText = anonymizationService.anonymizeResumeText(rawText);
            AnonymizationService.AnonymizationReport anonymizationReport = anonymizationService.generateReport(rawText,
                    anonymizedText);
            log.info("🔒 Resume anonymized: {}", anonymizationReport);

            // Step 4: Detect language if not specified
            if (language == null || language.isEmpty()) {
                language = detectLanguage(anonymizedText); // Use anonymized text
            }
            log.info("Processing resume in language: {}", language);

            // Step 5: Parse text with NLP (using anonymized text)
            StanfordCoreNLP pipeline = getPipelineForLanguage(language);
            CoreDocument document = new CoreDocument(anonymizedText);
            pipeline.annotate(document);

            // Step 6: Extract structured data
            Resume resume = Resume.builder()
                    .originalText(anonymizedText) // Store anonymized version
                    .fileName(file.getOriginalFilename())
                    .fileSizeBytes(file.getSize())
                    .language(language)
                    .build();

            // Extract contact information
            resume.setContactInfo(extractContactInfo(rawText));

            // Extract sections
            Map<String, String> sections = extractSections(rawText);
            resume.setSections(new ArrayList<>(sections.keySet()));

            // Extract education
            if (sections.containsKey("education")) {
                resume.setEducation(extractEducation(sections.get("education")));
            }

            // Extract experience
            if (sections.containsKey("experience")) {
                resume.setExperience(extractExperience(sections.get("experience")));
            }

            // Extract skills
            if (sections.containsKey("skills")) {
                resume.setSkills(extractSkills(sections.get("skills"), document));
            }

            // Extract keywords using NLP
            resume.setKeywords(extractKeywords(document));

            // Calculate ATS scores
            Map<String, Double> atsScores = calculateATSScores(resume, rawText);
            resume.setAtsScores(atsScores);

            log.info("Successfully parsed resume: {} sections, {} skills, {} experience entries, ATS score: {}/100",
                    resume.getSections().size(),
                    resume.getSkills().size(),
                    resume.getExperience().size(),
                    String.format("%.1f", atsScores.getOrDefault("overall", 0.0)));

            return resume;

        } catch (IOException e) {
            log.error("Failed to parse PDF file: {}", e.getMessage(), e);
            throw new AiProcessingException("PDF parsing failed", e);
        } catch (Exception e) {
            log.error("Error during resume parsing: {}", e.getMessage(), e);
            throw new AiProcessingException("Resume parsing failed", e);
        } finally {
            // Step 6: Securely wipe decrypted data from memory (privacy-by-design)
            if (decryptedData != null) {
                encryptionService.secureWipe(decryptedData);
                log.debug("🧹 Decrypted data wiped from memory");
            }
        }
    }

    /**
     * Extract text content from PDF bytes.
     */
    private String extractTextFromPdfBytes(byte[] pdfBytes) throws IOException {
        try (PDDocument document = Loader.loadPDF(pdfBytes)) {
            PDFTextStripper stripper = new PDFTextStripper();
            stripper.setSortByPosition(true);
            return stripper.getText(document);
        }
    }

    /**
     * Detect the language of the resume text.
     */
    private String detectLanguage(String text) {
        // Simple heuristic: check for Arabic script
        if (text.matches(".*[\\u0600-\\u06FF].*")) {
            return "ar";
        }
        // Check for French common words
        if (text.toLowerCase().contains("expérience") ||
                text.toLowerCase().contains("éducation") ||
                text.toLowerCase().contains("compétences")) {
            return "fr";
        }
        // Default to English
        return "en";
    }

    /**
     * Get the appropriate NLP pipeline for the given language.
     */
    private StanfordCoreNLP getPipelineForLanguage(String language) {
        return switch (language.toLowerCase()) {
            case "ar", "arabic" -> arabicPipeline;
            case "fr", "french" -> frenchPipeline;
            default -> englishPipeline;
        };
    }

    /**
     * Extract contact information from resume text.
     */
    private Resume.ContactInfo extractContactInfo(String text) {
        Resume.ContactInfo.ContactInfoBuilder builder = Resume.ContactInfo.builder();

        // Extract email
        Matcher emailMatcher = EMAIL_PATTERN.matcher(text);
        if (emailMatcher.find()) {
            builder.email(emailMatcher.group());
        }

        // Extract phone
        Matcher phoneMatcher = PHONE_PATTERN.matcher(text);
        if (phoneMatcher.find()) {
            builder.phone(phoneMatcher.group());
        }

        // Extract LinkedIn
        Matcher linkedInMatcher = LINKEDIN_PATTERN.matcher(text);
        if (linkedInMatcher.find()) {
            builder.linkedIn(linkedInMatcher.group());
        }

        // Extract GitHub
        Matcher githubMatcher = GITHUB_PATTERN.matcher(text);
        if (githubMatcher.find()) {
            builder.github(githubMatcher.group());
        }

        // Extract name (first non-empty line, usually)
        String[] lines = text.split("\\n");
        for (String line : lines) {
            line = line.trim();
            if (!line.isEmpty() && line.length() > 3 && line.length() < 100) {
                // Heuristic: name is usually short, title-case, at the top
                if (Character.isUpperCase(line.charAt(0)) && !line.contains("@")) {
                    builder.name(line);
                    break;
                }
            }
        }

        return builder.build();
    }

    /**
     * Extract and categorize sections from resume text.
     */
    private Map<String, String> extractSections(String text) {
        Map<String, String> sections = new LinkedHashMap<>();
        String[] lines = text.split("\\n");

        String currentSection = "header";
        StringBuilder currentContent = new StringBuilder();

        for (String line : lines) {
            String trimmedLine = line.trim().toLowerCase();

            // Check if this line is a section header
            String sectionName = identifySection(trimmedLine);

            if (sectionName != null) {
                // Save previous section
                if (currentContent.length() > 0) {
                    sections.put(currentSection, currentContent.toString().trim());
                }
                // Start new section
                currentSection = sectionName;
                currentContent = new StringBuilder();
            } else {
                currentContent.append(line).append("\n");
            }
        }

        // Save last section
        if (currentContent.length() > 0) {
            sections.put(currentSection, currentContent.toString().trim());
        }

        return sections;
    }

    /**
     * Identify if a line is a section header.
     */
    private String identifySection(String line) {
        if (EDUCATION_KEYWORDS.stream().anyMatch(line::contains)) {
            return "education";
        }
        if (EXPERIENCE_KEYWORDS.stream().anyMatch(line::contains)) {
            return "experience";
        }
        if (SKILLS_KEYWORDS.stream().anyMatch(line::contains)) {
            return "skills";
        }
        return null;
    }

    /**
     * Extract education entries from section text.
     */
    private List<Resume.Education> extractEducation(String sectionText) {
        List<Resume.Education> educationList = new ArrayList<>();

        // Simple parsing: split by blank lines or degree keywords
        String[] entries = sectionText.split("\\n\\s*\\n");

        for (String entry : entries) {
            if (entry.trim().isEmpty())
                continue;

            Resume.Education.EducationBuilder builder = Resume.Education.builder();
            String[] lines = entry.split("\\n");

            for (String line : lines) {
                line = line.trim();
                if (line.isEmpty())
                    continue;

                // Heuristic parsing
                if (line.matches(".*(?:Bachelor|Master|PhD|B\\.S\\.|M\\.S\\.|MBA).*")) {
                    builder.degree(line);
                } else if (line.matches(".*(?:University|College|Institute|School).*")) {
                    builder.institution(line);
                } else {
                    // Add to achievements
                    builder.achievements(Arrays.asList(line.split("•|\\*|-")).stream()
                            .map(String::trim)
                            .filter(s -> !s.isEmpty())
                            .collect(Collectors.toList()));
                }
            }

            educationList.add(builder.build());
        }

        return educationList;
    }

    /**
     * Extract work experience entries from section text.
     */
    private List<Resume.Experience> extractExperience(String sectionText) {
        List<Resume.Experience> experienceList = new ArrayList<>();

        // Simple parsing: split by blank lines
        String[] entries = sectionText.split("\\n\\s*\\n");

        for (String entry : entries) {
            if (entry.trim().isEmpty())
                continue;

            Resume.Experience.ExperienceBuilder builder = Resume.Experience.builder();
            String[] lines = entry.split("\\n");

            for (String line : lines) {
                line = line.trim();
                if (line.isEmpty())
                    continue;

                // Extract position (usually first line)
                if (builder.build().getPosition() == null) {
                    builder.position(line);
                }
                // Extract company (usually second line)
                else if (builder.build().getCompany() == null) {
                    builder.company(line);
                }
                // Bullet points as responsibilities
                else if (line.startsWith("•") || line.startsWith("-") || line.startsWith("*")) {
                    List<String> responsibilities = builder.build().getResponsibilities();
                    responsibilities.add(line.replaceFirst("^[•\\-\\*]\\s*", ""));
                }
            }

            experienceList.add(builder.build());
        }

        return experienceList;
    }

    /**
     * Extract skills from section text.
     */
    private List<String> extractSkills(String sectionText, CoreDocument document) {
        Set<String> skills = new HashSet<>();

        // Split by common delimiters
        String[] parts = sectionText.split("[,;•\\|\\n]");

        for (String part : parts) {
            String skill = part.trim();
            if (!skill.isEmpty() && skill.length() > 2 && skill.length() < 50) {
                skills.add(skill);
            }
        }

        return new ArrayList<>(skills);
    }

    /**
     * Extract keywords using NLP.
     */
    private List<String> extractKeywords(CoreDocument document) {
        Set<String> keywords = new HashSet<>();

        // Extract nouns and proper nouns as potential keywords
        document.tokens().forEach(token -> {
            String pos = token.get(edu.stanford.nlp.ling.CoreAnnotations.PartOfSpeechAnnotation.class);
            if (pos != null && (pos.startsWith("NN") || pos.startsWith("NNP"))) {
                String word = token.word().toLowerCase();
                if (word.length() > 3) {
                    keywords.add(word);
                }
            }
        });

        return keywords.stream()
                .limit(50) // Top 50 keywords
                .collect(Collectors.toList());
    }

    /**
     * Calculate ATS (Applicant Tracking System) compatibility scores.
     * Returns scores for different aspects of resume optimization.
     */
    private Map<String, Double> calculateATSScores(Resume resume, String rawText) {
        Map<String, Double> scores = new HashMap<>();

        // 1. Format Score (0-100)
        double formatScore = calculateFormatScore(resume, rawText);
        scores.put("format", formatScore);

        // 2. Content Score (0-100)
        double contentScore = calculateContentScore(resume, rawText);
        scores.put("content", contentScore);

        // 3. Keywords Score (0-100)
        double keywordsScore = calculateKeywordsScore(resume);
        scores.put("keywords", keywordsScore);

        // 4. Structure Score (0-100)
        double structureScore = calculateStructureScore(resume);
        scores.put("structure", structureScore);

        // Overall score (weighted average)
        double overallScore = (formatScore * 0.25) + (contentScore * 0.30) +
                (keywordsScore * 0.25) + (structureScore * 0.20);
        scores.put("overall", overallScore);

        log.debug("ATS Scores - Format: {}, Content: {}, Keywords: {}, Structure: {}, Overall: {}",
                formatScore, contentScore, keywordsScore, structureScore, overallScore);

        return scores;
    }

    /**
     * Calculate format score (clean formatting, no graphics, proper fonts)
     */
    private double calculateFormatScore(Resume resume, String rawText) {
        double score = 100.0;

        // Penalty for special characters that may confuse ATS
        int specialChars = rawText.replaceAll("[a-zA-Z0-9\\s\\-,.'\"()]", "").length();
        if (specialChars > 50) {
            score -= Math.min(30, specialChars * 0.2);
        }

        // Bonus for proper spacing
        if (rawText.contains("\n\n")) {
            score = Math.min(100, score + 5);
        }

        // Check file size (larger files may have images/graphics)
        if (resume.getFileSizeBytes() > 2 * 1024 * 1024) { // > 2MB
            score -= 15;
        }

        return Math.max(0, score);
    }

    /**
     * Calculate content score (achievements, metrics, strong verbs)
     */
    private double calculateContentScore(Resume resume, String rawText) {
        double score = 50.0; // Base score

        String lowerText = rawText.toLowerCase();

        // Check for quantifiable achievements (numbers, percentages)
        Pattern metricsPattern = Pattern.compile("\\d+%|\\$\\d+|\\d+\\+|increased|decreased|improved|reduced");
        Matcher matcher = metricsPattern.matcher(lowerText);
        int metricsCount = 0;
        while (matcher.find()) {
            metricsCount++;
        }
        score += Math.min(25, metricsCount * 3); // Up to +25 points

        // Check for strong action verbs
        Set<String> strongVerbs = Set.of("achieved", "improved", "increased", "developed",
                "created", "led", "managed", "implemented", "designed", "delivered");
        long verbCount = strongVerbs.stream()
                .filter(lowerText::contains)
                .count();
        score += Math.min(15, verbCount * 2); // Up to +15 points

        // Penalty for weak language
        Set<String> weakPhrases = Set.of("responsible for", "duties included", "helped with");
        long weakCount = weakPhrases.stream()
                .filter(lowerText::contains)
                .count();
        score -= weakCount * 5;

        // Penalty for personal pronouns
        if (lowerText.contains(" i ") || lowerText.contains(" my ") || lowerText.contains(" me ")) {
            score -= 10;
        }

        return Math.min(100, Math.max(0, score));
    }

    /**
     * Calculate keywords score (relevant skills and industry terms)
     */
    private double calculateKeywordsScore(Resume resume) {
        double score = 0.0;

        // Score based on number of skills
        int skillsCount = resume.getSkills().size();
        if (skillsCount == 0) {
            return 0.0;
        } else if (skillsCount < 5) {
            score = 30.0;
        } else if (skillsCount < 10) {
            score = 60.0;
        } else if (skillsCount < 15) {
            score = 80.0;
        } else {
            score = 100.0;
        }

        // Bonus for keyword density in text
        int keywordCount = resume.getKeywords().size();
        score += Math.min(20, keywordCount * 0.5);

        return Math.min(100, score);
    }

    /**
     * Calculate structure score (proper sections, dates, contact info)
     */
    private double calculateStructureScore(Resume resume) {
        double score = 0.0;

        // Contact information (20 points)
        if (resume.getContactInfo() != null) {
            if (resume.getContactInfo().getEmail() != null)
                score += 10;
            if (resume.getContactInfo().getPhone() != null)
                score += 5;
            if (resume.getContactInfo().getName() != null)
                score += 5;
        }

        // Required sections (40 points)
        List<String> sections = resume.getSections();
        if (sections.stream().anyMatch(s -> s.toLowerCase().contains("experience")))
            score += 15;
        if (sections.stream().anyMatch(s -> s.toLowerCase().contains("education")))
            score += 15;
        if (sections.stream().anyMatch(s -> s.toLowerCase().contains("skill")))
            score += 10;

        // Experience details (20 points)
        if (!resume.getExperience().isEmpty()) {
            score += 10;
            // Check for dates
            boolean hasDates = resume.getExperience().stream()
                    .anyMatch(exp -> exp.getStartDate() != null);
            if (hasDates)
                score += 10;
        }

        // Education details (10 points)
        if (!resume.getEducation().isEmpty()) {
            score += 10;
        }

        // Professional summary (10 points)
        if (sections.stream().anyMatch(s -> s.toLowerCase().contains("summary") ||
                s.toLowerCase().contains("objective"))) {
            score += 10;
        }

        return Math.min(100, score);
    }

    /**
     * Validate uploaded file.
     */
    public void validateResumeFile(MultipartFile file) throws AiProcessingException {
        if (file == null || file.isEmpty()) {
            throw new AiProcessingException("Resume file is required");
        }

        // Check file size (max 10MB)
        long maxSize = 10 * 1024 * 1024; // 10MB
        if (file.getSize() > maxSize) {
            throw new AiProcessingException("File size exceeds 10MB limit");
        }

        // Check file type
        String contentType = file.getContentType();
        if (contentType == null || !contentType.equals("application/pdf")) {
            throw new AiProcessingException("Only PDF files are supported");
        }

        // Check filename
        String filename = file.getOriginalFilename();
        if (filename == null || !filename.toLowerCase().endsWith(".pdf")) {
            throw new AiProcessingException("Invalid PDF file");
        }
    }
}
