package com.utopiahire.backend.service;

import com.utopiahire.backend.domain.Job;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.io.BufferedReader;
import java.io.FileReader;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

/**
 * Service for parsing the resume dataset (2484 resumes across 24 categories)
 * and extracting valuable insights for job matching.
 */
@Slf4j
@Service
public class DatasetParserService {

    private static final String DATASET_PATH = "C:\\Users\\islem\\OneDrive\\Bureau\\pfe\\TSYP\\archive\\Resume\\Resume.csv";

    private Map<String, List<String>> skillsByCategory = new HashMap<>();
    private Map<String, Integer> categoryCount = new HashMap<>();
    private Set<String> allSkills = new HashSet<>();

    /**
     * Parse the entire resume dataset and extract skills by category
     */
    public void parseDataset() {
        log.info("🔍 Parsing resume dataset from: {}", DATASET_PATH);

        try (BufferedReader reader = new BufferedReader(new FileReader(DATASET_PATH))) {
            String line;
            boolean isHeader = true;
            int count = 0;

            while ((line = reader.readLine()) != null) {
                if (isHeader) {
                    isHeader = false;
                    continue;
                }

                String[] parts = parseCsvLine(line);
                if (parts.length >= 4) {
                    String id = parts[0];
                    String resumeText = parts[1];
                    String category = parts[3];

                    // Extract skills from resume text
                    Set<String> skills = extractSkills(resumeText);

                    // Store by category
                    skillsByCategory.computeIfAbsent(category, k -> new ArrayList<>())
                            .addAll(skills);

                    allSkills.addAll(skills);
                    categoryCount.merge(category, 1, Integer::sum);

                    count++;
                    if (count % 500 == 0) {
                        log.info("Processed {} resumes...", count);
                    }
                }
            }

            log.info("✅ Successfully parsed {} resumes", count);
            log.info("📊 Found {} unique skills across {} categories",
                    allSkills.size(), categoryCount.size());

            // Print top categories
            categoryCount.entrySet().stream()
                    .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
                    .limit(5)
                    .forEach(entry -> log.info("   {} → {} resumes", entry.getKey(), entry.getValue()));

        } catch (Exception e) {
            log.error("Failed to parse dataset: {}", e.getMessage(), e);
        }
    }

    /**
     * Parse CSV line handling quoted fields with commas
     */
    private String[] parseCsvLine(String line) {
        List<String> result = new ArrayList<>();
        boolean inQuotes = false;
        StringBuilder current = new StringBuilder();

        for (int i = 0; i < line.length(); i++) {
            char c = line.charAt(i);

            if (c == '"') {
                inQuotes = !inQuotes;
            } else if (c == ',' && !inQuotes) {
                result.add(current.toString());
                current = new StringBuilder();
            } else {
                current.append(c);
            }
        }
        result.add(current.toString());

        return result.toArray(new String[0]);
    }

    /**
     * Extract technical skills from resume text
     */
    private Set<String> extractSkills(String resumeText) {
        Set<String> skills = new HashSet<>();

        // Common technical skills patterns
        String[] techSkills = {
                // Programming Languages
                "Java", "Python", "JavaScript", "TypeScript", "C\\+\\+", "C#", "PHP", "Ruby",
                "Swift", "Kotlin", "Go", "Rust", "Scala", "R", "MATLAB",

                // Web Technologies
                "React", "Angular", "Vue\\.js", "Node\\.js", "Express", "Django", "Flask",
                "Spring Boot", "Spring", "ASP\\.NET", "Laravel", "Symfony", "Ruby on Rails",

                // Mobile
                "React Native", "Flutter", "iOS", "Android", "Mobile Development",

                // Databases
                "MySQL", "PostgreSQL", "MongoDB", "Oracle", "SQL Server", "Redis",
                "Cassandra", "DynamoDB", "SQLite", "MariaDB",

                // Cloud & DevOps
                "AWS", "Azure", "GCP", "Docker", "Kubernetes", "Jenkins", "CI/CD",
                "Terraform", "Ansible", "GitHub Actions", "GitLab CI",

                // Data & ML
                "Machine Learning", "Deep Learning", "TensorFlow", "PyTorch", "Scikit-learn",
                "Pandas", "NumPy", "Data Science", "Big Data", "Spark", "Hadoop",

                // Tools & Practices
                "Git", "Jira", "Agile", "Scrum", "REST API", "GraphQL", "Microservices",
                "OAuth", "JWT", "Test Driven Development", "Unit Testing"
        };

        String lowerText = resumeText.toLowerCase();

        for (String skill : techSkills) {
            Pattern pattern = Pattern.compile("\\b" + skill.toLowerCase() + "\\b", Pattern.CASE_INSENSITIVE);
            Matcher matcher = pattern.matcher(lowerText);
            if (matcher.find()) {
                skills.add(skill.replaceAll("\\\\", ""));
            }
        }

        return skills;
    }

    /**
     * Get top skills for a specific category
     */
    public List<String> getTopSkillsForCategory(String category, int limit) {
        List<String> categorySkills = skillsByCategory.getOrDefault(category, new ArrayList<>());

        // Count frequency of each skill
        Map<String, Long> skillFrequency = categorySkills.stream()
                .collect(Collectors.groupingBy(s -> s, Collectors.counting()));

        return skillFrequency.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .limit(limit)
                .map(Map.Entry::getKey)
                .collect(Collectors.toList());
    }

