package com.utopiahire.backend.service;

import com.utopiahire.backend.domain.Job;
import com.utopiahire.backend.util.CsvLoader;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Service for managing job listings.
 * Now enhanced with 2484 real resumes from the dataset!
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class JobService {

    private final DatasetParserService datasetParserService;
    private List<Job> jobs = new ArrayList<>();

    @PostConstruct
    public void initialize() {
        log.info("🚀 Initializing job database with dataset...");

        try {
            // Parse the 2484 resume dataset
            datasetParserService.parseDataset();

            // Load sample jobs first
            loadSampleJobs();

            // Generate jobs from dataset (20 jobs from top categories)
            List<Job> datasetJobs = datasetParserService.generateJobsFromDataset(20);
            jobs.addAll(datasetJobs);

            log.info("✅ Loaded {} jobs ({} sample + {} from dataset)",
                    jobs.size(), jobs.size() - datasetJobs.size(), datasetJobs.size());
            log.info("📊 Dataset insights:");
            log.info("   Total unique skills: {}", datasetParserService.getAllSkills().size());
            log.info("   Categories: {}", datasetParserService.getCategoryDistribution().size());

        } catch (Exception e) {
            log.error("Failed to load jobs: {}", e.getMessage());
            // Fallback to sample jobs only
            if (jobs.isEmpty()) {
                loadSampleJobs();
                log.warn("Using sample jobs only due to dataset error");
            }
        }
    }

    /**
     * Get all jobs.
     */
    public List<Job> getAllJobs() {
        return new ArrayList<>(jobs);
    }

    /**
     * Get job by ID.
     */
    public Job getJobById(String jobId) {
        return jobs.stream()
                .filter(job -> job.getId().equals(jobId))
                .findFirst()
                .orElse(null);
    }

    /**
     * Get jobs filtered by criteria.
     */
    public List<Job> getJobs(String location, String experienceLevel, List<String> skills) {
        return jobs.stream()
                .filter(job -> location == null || job.getLocation().toLowerCase().contains(location.toLowerCase()))
                .filter(job -> experienceLevel == null || job.getExperienceLevel().equalsIgnoreCase(experienceLevel))
                .filter(job -> skills == null || skills.isEmpty() ||
                        job.getRequiredSkills().stream()
                                .anyMatch(skill -> skills.stream().anyMatch(s -> s.equalsIgnoreCase(skill))))
                .collect(Collectors.toList());
    }

    /**
     * Load sample jobs for testing.
     */
    private void loadSampleJobs() {
        DateTimeFormatter formatter = DateTimeFormatter.ISO_DATE_TIME;

        jobs.add(Job.builder()
                .id("job-001")
                .title("Senior Java Developer")
                .company("Tech Solutions Inc")
                .location("Remote")
                .description("We are looking for an experienced Java developer to join our team. " +
                        "You will work on building scalable microservices and cloud-native applications.")
                .requiredSkills(Arrays.asList("Java", "Spring Boot", "Microservices", "AWS", "Docker", "Kubernetes"))
                .experienceLevel("Senior")
                .salaryRange("$100,000 - $140,000")
                .postedDate(LocalDateTime.now().minusDays(2).format(formatter))
                .build());

        jobs.add(Job.builder()
                .id("job-002")
                .title("Full Stack Developer")
                .company("StartupXYZ")
                .location("San Francisco, CA")
                .description("Join our fast-growing startup! Build modern web applications using React and Node.js. " +
                        "Work on both frontend and backend development.")
                .requiredSkills(Arrays.asList("JavaScript", "React", "Node.js", "MongoDB", "REST API", "Git"))
                .experienceLevel("Mid-Level")
                .salaryRange("$90,000 - $120,000")
                .postedDate(LocalDateTime.now().minusDays(5).format(formatter))
                .build());

        jobs.add(Job.builder()
                .id("job-003")
                .title("Python Data Engineer")
                .company("DataCorp")
                .location("New York, NY")
                .description(
                        "Build data pipelines and ETL processes. Work with big data technologies and cloud platforms.")
                .requiredSkills(Arrays.asList("Python", "Apache Spark", "SQL", "AWS", "Data Modeling", "ETL"))
                .experienceLevel("Mid-Level")
                .salaryRange("$95,000 - $130,000")
                .postedDate(LocalDateTime.now().minusDays(1).format(formatter))
                .build());

        jobs.add(Job.builder()
                .id("job-004")
                .title("DevOps Engineer")
                .company("CloudNative Solutions")
                .location("Remote")
                .description(
                        "Manage cloud infrastructure and CI/CD pipelines. Expertise in Kubernetes and Docker required.")
                .requiredSkills(Arrays.asList("Kubernetes", "Docker", "AWS", "Terraform", "Jenkins", "Python"))
                .experienceLevel("Senior")
                .salaryRange("$110,000 - $150,000")
                .postedDate(LocalDateTime.now().minusDays(7).format(formatter))
                .build());

        jobs.add(Job.builder()
                .id("job-005")
                .title("Frontend Developer")
                .company("WebDesign Pro")
                .location("Austin, TX")
                .description("Create beautiful, responsive user interfaces. Work with modern frontend frameworks.")
                .requiredSkills(Arrays.asList("React", "TypeScript", "CSS", "HTML", "JavaScript", "Redux"))
                .experienceLevel("Junior")
                .salaryRange("$70,000 - $90,000")
                .postedDate(LocalDateTime.now().minusDays(3).format(formatter))
                .build());

        jobs.add(Job.builder()
                .id("job-006")
                .title("Machine Learning Engineer")
                .company("AI Innovations")
                .location("Remote")
                .description(
                        "Build and deploy machine learning models. Experience with deep learning frameworks required.")
                .requiredSkills(
                        Arrays.asList("Python", "TensorFlow", "PyTorch", "Machine Learning", "Deep Learning", "NLP"))
                .experienceLevel("Senior")
                .salaryRange("$120,000 - $160,000")
                .build());

        jobs.add(Job.builder()
                .id("job-007")
                .title("Backend Developer")
                .company("Enterprise Systems")
                .location("Chicago, IL")
                .description("Develop RESTful APIs and microservices. Strong database and backend experience needed.")
                .requiredSkills(Arrays.asList("Java", "Spring Boot", "PostgreSQL", "REST API", "Microservices", "Git"))
                .experienceLevel("Mid-Level")
                .salaryRange("$85,000 - $115,000")
                .build());

        jobs.add(Job.builder()
                .id("job-008")
                .title("Mobile App Developer")
                .company("MobileFirst Inc")
                .location("Seattle, WA")
                .description("Build native mobile applications for iOS and Android. React Native experience preferred.")
                .requiredSkills(
                        Arrays.asList("React Native", "JavaScript", "Mobile Development", "iOS", "Android", "Firebase"))
                .experienceLevel("Mid-Level")
                .salaryRange("$90,000 - $125,000")
                .build());

        jobs.add(Job.builder()
                .id("job-009")
                .title("Cloud Architect")
                .company("Global Tech")
                .location("Remote")
                .description("Design and implement cloud infrastructure solutions. Multi-cloud experience required.")
                .requiredSkills(
                        Arrays.asList("AWS", "Azure", "Cloud Architecture", "Kubernetes", "Terraform", "Security"))
                .experienceLevel("Senior")
                .salaryRange("$130,000 - $170,000")
                .build());

        jobs.add(Job.builder()
                .id("job-010")
                .title("Software Engineer Intern")
                .company("Learn & Code Academy")
                .location("Boston, MA")
                .description(
                        "Learn software development in a supportive environment. Perfect for students and recent graduates.")
                .requiredSkills(Arrays.asList("Programming", "Git", "Problem Solving", "Communication"))
                .experienceLevel("Entry-Level")
                .salaryRange("$20 - $25 per hour")
                .build());

        jobs.add(Job.builder()
                .id("job-011")
                .title("Full Stack Mobile & Web Developer")
                .company("Innovation Labs Tunisia")
                .location("Remote / Tunis, Tunisia")
                .description(
                        "Exciting opportunity for a talented developer with expertise in modern web and mobile technologies. "
                                +
                                "Build innovative e-commerce platforms using Symfony and PHP 8.2 for backend services with Doctrine ORM and MySQL. "
                                +
                                "Develop cross-platform mobile applications using React Native and JavaScript/TypeScript. "
                                +
                                "Create trading platforms with Angular and integrate real-time data visualization using Chart.js. "
                                +
                                "Work with Spring Boot microservices and REST APIs secured with JWT and OAuth2. " +
                                "Implement payment processing with Stripe webhooks and build AI-powered chatbots. " +
                                "Experience with machine learning using TensorFlow and Python is highly valued. " +
                                "Strong knowledge of UML, MVC architecture, and modern development practices required. "
                                +
                                "Fluency in Arabic, French, and English is a plus.")
                .requiredSkills(Arrays.asList(
                        "React Native", "JavaScript", "TypeScript", "React", "Angular",
                        "PHP", "Symfony", "Spring Boot", "Java", "Python",
                        "MySQL", "Doctrine ORM", "REST API", "JWT", "OAuth2",
                        "Stripe", "TensorFlow", "Machine Learning", "Chart.js",
                        "Mobile Development", "E-Commerce", "Microservices",
                        "UML", "MVC Architecture", "Git"))
                .experienceLevel("Mid-Level")
                .salaryRange("$45,000 - $65,000")
                .build());
    }

    /**
     * Add a new job (for admin).
     */
    public Job addJob(Job job) {
        // Generate ID if not provided
        if (job.getId() == null || job.getId().isEmpty()) {
            job.setId("job-" + System.currentTimeMillis());
        }

        jobs.add(job);
        log.info("Job added: {} - {}", job.getId(), job.getTitle());
        return job;
    }

    /**
     * Update existing job (for admin).
     */
    public Job updateJob(Job job) {
        // Remove old version
        jobs.removeIf(j -> j.getId().equals(job.getId()));

        // Add updated version
        jobs.add(job);
        log.info("Job updated: {} - {}", job.getId(), job.getTitle());
        return job;
    }

    /**
     * Delete job (for admin).
     */
    public void deleteJob(String jobId) {
        boolean removed = jobs.removeIf(j -> j.getId().equals(jobId));
        if (removed) {
            log.info("Job deleted: {}", jobId);
        } else {
            log.warn("Job not found for deletion: {}", jobId);
        }
    }
}
