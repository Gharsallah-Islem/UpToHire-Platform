package com.utopiahire.backend.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.utopiahire.backend.model.DigitalFootprint;
import com.utopiahire.backend.model.DigitalFootprint.Repository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class FootprintService {

    private final ObjectMapper objectMapper;
    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    @Value("${github.api.token:}")
    private String githubToken;

    @Value("${rapidapi.key:}")
    private String rapidApiKey;

    private static final String GITHUB_API_BASE = "https://api.github.com";
    private static final String RAPIDAPI_LINKEDIN_BASE = "https://linkedin-data-api.p.rapidapi.com";

    /**
     * Analyze digital footprint from GitHub username
     */
    public DigitalFootprint analyzeGitHubFootprint(String githubUsername) {
        log.info("🔍 Analyzing GitHub footprint for: {}", githubUsername);

        try {
            DigitalFootprint.DigitalFootprintBuilder builder = DigitalFootprint.builder()
                    .githubUsername(githubUsername)
                    .lastUpdated(System.currentTimeMillis());

            // Fetch user profile
            JsonNode userProfile = fetchGitHubAPI("/users/" + githubUsername);
            if (userProfile == null) {
                return builder.status("FAILED")
                        .errorMessage("User not found")
                        .build();
            }

            // Extract basic info
            int publicRepos = userProfile.path("public_repos").asInt(0);
            builder.totalRepositories(publicRepos);

            // Fetch repositories
            List<Repository> repositories = fetchUserRepositories(githubUsername);
            builder.repositories(repositories);

            // Calculate statistics
            int totalStars = repositories.stream()
                    .mapToInt(Repository::getStars)
                    .sum();
            int totalForks = repositories.stream()
                    .mapToInt(Repository::getForks)
                    .sum();

            builder.totalStars(totalStars);
            builder.totalForks(totalForks);

            // Extract language statistics
            Map<String, Integer> languageStats = calculateLanguageStats(repositories);
            builder.languageStats(languageStats);
            builder.primaryLanguages(languageStats); // Frontend compatibility

            // Extract top skills from repositories
            List<String> topSkills = extractSkillsFromRepos(repositories, languageStats);
            builder.topSkills(topSkills);

            // Calculate scores
            double activityScore = calculateActivityScore(publicRepos, repositories);
            double diversityScore = calculateDiversityScore(languageStats);
            double impactScore = calculateImpactScore(totalStars, totalForks);
            double overallScore = (activityScore * 0.3) + (diversityScore * 0.3) + (impactScore * 0.4);

            builder.activityScore(activityScore);
            builder.diversityScore(diversityScore);
            builder.impactScore(impactScore);
            builder.overallFootprintScore(overallScore);
            builder.overallScore(overallScore); // Frontend compatibility
            builder.status("SUCCESS");

            log.info("✅ GitHub footprint analyzed: {} repos, {} stars, {}/100 score",
                    publicRepos, totalStars, String.format("%.1f", overallScore));

            return builder.build();

        } catch (Exception e) {
            log.error("❌ Failed to analyze GitHub footprint: {}", e.getMessage());
            return DigitalFootprint.builder()
                    .githubUsername(githubUsername)
                    .status("FAILED")
                    .errorMessage(e.getMessage())
                    .lastUpdated(System.currentTimeMillis())
                    .build();
        }
    }

    /**
     * Fetch data from GitHub API
     */
    private JsonNode fetchGitHubAPI(String endpoint) {
        try {
            HttpRequest.Builder requestBuilder = HttpRequest.newBuilder()
                    .uri(URI.create(GITHUB_API_BASE + endpoint))
                    .timeout(Duration.ofSeconds(10))
                    .header("Accept", "application/vnd.github+json");

            // Add token if available (increases rate limit)
            if (githubToken != null && !githubToken.isEmpty()) {
                requestBuilder.header("Authorization", "Bearer " + githubToken);
            }

            HttpRequest request = requestBuilder.GET().build();
            HttpResponse<String> response = httpClient.send(request,
                    HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() == 200) {
                return objectMapper.readTree(response.body());
            } else if (response.statusCode() == 404) {
                log.warn("GitHub API 404: {}", endpoint);
                return null;
            } else {
                log.warn("GitHub API returned {}: {}", response.statusCode(), endpoint);
                return null;
            }
        } catch (Exception e) {
            log.error("Error fetching GitHub API {}: {}", endpoint, e.getMessage());
            return null;
        }
    }

    /**
     * Fetch user repositories
     */
    private List<Repository> fetchUserRepositories(String username) {
        List<Repository> repositories = new ArrayList<>();

        try {
            JsonNode reposNode = fetchGitHubAPI("/users/" + username + "/repos?per_page=100&sort=updated");
            if (reposNode != null && reposNode.isArray()) {
                for (JsonNode repoNode : reposNode) {
                    Repository repo = Repository.builder()
                            .name(repoNode.path("name").asText())
                            .description(repoNode.path("description").asText(""))
                            .language(repoNode.path("language").asText("Unknown"))
                            .stars(repoNode.path("stargazers_count").asInt(0))
                            .forks(repoNode.path("forks_count").asInt(0))
                            .url(repoNode.path("html_url").asText())
                            .isForked(repoNode.path("fork").asBoolean(false))
                            .lastUpdated(System.currentTimeMillis())
                            .build();
                    repositories.add(repo);
                }
            }
        } catch (Exception e) {
            log.error("Error fetching repositories: {}", e.getMessage());
        }

        return repositories;
    }

    /**
     * Calculate language statistics from repositories
     */
    private Map<String, Integer> calculateLanguageStats(List<Repository> repositories) {
        Map<String, Integer> stats = new HashMap<>();

        for (Repository repo : repositories) {
            if (!repo.isForked() && repo.getLanguage() != null && !repo.getLanguage().equals("Unknown")) {
                stats.merge(repo.getLanguage(), 1, Integer::sum);
            }
        }

        return stats.entrySet().stream()
                .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
                .collect(Collectors.toMap(
                        Map.Entry::getKey,
                        Map.Entry::getValue,
                        (e1, e2) -> e1,
                        LinkedHashMap::new));
    }

    /**
     * Extract skills from repository names, descriptions, and languages
     */
    private List<String> extractSkillsFromRepos(List<Repository> repositories, Map<String, Integer> languageStats) {
        Set<String> skills = new HashSet<>();

        // Add programming languages
        skills.addAll(languageStats.keySet());

        // Extract from repo names and descriptions
        String[] techKeywords = {
                "react", "angular", "vue", "spring", "django", "flask", "node", "express",
                "docker", "kubernetes", "aws", "azure", "gcp", "tensorflow", "pytorch",
                "mongodb", "postgresql", "mysql", "redis", "kafka", "elasticsearch",
                "microservices", "api", "rest", "graphql", "machine-learning", "ai",
                "blockchain", "ethereum", "web3", "mobile", "android", "ios", "flutter"
        };

        for (Repository repo : repositories) {
            String combined = (repo.getName() + " " + repo.getDescription()).toLowerCase();
            for (String keyword : techKeywords) {
                if (combined.contains(keyword)) {
                    skills.add(keyword.substring(0, 1).toUpperCase() + keyword.substring(1));
                }
            }
        }

        return new ArrayList<>(skills);
    }

    /**
     * Calculate activity score (0-100) based on number of repos and recency
     */
    private double calculateActivityScore(int totalRepos, List<Repository> repositories) {
        // Base score from repository count
        double baseScore = Math.min(100, totalRepos * 2.5);

        // Bonus for non-forked repos
        long originalRepos = repositories.stream()
                .filter(r -> !r.isForked())
                .count();
        double originalBonus = (originalRepos / (double) Math.max(1, totalRepos)) * 20;

        return Math.min(100, baseScore + originalBonus);
    }

    /**
     * Calculate diversity score (0-100) based on language variety
     */
    private double calculateDiversityScore(Map<String, Integer> languageStats) {
        if (languageStats.isEmpty()) {
            return 0;
        }

        // More languages = higher score
        int languageCount = languageStats.size();
        double baseScore = Math.min(80, languageCount * 15);

        // Bonus for balanced distribution (no single language dominates)
        int totalProjects = languageStats.values().stream().mapToInt(Integer::intValue).sum();
        double maxPercentage = languageStats.values().stream()
                .mapToDouble(count -> (count * 100.0) / totalProjects)
                .max()
                .orElse(100);

        double balanceBonus = (100 - maxPercentage) / 5; // 0-20 bonus

        return Math.min(100, baseScore + balanceBonus);
    }

    /**
     * Calculate impact score (0-100) based on stars and forks
     */
    private double calculateImpactScore(int totalStars, int totalForks) {
        // Logarithmic scale for stars (popular projects get high scores)
        double starScore = totalStars > 0 ? Math.min(70, Math.log10(totalStars + 1) * 20) : 0;

        // Forks indicate useful/practical projects
        double forkScore = totalForks > 0 ? Math.min(30, Math.log10(totalForks + 1) * 10) : 0;

        return starScore + forkScore;
    }

    /**
     * Extract GitHub username from URL or handle
     */
    public String extractGitHubUsername(String input) {
        if (input == null || input.trim().isEmpty()) {
            return null;
        }

        input = input.trim();

        // Handle full URLs: https://github.com/username
        if (input.startsWith("http")) {
            String[] parts = input.split("/");
            if (parts.length >= 4 && parts[2].contains("github.com")) {
                return parts[3];
            }
        }

        // Handle @username
        if (input.startsWith("@")) {
            return input.substring(1);
        }

        // Already a username
        return input;
    }

    /**
     * Analyze LinkedIn profile using provided data
     * Note: LinkedIn API has restrictions, so we accept user-provided data
     */
    public DigitalFootprint analyzeLinkedInFootprint(String linkedinUrl,
            String headline,
            Integer connections,
            List<String> certifications,
            List<String> endorsements) {
        log.info("🔍 Analyzing LinkedIn footprint for: {}", linkedinUrl);

        try {
            DigitalFootprint.DigitalFootprintBuilder builder = DigitalFootprint.builder()
                    .linkedinUrl(linkedinUrl)
                    .headline(headline)
                    .connections(connections != null ? connections : 0)
                    .certifications(certifications != null ? certifications : new ArrayList<>())
                    .endorsements(endorsements != null ? endorsements : new ArrayList<>())
                    .lastUpdated(System.currentTimeMillis());

            // Calculate LinkedIn scores
            double networkScore = calculateNetworkScore(connections);
            double credibilityScore = calculateCredibilityScore(certifications, endorsements);
            double professionalismScore = calculateProfessionalismScore(headline);

            // LinkedIn focuses more on network and credibility
            double overallScore = (networkScore * 0.4) + (credibilityScore * 0.4) + (professionalismScore * 0.2);

            builder.activityScore(networkScore);
            builder.diversityScore(credibilityScore);
            builder.impactScore(professionalismScore);
            builder.overallFootprintScore(overallScore);
            builder.status("SUCCESS");

            log.info("✅ LinkedIn footprint analyzed: {} connections, {} certs, {}/100 score",
                    connections, certifications != null ? certifications.size() : 0,
                    String.format("%.1f", overallScore));

            return builder.build();

        } catch (Exception e) {
            log.error("❌ Failed to analyze LinkedIn footprint: {}", e.getMessage());
            return DigitalFootprint.builder()
                    .linkedinUrl(linkedinUrl)
                    .status("FAILED")
                    .errorMessage(e.getMessage())
                    .lastUpdated(System.currentTimeMillis())
                    .build();
        }
    }

    /**
     * Auto-fetch and analyze LinkedIn profile from URL
     * Attempts to extract public profile data automatically
     */
    public DigitalFootprint analyzeLinkedInFootprintAuto(String linkedinUrl) {
        log.info("🔍 Auto-analyzing LinkedIn footprint for: {}", linkedinUrl);

        try {
            // Extract username from LinkedIn URL
            String username = extractLinkedInUsername(linkedinUrl);
            if (username == null || username.isEmpty()) {
                throw new IllegalArgumentException("Invalid LinkedIn URL");
            }

            // Try to fetch profile data using RapidAPI (if configured)
            if (rapidApiKey != null && !rapidApiKey.isEmpty() && !rapidApiKey.equals("your-rapidapi-key-here")) {
                return fetchLinkedInProfileFromAPI(username, linkedinUrl);
            } else {
                // Fallback: Return a basic profile with instructions
                log.warn(
                        "⚠️ RapidAPI key not configured. Please add LinkedIn details manually or configure RapidAPI key.");
                return DigitalFootprint.builder()
                        .linkedinUrl(linkedinUrl)
                        .status("PARTIAL")
                        .errorMessage("Auto-fetch requires RapidAPI key. Please add details manually.")
                        .lastUpdated(System.currentTimeMillis())
                        .activityScore(0)
                        .diversityScore(0)
                        .impactScore(0)
                        .overallFootprintScore(0)
                        .build();
            }

        } catch (Exception e) {
            log.error("❌ Failed to auto-analyze LinkedIn footprint: {}", e.getMessage());

            // Return PARTIAL status with helpful message for manual entry
            return DigitalFootprint.builder()
                    .linkedinUrl(linkedinUrl)
                    .status("PARTIAL")
                    .errorMessage(
                            "Auto-fetch is currently unavailable. " +
                                    "The LinkedIn API service has been suspended by the provider. " +
                                    "Please click 'Add Details' to manually enter your LinkedIn information " +
                                    "(headline, connections, skills, certifications).")
                    .lastUpdated(System.currentTimeMillis())
                    .activityScore(0)
                    .diversityScore(0)
                    .impactScore(0)
                    .overallFootprintScore(0)
                    .build();
        }
    }

    /**
     * Fetch LinkedIn profile using RapidAPI
     */
    private DigitalFootprint fetchLinkedInProfileFromAPI(String username, String linkedinUrl) {
        try {
            log.info("🌐 Fetching LinkedIn profile via RapidAPI for: {}", username);

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(RAPIDAPI_LINKEDIN_BASE + "/get-profile-data-by-url?url=" +
                            java.net.URLEncoder.encode(linkedinUrl, "UTF-8")))
                    .timeout(Duration.ofSeconds(15))
                    .header("X-RapidAPI-Key", rapidApiKey)
                    .header("X-RapidAPI-Host", "linkedin-data-api.p.rapidapi.com")
                    .GET()
                    .build();

            HttpResponse<String> response = httpClient.send(request,
                    HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() == 200) {
                JsonNode profileData = objectMapper.readTree(response.body());

                // Log the raw API response for debugging
                log.debug("📦 Raw API Response: {}", response.body());

                // Check if the API service is suspended or returned an error
                if (profileData.has("success") && !profileData.get("success").asBoolean()) {
                    String errorMessage = profileData.path("message").asText("API service unavailable");
                    log.error("❌ RapidAPI service error: {}", errorMessage);

                    // Return PARTIAL status to trigger manual entry
                    throw new RuntimeException(
                            "LinkedIn API service is currently unavailable. " +
                                    "The API reports: " + errorMessage + ". " +
                                    "Please use manual entry to add your LinkedIn details.");
                }

                log.debug("📦 Profile Data Keys: {}", profileData.fieldNames());

                // Extract data from API response
                String headline = profileData.path("headline").asText("");
                String connectionsText = profileData.path("connectionsCount").asText("0");

                // Log what we found
                log.info("📊 Extracted from API - Headline: '{}', Connections: '{}'", headline, connectionsText);

                // Parse connections (might be "500+" format)
                int connections = parseConnections(connectionsText);

                // Extract skills/endorsements
                List<String> endorsements = new ArrayList<>();
                JsonNode skillsNode = profileData.path("skills");
                log.info("📊 Skills Node - isArray: {}, isMissingNode: {}",
                        skillsNode.isArray(), skillsNode.isMissingNode());

                if (skillsNode.isArray()) {
                    for (JsonNode skill : skillsNode) {
                        String skillName = skill.path("name").asText();
                        if (!skillName.isEmpty()) {
                            endorsements.add(skillName);
                        }
                    }
                } else if (!skillsNode.isMissingNode()) {
                    // Maybe skills is in a different format
                    log.warn("⚠️ Skills node exists but is not an array. Type: {}, Value: {}",
                            skillsNode.getNodeType(), skillsNode.toString());
                }

                // Extract certifications
                List<String> certifications = new ArrayList<>();
                JsonNode certsNode = profileData.path("certifications");
                log.info("📊 Certifications Node - isArray: {}, isMissingNode: {}",
                        certsNode.isArray(), certsNode.isMissingNode());

                if (certsNode.isArray()) {
                    for (JsonNode cert : certsNode) {
                        String certName = cert.path("name").asText();
                        if (!certName.isEmpty()) {
                            certifications.add(certName);
                        }
                    }
                } else if (!certsNode.isMissingNode()) {
                    // Maybe certifications is in a different format
                    log.warn("⚠️ Certifications node exists but is not an array. Type: {}, Value: {}",
                            certsNode.getNodeType(), certsNode.toString());
                }

                log.info("✅ Successfully fetched LinkedIn data: {} connections, {} skills, {} certs",
                        connections, endorsements.size(), certifications.size());

                // Now analyze with the fetched data
                return analyzeLinkedInFootprint(linkedinUrl, headline, connections,
                        certifications, endorsements);

            } else if (response.statusCode() == 401 || response.statusCode() == 403) {
                log.error("❌ RapidAPI authentication failed. Please check your API key.");
                throw new RuntimeException(
                        "RapidAPI authentication failed. Please check API key in application.properties");
            } else {
                log.error("❌ RapidAPI returned status {}: {}", response.statusCode(), response.body());
                throw new RuntimeException(
                        "Failed to fetch LinkedIn data from API (Status: " + response.statusCode() + ")");
            }

        } catch (Exception e) {
            log.error("❌ Error fetching LinkedIn profile from API: {}", e.getMessage());
            throw new RuntimeException("Failed to fetch LinkedIn profile: " + e.getMessage(), e);
        }
    }

    /**
     * Parse connections count (handles "500+", "1K+", etc.)
     */
    private int parseConnections(String connectionsText) {
        if (connectionsText == null || connectionsText.isEmpty()) {
            return 0;
        }

        try {
            // Remove non-numeric characters except + and K/M
            String cleaned = connectionsText.replaceAll("[^0-9+KM]", "");

            if (cleaned.contains("+")) {
                // "500+" means at least 500
                cleaned = cleaned.replace("+", "");
            }

            if (cleaned.endsWith("K")) {
                // "1K" = 1000
                return (int) (Double.parseDouble(cleaned.replace("K", "")) * 1000);
            } else if (cleaned.endsWith("M")) {
                // "1M" = 1000000
                return (int) (Double.parseDouble(cleaned.replace("M", "")) * 1000000);
            }

            return Integer.parseInt(cleaned);
        } catch (Exception e) {
            log.warn("Could not parse connections: {}", connectionsText);
            return 0;
        }
    }

    /**
     * Analyze LinkedIn profile using provided data (DEPRECATED - use
     * analyzeLinkedInFootprintAuto)
     * Note: LinkedIn API has restrictions, so we accept user-provided data
     */
    public DigitalFootprint analyzeLinkedInFootprint_Manual(String linkedinUrl,
            String headline,
            Integer connections,
            List<String> certifications,
            List<String> endorsements) {
        log.info("🔍 Analyzing LinkedIn footprint for: {}", linkedinUrl);

        try {
            DigitalFootprint.DigitalFootprintBuilder builder = DigitalFootprint.builder()
                    .linkedinUrl(linkedinUrl)
                    .headline(headline)
                    .connections(connections != null ? connections : 0)
                    .certifications(certifications != null ? certifications : new ArrayList<>())
                    .endorsements(endorsements != null ? endorsements : new ArrayList<>())
                    .lastUpdated(System.currentTimeMillis());

            // Calculate LinkedIn scores
            double networkScore = calculateNetworkScore(connections);
            double credibilityScore = calculateCredibilityScore(certifications, endorsements);
            double professionalismScore = calculateProfessionalismScore(headline);

            // LinkedIn focuses more on network and credibility
            double overallScore = (networkScore * 0.4) + (credibilityScore * 0.4) + (professionalismScore * 0.2);

            builder.activityScore(networkScore);
            builder.diversityScore(credibilityScore);
            builder.impactScore(professionalismScore);
            builder.overallFootprintScore(overallScore);
            builder.status("SUCCESS");

            log.info("✅ LinkedIn footprint analyzed: {} connections, {} certs, {}/100 score",
                    connections, certifications != null ? certifications.size() : 0,
                    String.format("%.1f", overallScore));

            return builder.build();

        } catch (Exception e) {
            log.error("❌ Failed to analyze LinkedIn footprint: {}", e.getMessage());
            return DigitalFootprint.builder()
                    .linkedinUrl(linkedinUrl)
                    .status("FAILED")
                    .errorMessage(e.getMessage())
                    .lastUpdated(System.currentTimeMillis())
                    .build();
        }
    }

    /**
     * Combine GitHub and LinkedIn footprints into a comprehensive analysis
     */
    public DigitalFootprint analyzeCombinedFootprint(String githubUsername,
            String linkedinUrl,
            String headline,
            Integer connections,
            List<String> certifications,
            List<String> endorsements) {
        log.info("🔍 Analyzing combined digital footprint: GitHub={}, LinkedIn={}",
                githubUsername, linkedinUrl);

        try {
            // Get both footprints
            DigitalFootprint githubFootprint = null;
            DigitalFootprint linkedinFootprint = null;

            if (githubUsername != null && !githubUsername.isEmpty()) {
                githubFootprint = analyzeGitHubFootprint(githubUsername);
            }

            if (linkedinUrl != null && !linkedinUrl.isEmpty()) {
                linkedinFootprint = analyzeLinkedInFootprint(linkedinUrl, headline,
                        connections, certifications, endorsements);
            }

            // Combine the data
            DigitalFootprint.DigitalFootprintBuilder combined = DigitalFootprint.builder()
                    .lastUpdated(System.currentTimeMillis());

            // Add GitHub data
            if (githubFootprint != null && "SUCCESS".equals(githubFootprint.getStatus())) {
                combined.githubUsername(githubFootprint.getGithubUsername())
                        .totalRepositories(githubFootprint.getTotalRepositories())
                        .totalStars(githubFootprint.getTotalStars())
                        .totalForks(githubFootprint.getTotalForks())
                        .repositories(githubFootprint.getRepositories())
                        .languageStats(githubFootprint.getLanguageStats());
            }

            // Add LinkedIn data
            if (linkedinFootprint != null && "SUCCESS".equals(linkedinFootprint.getStatus())) {
                combined.linkedinUrl(linkedinFootprint.getLinkedinUrl())
                        .headline(linkedinFootprint.getHeadline())
                        .connections(linkedinFootprint.getConnections())
                        .certifications(linkedinFootprint.getCertifications())
                        .endorsements(linkedinFootprint.getEndorsements());
            }

            // Combine skills from both sources
            List<String> combinedSkills = new ArrayList<>();
            if (githubFootprint != null && githubFootprint.getTopSkills() != null) {
                combinedSkills.addAll(githubFootprint.getTopSkills());
            }
            if (endorsements != null) {
                combinedSkills.addAll(endorsements);
            }
            combined.topSkills(new ArrayList<>(new HashSet<>(combinedSkills))); // Remove duplicates

            // Calculate combined scores
            double githubWeight = 0.6; // Technical skills weight more
            double linkedinWeight = 0.4; // Professional network weight

            double githubScore = githubFootprint != null && "SUCCESS".equals(githubFootprint.getStatus())
                    ? githubFootprint.getOverallFootprintScore()
                    : 0;
            double linkedinScore = linkedinFootprint != null && "SUCCESS".equals(linkedinFootprint.getStatus())
                    ? linkedinFootprint.getOverallFootprintScore()
                    : 0;

            double combinedScore;
            if (githubScore > 0 && linkedinScore > 0) {
                combinedScore = (githubScore * githubWeight) + (linkedinScore * linkedinWeight);
            } else if (githubScore > 0) {
                combinedScore = githubScore;
            } else {
                combinedScore = linkedinScore;
            }

            combined.overallFootprintScore(combinedScore);
            combined.activityScore((githubFootprint != null ? githubFootprint.getActivityScore() : 0) * 0.6 +
                    (linkedinFootprint != null ? linkedinFootprint.getActivityScore() : 0) * 0.4);
            combined.diversityScore((githubFootprint != null ? githubFootprint.getDiversityScore() : 0) * 0.6 +
                    (linkedinFootprint != null ? linkedinFootprint.getDiversityScore() : 0) * 0.4);
            combined.impactScore((githubFootprint != null ? githubFootprint.getImpactScore() : 0) * 0.6 +
                    (linkedinFootprint != null ? linkedinFootprint.getImpactScore() : 0) * 0.4);
            combined.status("SUCCESS");

            log.info("✅ Combined footprint analyzed: {}/100 score", String.format("%.1f", combinedScore));

            return combined.build();

        } catch (Exception e) {
            log.error("❌ Failed to analyze combined footprint: {}", e.getMessage());
            return DigitalFootprint.builder()
                    .status("FAILED")
                    .errorMessage(e.getMessage())
                    .lastUpdated(System.currentTimeMillis())
                    .build();
        }
    }

    /**
     * Calculate network score based on LinkedIn connections
     */
    private double calculateNetworkScore(Integer connections) {
        if (connections == null || connections <= 0) {
            return 0;
        }

        // LinkedIn scoring: 500+ connections is considered well-connected
        if (connections >= 500) {
            return 100.0;
        } else if (connections >= 300) {
            return 80.0 + ((connections - 300) / 200.0) * 20;
        } else if (connections >= 100) {
            return 50.0 + ((connections - 100) / 200.0) * 30;
        } else {
            return (connections / 100.0) * 50;
        }
    }

    /**
     * Calculate credibility score based on certifications and endorsements
     */
    private double calculateCredibilityScore(List<String> certifications, List<String> endorsements) {
        double score = 0;

        // Certifications (worth more)
        if (certifications != null && !certifications.isEmpty()) {
            int certCount = certifications.size();
            score += Math.min(50, certCount * 10); // Up to 50 points
        }

        // Endorsements
        if (endorsements != null && !endorsements.isEmpty()) {
            int endorsementCount = endorsements.size();
            score += Math.min(50, endorsementCount * 5); // Up to 50 points
        }

        return Math.min(100, score);
    }

    /**
     * Calculate professionalism score based on headline quality
     */
    private double calculateProfessionalismScore(String headline) {
        if (headline == null || headline.trim().isEmpty()) {
            return 30.0; // Minimal score for having a profile
        }

        double score = 50.0; // Base score for having a headline

        // Longer, more detailed headlines score higher
        int length = headline.length();
        if (length > 100) {
            score += 30;
        } else if (length > 50) {
            score += 20;
        } else if (length > 20) {
            score += 10;
        }

        // Keywords that indicate professionalism
        String lowerHeadline = headline.toLowerCase();
        String[] professionalKeywords = { "engineer", "developer", "manager", "director",
                "lead", "senior", "specialist", "consultant", "architect" };

        for (String keyword : professionalKeywords) {
            if (lowerHeadline.contains(keyword)) {
                score += 5;
                break; // Only bonus once
            }
        }

        return Math.min(100, score);
    }

    /**
     * Extract LinkedIn username from URL
     */
    public String extractLinkedInUsername(String input) {
        if (input == null || input.trim().isEmpty()) {
            return null;
        }

        input = input.trim();

        // Handle full URLs: https://linkedin.com/in/username or
        // https://www.linkedin.com/in/username
        if (input.startsWith("http")) {
            String[] parts = input.split("/");
            for (int i = 0; i < parts.length - 1; i++) {
                if (parts[i].equals("in") && i + 1 < parts.length) {
                    // Remove trailing query params if any
                    String username = parts[i + 1];
                    int queryIndex = username.indexOf('?');
                    return queryIndex > 0 ? username.substring(0, queryIndex) : username;
                }
            }
        }

        // Already a username
        return input;
    }
}