    /**
     * Get all unique skills
     */
    public Set<String> getAllSkills() {
        return new HashSet<>(allSkills);
    }

    /**
     * Get category distribution
     */
    public Map<String, Integer> getCategoryDistribution() {
        return new HashMap<>(categoryCount);
    }

    /**
     * Generate realistic job listings based on parsed resume data
     */
    public List<Job> generateJobsFromDataset(int count) {
        List<Job> jobs = new ArrayList<>();

        if (categoryCount.isEmpty()) {
            log.warn("Dataset not parsed yet. Call parseDataset() first.");
            return jobs;
        }

        // Generate jobs for top categories
        List<String> topCategories = categoryCount.entrySet().stream()
                .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
                .limit(count)
                .map(Map.Entry::getKey)
                .collect(Collectors.toList());

        int jobId = 100;
        for (String category : topCategories) {
            List<String> topSkills = getTopSkillsForCategory(category, 8);

            if (!topSkills.isEmpty()) {
                jobs.add(createJobFromCategory(
                        String.format("job-%03d", jobId++),
                        category,
                        topSkills));
            }
        }

        log.info("Generated {} realistic jobs from dataset", jobs.size());
        return jobs;
    }

    /**
     * Create a job listing from category and skills
     */
    private Job createJobFromCategory(String id, String category, List<String> skills) {
        String title = formatCategoryToJobTitle(category);
        String description = generateJobDescription(category, skills);
        String experienceLevel = determineExperienceLevel(skills);
        String salaryRange = determineSalaryRange(category, experienceLevel);

        return Job.builder()
                .id(id)
                .title(title)
                .company(generateCompanyName(category))
                .location(generateLocation())
                .description(description)
                .requiredSkills(skills)
                .experienceLevel(experienceLevel)
                .salaryRange(salaryRange)
                .build();
    }

    private String formatCategoryToJobTitle(String category) {
        Map<String, String> titleMap = Map.ofEntries(
                Map.entry("INFORMATION-TECHNOLOGY", "Senior Software Engineer"),
                Map.entry("BUSINESS-DEVELOPMENT", "Business Development Manager"),
                Map.entry("FINANCE", "Financial Analyst"),
                Map.entry("ENGINEERING", "Software Engineer"),
                Map.entry("ADVOCATE", "Legal Counsel"),
                Map.entry("CHEF", "Executive Chef"),
                Map.entry("ACCOUNTANT", "Senior Accountant"),
                Map.entry("FITNESS", "Fitness Manager"),
                Map.entry("AVIATION", "Aviation Specialist"),
                Map.entry("SALES", "Sales Manager"),
                Map.entry("BANKING", "Banking Professional"),
                Map.entry("CONSULTANT", "Management Consultant"),
                Map.entry("HEALTHCARE", "Healthcare Professional"),
                Map.entry("HR", "HR Manager"),
                Map.entry("DESIGNER", "UX/UI Designer"),
                Map.entry("TEACHER", "Education Specialist"));

        return titleMap.getOrDefault(category,
                capitalizeWords(category.replace("-", " ")));
    }

    private String capitalizeWords(String str) {
        String[] words = str.toLowerCase().split("\\s+");
        StringBuilder result = new StringBuilder();
        for (String word : words) {
            if (word.length() > 0) {
                result.append(Character.toUpperCase(word.charAt(0)))
                        .append(word.substring(1))
                        .append(" ");
            }
        }
        return result.toString().trim();
    }

    private String generateJobDescription(String category, List<String> skills) {
        return String.format(
                "Join our team as a %s! We're looking for talented professionals with expertise in %s. " +
                        "You'll work on challenging projects using cutting-edge technologies and collaborate with a dynamic team.",
                formatCategoryToJobTitle(category),
                skills.stream().limit(5).collect(Collectors.joining(", ")));
    }

    private String determineExperienceLevel(List<String> skills) {
        int skillCount = skills.size();
        if (skillCount >= 7)
            return "Senior";
        if (skillCount >= 4)
            return "Mid-Level";
        return "Entry-Level";
    }

    private String determineSalaryRange(String category, String level) {
        int base = level.equals("Senior") ? 120000 : level.equals("Mid-Level") ? 80000 : 50000;

        if (category.contains("TECHNOLOGY") || category.contains("ENGINEERING")) {
            base += 20000;
        }

        return String.format("$%,d - $%,d", base, base + 40000);
    }

    private String generateCompanyName(String category) {
        String[] prefixes = { "Tech", "Global", "Innovation", "Digital", "Advanced", "Premier" };
        String[] suffixes = { "Solutions", "Systems", "Group", "Corp", "Inc", "Partners" };

        Random random = new Random(category.hashCode());
        return prefixes[random.nextInt(prefixes.length)] + " " +
                suffixes[random.nextInt(suffixes.length)];
    }

    private String generateLocation() {
        String[] locations = {
                "Remote", "New York, NY", "San Francisco, CA", "Seattle, WA",
                "Austin, TX", "Boston, MA", "Chicago, IL", "Los Angeles, CA"
        };
        return locations[new Random().nextInt(locations.length)];
    }
}
