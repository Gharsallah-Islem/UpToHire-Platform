package com.utopiahire.backend.util;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.*;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestTemplate;

import java.util.concurrent.TimeUnit;

/**
 * Utility class for external API calls with rate limiting and error handling.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class ApiClientUtils {

    private final RestTemplate restTemplate;

    /**
     * Make a GET request to external API with rate limiting.
     */
    public ResponseEntity<String> get(String url, String authToken) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            if (authToken != null && !authToken.isEmpty()) {
                headers.setBearerAuth(authToken);
            }

            HttpEntity<String> entity = new HttpEntity<>(headers);

            ResponseEntity<String> response = restTemplate.exchange(
                    url,
                    HttpMethod.GET,
                    entity,
                    String.class);

            log.info("API call to {} returned status: {}", url, response.getStatusCode());
            return response;

        } catch (HttpClientErrorException e) {
            if (e.getStatusCode() == HttpStatus.TOO_MANY_REQUESTS) {
                log.warn("Rate limit hit for {}, waiting before retry...", url);
                sleep(2000);
                return get(url, authToken); // Retry once
            }
            log.error("API call failed: {}", e.getMessage());
            throw e;
        } catch (Exception e) {
            log.error("Unexpected error during API call to {}", url, e);
            throw new RuntimeException("API call failed", e);
        }
    }

    /**
     * Extract data from GitHub API.
     */
    public String fetchGitHubProfile(String githubUrl, String token) {
        if (githubUrl == null || githubUrl.isEmpty()) {
            return null;
        }

        try {
            // Extract username from URL
            String username = extractGitHubUsername(githubUrl);
            if (username == null) {
                log.warn("Could not extract username from GitHub URL: {}", githubUrl);
                return null;
            }

            String apiUrl = "https://api.github.com/users/" + username;
            ResponseEntity<String> response = get(apiUrl, token);

            if (response.getStatusCode() == HttpStatus.OK) {
                return response.getBody();
            }

        } catch (Exception e) {
            log.error("Error fetching GitHub profile from {}", githubUrl, e);
        }

        return null;
    }

    /**
     * Extract data from LinkedIn public profile (limited without API key).
     */
    public String fetchLinkedInProfile(String linkedinUrl) {
        if (linkedinUrl == null || linkedinUrl.isEmpty()) {
            return null;
        }

        log.info("LinkedIn profile scanning is limited without API access. URL: {}", linkedinUrl);

        // In production, you would need LinkedIn API credentials
        // For MVP, we'll just validate the URL and return placeholder

        if (linkedinUrl.contains("linkedin.com/in/")) {
            return "LinkedIn profile found at: " + linkedinUrl;
        }

        return null;
    }

    /**
     * Extract GitHub username from URL.
     */
    private String extractGitHubUsername(String url) {
        if (url == null)
            return null;

        // Handle various GitHub URL formats
        String[] parts = url.replace("https://", "")
                .replace("http://", "")
                .replace("www.", "")
                .split("/");

        if (parts.length >= 2 && parts[0].contains("github.com")) {
            return parts[1];
        }

        return null;
    }

    /**
     * Sleep utility for rate limiting.
     */
    private void sleep(long milliseconds) {
        try {
            TimeUnit.MILLISECONDS.sleep(milliseconds);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            log.warn("Sleep interrupted", e);
        }
    }
}
