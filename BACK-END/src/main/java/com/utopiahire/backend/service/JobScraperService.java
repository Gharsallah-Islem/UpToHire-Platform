package com.utopiahire.backend.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.utopiahire.backend.domain.Job;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Service for scraping real job postings from multiple sources
 * Sources: JSearch API (LinkedIn, Indeed, Glassdoor, etc.)
 */
@Service
@Slf4j
public class JobScraperService {

    @Value("${rapidapi.key:}")
    private String rapidApiKey;

    private static final String JSEARCH_API_BASE = "https://jsearch.p.rapidapi.com";
    private static final String JSEARCH_HOST = "jsearch.p.rapidapi.com";

    private final HttpClient httpClient;
    private final ObjectMapper objectMapper;

    // Cache to avoid hitting API limits
    private final Map<String, List<Job>> jobCache = new HashMap<>();
    private final Map<String, Long> cacheTimestamps = new HashMap<>();
    private static final long CACHE_DURATION_MS = 60000; // 1 minute (for testing - increase to 3600000 for production)

    public JobScraperService(ObjectMapper objectMapper) {
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(30))
                .build();
        this.objectMapper = objectMapper;
    }

    /**
     * Search for jobs based on user profile (skills, experience, location)
     * 
     * @param skills          List of user skills
     * @param jobTitle        Desired job title or role
     * @param location        Job location (city, country)
     * @param experienceLevel Entry/Mid/Senior
     * @param limit           Maximum number of jobs to return
     * @return List of scraped jobs
     */
    public List<Job> searchJobs(
            List<String> skills,
            String jobTitle,
            String location,
            String experienceLevel,
            int limit) {

        log.info("═══════════════════════════════════════════════════════");
        log.info("🔍 JOB SCRAPER CALLED!");
        log.info("   Title: '{}'", jobTitle);
        log.info("   Location: '{}'", location);
        log.info("   Skills: {}", skills);
        log.info("   Experience Level: '{}'", experienceLevel);
        log.info("   Limit: {}", limit);
        log.info("═══════════════════════════════════════════════════════");

        // Check cache first (DISABLED FOR TESTING - ALWAYS FETCH FRESH)
        String cacheKey = generateCacheKey(jobTitle, location, experienceLevel);
        boolean useCacheForTesting = false; // Set to true to enable caching
        
        if (useCacheForTesting && isCacheValid(cacheKey)) {
            log.warn("📦 CACHE HIT - Returning cached jobs for: {} (cached {} jobs)",
                    cacheKey, jobCache.get(cacheKey).size());
            log.warn("   ⏰ Cache age: {} minutes",
                    (System.currentTimeMillis() - cacheTimestamps.get(cacheKey)) / 60000);
            return jobCache.get(cacheKey).stream().limit(limit).collect(Collectors.toList());
        } else {
            log.info("🔄 FETCHING FRESH JOBS from JSearch API for: {}", cacheKey);
        }

        List<Job> allJobs = new ArrayList<>();

        try {
            // Check if RapidAPI key is configured
            if (rapidApiKey == null || rapidApiKey.isEmpty() ||
                    rapidApiKey.equals("your-rapidapi-key-here")) {
                log.error("❌❌❌ RapidAPI key NOT configured! Falling back to empty list.");
                log.error("   Please configure 'rapidapi.key' in application.properties");
                log.error("   Get your key at: https://rapidapi.com/rockapis-rockapis-default/api/jsearch");
                return new ArrayList<>(); // Return empty list to force local jobs only
            }

            log.info("✅ RapidAPI key is configured: {}...{} (length: {})",
                    rapidApiKey.substring(0, Math.min(8, rapidApiKey.length())),
                    rapidApiKey.length() > 4 ? rapidApiKey.substring(rapidApiKey.length() - 4) : "",
                    rapidApiKey.length());

            // Build search query from job title and top skills
            String searchQuery = buildSearchQuery(jobTitle, skills);

            // Fetch jobs from JSearch API
            log.info("🌐 Calling JSearch API with query: '{}', location: '{}'", searchQuery, location);
            List<Job> fetchedJobs = fetchJobsFromJSearch(searchQuery, location, limit);
            log.info("📥 Received {} jobs from JSearch API", fetchedJobs.size());

            if (fetchedJobs.isEmpty()) {
                log.warn("⚠️ JSearch API returned 0 jobs! This might indicate:");
                log.warn("   1. API key is invalid or expired");
                log.warn("   2. API quota exceeded");
                log.warn("   3. No jobs found for this query");
                log.warn("   Returning empty list - OrchestrationService will use local jobs only");
                return new ArrayList<>();
            }

            // Filter and enrich jobs based on user profile
            allJobs = enrichAndFilterJobs(fetchedJobs, skills, experienceLevel);
            log.info("✨ Enriched and filtered to {} relevant jobs", allJobs.size());

            // Cache the results
            jobCache.put(cacheKey, allJobs);
            cacheTimestamps.put(cacheKey, System.currentTimeMillis());

            log.info("✅ Successfully scraped {} jobs for profile", allJobs.size());

        } catch (Exception e) {
            log.error("❌❌❌ CRITICAL ERROR scraping jobs: {}", e.getMessage());
            log.error("   Exception type: {}", e.getClass().getName());
            log.error("   Full stack trace:");
            e.printStackTrace();
            
            // Log the cause if available
            if (e.getCause() != null) {
                log.error("   Caused by: {}", e.getCause().getMessage());
                e.getCause().printStackTrace();
            }
            
            // Return empty list - OrchestrationService will use local jobs
            log.error("   ⚠️ Returning empty list - will use local CSV jobs only");
            return new ArrayList<>();
        }

        return allJobs.stream().limit(limit).collect(Collectors.toList());
    }

    /**
     * Fetch jobs from JSearch API (aggregates LinkedIn, Indeed, Glassdoor, etc.)
     */
    private List<Job> fetchJobsFromJSearch(String query, String location, int limit) {
        try {
            log.info("🌐 Fetching jobs from JSearch API: query='{}', location='{}'", query, location);

            // Build API request URL
            // Note: JSearch works better with simple queries
            String url = String.format(
                    "%s/search?query=%s&page=1&num_pages=1",
                    JSEARCH_API_BASE,
                    URLEncoder.encode(query, "UTF-8"));

            // Add location if provided and not "Remote"
            // "Remote" doesn't work well with JSearch - better to search globally
            if (location != null && !location.isEmpty() && 
                !location.equalsIgnoreCase("Remote") && 
                !location.equalsIgnoreCase("Anywhere")) {
                url += "&location=" + URLEncoder.encode(location, "UTF-8");
            } else {
                // For remote jobs, don't specify location - search globally
                log.info("   🌍 Searching globally (no location filter) for better results");
            }

            // Create HTTP request
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .timeout(Duration.ofSeconds(30))
                    .header("X-RapidAPI-Key", rapidApiKey)
                    .header("X-RapidAPI-Host", JSEARCH_HOST)
                    .GET()
                    .build();

            // Send request
            HttpResponse<String> response = httpClient.send(request,
                    HttpResponse.BodyHandlers.ofString());

            log.info("📡 JSearch API Response Status: {}", response.statusCode());
            
            if (response.statusCode() == 200) {
                log.info("✅ JSearch API call successful, parsing response...");
                
                // Log first 500 chars of response for debugging
                String responseBody = response.body();
                log.info("📦 Response preview (first 500 chars): {}", 
                    responseBody.length() > 500 ? responseBody.substring(0, 500) + "..." : responseBody);
                
                List<Job> parsedJobs = parseJSearchResponse(responseBody);
                log.info("📊 Parsed {} jobs from response", parsedJobs.size());
                
                if (parsedJobs.isEmpty()) {
                    log.error("❌ Response contained 0 jobs! Full response: {}", responseBody);
                }
                
                return parsedJobs;
            } else if (response.statusCode() == 401 || response.statusCode() == 403) {
                log.error("❌❌❌ JSearch API AUTHENTICATION FAILED!");
                log.error("   Status: {}", response.statusCode());
                log.error("   Response: {}", response.body());
                log.error("   Your API key might be invalid or expired");
                log.error("   Get a new key at: https://rapidapi.com/rockapis-rockapis-default/api/jsearch");
                throw new RuntimeException("API authentication failed - check your RapidAPI key");
            } else {
                log.error("❌ JSearch API returned status {}", response.statusCode());
                log.error("   Response body: {}", response.body());
                throw new RuntimeException("API request failed: " + response.statusCode());
            }

        } catch (Exception e) {
            log.error("❌ Error fetching jobs from JSearch: {}", e.getMessage());
            throw new RuntimeException("Failed to fetch jobs", e);
        }
    }

    /**
     * Parse JSearch API response and convert to Job objects
     */
    private List<Job> parseJSearchResponse(String responseBody) {
        List<Job> jobs = new ArrayList<>();

        try {
            JsonNode root = objectMapper.readTree(responseBody);
            JsonNode dataNode = root.path("data");

            if (!dataNode.isArray()) {
                log.warn("⚠️ JSearch response has no data array");
                return jobs;
            }

            for (JsonNode jobNode : dataNode) {
                try {
                    Job job = parseJobNode(jobNode);
                    jobs.add(job);
                } catch (Exception e) {
                    log.warn("⚠️ Failed to parse job: {}", e.getMessage());
                }
            }

            log.info("📊 Parsed {} jobs from JSearch response", jobs.size());

        } catch (Exception e) {
            log.error("❌ Error parsing JSearch response: {}", e.getMessage());
        }

        return jobs;
    }

    /**
     * Parse individual job node from JSearch response
     */
    private Job parseJobNode(JsonNode jobNode) {
        Job job = new Job();

        // Basic info
        String jobId = jobNode.path("job_id").asText();
        job.setJobId(jobId);
        job.setId(jobId); // Frontend expects "id" field
        job.setTitle(jobNode.path("job_title").asText());
        job.setCompany(jobNode.path("employer_name").asText());
        
        // Location (handle missing city/country gracefully)
        String city = jobNode.path("job_city").asText("");
        String country = jobNode.path("job_country").asText("");
        String state = jobNode.path("job_state").asText("");
        
        if (!city.isEmpty() && !country.isEmpty()) {
            job.setLocation(city + ", " + country);
        } else if (!city.isEmpty() && !state.isEmpty()) {
            job.setLocation(city + ", " + state);
        } else if (!city.isEmpty()) {
            job.setLocation(city);
        } else if (!country.isEmpty()) {
            job.setLocation(country);
        } else {
            job.setLocation("Remote");
        }

        // Description
        job.setDescription(jobNode.path("job_description").asText());

        // Employment type
        String employmentType = jobNode.path("job_employment_type").asText();
        job.setType(mapEmploymentType(employmentType));

        // Salary (if available)
        String minSalary = jobNode.path("job_min_salary").asText();
        String maxSalary = jobNode.path("job_max_salary").asText();
        if (!minSalary.isEmpty() && !maxSalary.isEmpty()) {
            job.setSalary(String.format("$%s - $%s", minSalary, maxSalary));
        }

        // Application link
        job.setApplicationUrl(jobNode.path("job_apply_link").asText());

        // Posted date
        String postedAt = jobNode.path("job_posted_at_datetime_utc").asText();
        job.setPostedDate(postedAt);

        // Extract required skills from description
        job.setRequiredSkills(extractSkillsFromDescription(job.getDescription()));

        // Experience level (inferred from title/description)
        job.setExperienceLevel(inferExperienceLevel(job.getTitle(), job.getDescription()));

        // Source (LinkedIn, Indeed, Glassdoor, etc.)
        job.setSource(jobNode.path("job_publisher").asText());

        return job;
    }

    /**
     * Extract skills from job description using keyword matching
     */
    private List<String> extractSkillsFromDescription(String description) {
        List<String> skills = new ArrayList<>();

        // Common technical skills to look for
        String[] commonSkills = {
                "Java", "Python", "JavaScript", "TypeScript", "React", "Angular", "Vue",
                "Node.js", "Spring", "Django", "Flask", "Express",
                "SQL", "MongoDB", "PostgreSQL", "MySQL", "Redis",
                "Docker", "Kubernetes", "AWS", "Azure", "GCP",
                "Git", "CI/CD", "Jenkins", "Terraform",
                "REST API", "GraphQL", "Microservices",
                "HTML", "CSS", "Sass", "Bootstrap", "Tailwind",
                "Machine Learning", "AI", "TensorFlow", "PyTorch",
                "Agile", "Scrum", "DevOps"
        };

        String descLower = description.toLowerCase();
        for (String skill : commonSkills) {
            if (descLower.contains(skill.toLowerCase())) {
                skills.add(skill);
            }
        }

        return skills;
    }

    /**
     * Infer experience level from job title and description
     */
    private String inferExperienceLevel(String title, String description) {
        String combined = (title + " " + description).toLowerCase();

        if (combined.contains("senior") || combined.contains("lead") ||
                combined.contains("principal") || combined.contains("architect")) {
            return "Senior";
        } else if (combined.contains("junior") || combined.contains("entry") ||
                combined.contains("graduate") || combined.contains("intern")) {
            return "Entry";
        } else {
            return "Mid";
        }
    }

    /**
     * Map JSearch employment type to our format
     */
    private String mapEmploymentType(String jsearchType) {
        switch (jsearchType.toUpperCase()) {
            case "FULLTIME":
                return "Full-time";
            case "PARTTIME":
                return "Part-time";
            case "CONTRACTOR":
                return "Contract";
            case "INTERN":
                return "Internship";
            default:
                return "Full-time";
        }
    }

    /**
     * Build search query from job title and skills
     * Keep it simple - JSearch works better with broad queries
     */
    private String buildSearchQuery(String jobTitle, List<String> skills) {
        // Use ONLY the job title for better results
        // Adding too many skills makes the query too specific
        if (jobTitle != null && !jobTitle.isEmpty()) {
            return jobTitle;
        }
        
        // Fallback to generic developer role
        return "Software Developer";
    }

    /**
     * Enrich and filter jobs based on user profile
     */
    private List<Job> enrichAndFilterJobs(
            List<Job> jobs,
            List<String> userSkills,
            String experienceLevel) {

        return jobs.stream()
                .filter(job -> job.getTitle() != null && !job.getTitle().isEmpty())
                .filter(job -> job.getDescription() != null && !job.getDescription().isEmpty())
                .peek(job -> {
                    // Calculate match score based on skills
                    double matchScore = calculateMatchScore(job, userSkills);
                    job.setMatchScore(matchScore);
                })
                .sorted(Comparator.comparingDouble(Job::getMatchScore).reversed())
                .collect(Collectors.toList());
    }

    /**
     * Calculate how well a job matches user skills
     */
    private double calculateMatchScore(Job job, List<String> userSkills) {
        if (userSkills == null || userSkills.isEmpty()) {
            return 50.0; // Default score
        }

        List<String> jobSkills = job.getRequiredSkills();
        if (jobSkills == null || jobSkills.isEmpty()) {
            return 50.0;
        }

        // Count matching skills
        long matchingSkills = userSkills.stream()
                .filter(skill -> jobSkills.stream()
                        .anyMatch(jobSkill -> jobSkill.equalsIgnoreCase(skill)))
                .count();

        // Calculate percentage match
        double matchPercentage = (double) matchingSkills / Math.max(jobSkills.size(), userSkills.size());
        return matchPercentage * 100.0;
    }

    /**
     * Generate cache key for job search
     */
    private String generateCacheKey(String jobTitle, String location, String experienceLevel) {
        return String.format("%s_%s_%s",
                jobTitle != null ? jobTitle : "any",
                location != null ? location : "any",
                experienceLevel != null ? experienceLevel : "any");
    }

    /**
     * Check if cache is still valid
     */
    private boolean isCacheValid(String cacheKey) {
        if (!jobCache.containsKey(cacheKey)) {
            return false;
        }

        Long timestamp = cacheTimestamps.get(cacheKey);
        if (timestamp == null) {
            return false;
        }

        return (System.currentTimeMillis() - timestamp) < CACHE_DURATION_MS;
    }

    /**
     * Get sample jobs as fallback when API is not configured
     */
    private List<Job> getSampleJobs(String jobTitle, List<String> skills, int limit) {
        log.info("📦 Returning sample jobs (API not configured)");

        // This will use the existing sample jobs from JobService
        // In production, you'd return an empty list or cached jobs
        return new ArrayList<>();
    }

    /**
     * Clear job cache
     */
    public void clearCache() {
        jobCache.clear();
        cacheTimestamps.clear();
        log.info("🗑️ Job cache cleared");
    }

    /**
     * Get cache status for debugging
     */
    public Map<String, Object> getCacheStatus() {
        Map<String, Object> status = new HashMap<>();
        status.put("cacheSize", jobCache.size());
        status.put("cacheDurationMinutes", CACHE_DURATION_MS / 60000);

        List<Map<String, Object>> cacheEntries = new ArrayList<>();
        for (String key : jobCache.keySet()) {
            Map<String, Object> entry = new HashMap<>();
            entry.put("key", key);
            entry.put("jobCount", jobCache.get(key).size());

            Long timestamp = cacheTimestamps.get(key);
            if (timestamp != null) {
                long ageMinutes = (System.currentTimeMillis() - timestamp) / 60000;
                entry.put("ageMinutes", ageMinutes);
                entry.put("valid", ageMinutes < (CACHE_DURATION_MS / 60000));
            }

            cacheEntries.add(entry);
        }

        status.put("entries", cacheEntries);
        return status;
    }
}
