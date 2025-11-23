package com.utopiahire.backend.controller;

import com.utopiahire.backend.dto.UpdateProfileRequest;
import com.utopiahire.backend.dto.UserProfile;
import com.utopiahire.backend.model.User;
import com.utopiahire.backend.repository.ApplicationRepository;
import com.utopiahire.backend.repository.UserRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

/**
 * Controller for user profile management.
 */
@Slf4j
@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserRepository userRepository;
    private final ApplicationRepository applicationRepository;

    /**
     * Get current user's profile.
     * GET /api/users/me
     */
    @GetMapping("/me")
    public ResponseEntity<UserProfile> getProfile() {
        User user = getCurrentUser();

        UserProfile profile = UserProfile.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .githubUsername(user.getGithubUsername())
                .linkedinUrl(user.getLinkedinUrl())
                .role(user.getRole().name())
                .createdAt(user.getCreatedAt())
                .lastLogin(user.getLastLogin())
                .build();

        log.info("Profile retrieved for user: {}", user.getUsername());
        return ResponseEntity.ok(profile);
    }

    /**
     * Update current user's profile.
     * PUT /api/users/me
     */
    @PutMapping("/me")
    public ResponseEntity<UserProfile> updateProfile(@Valid @RequestBody UpdateProfileRequest request) {
        User user = getCurrentUser();

        if (request.getEmail() != null && !request.getEmail().equals(user.getEmail())) {
            if (userRepository.existsByEmail(request.getEmail())) {
                log.warn("Email already exists: {}", request.getEmail());
                return ResponseEntity.badRequest().build();
            }
            user.setEmail(request.getEmail());
        }

        if (request.getGithubUsername() != null) {
            user.setGithubUsername(request.getGithubUsername());
        }

        if (request.getLinkedinUrl() != null) {
            user.setLinkedinUrl(request.getLinkedinUrl());
        }

        User savedUser = userRepository.save(user);
        log.info("Profile updated for user: {}", user.getUsername());

        UserProfile profile = UserProfile.builder()
                .id(savedUser.getId())
                .username(savedUser.getUsername())
                .email(savedUser.getEmail())
                .githubUsername(savedUser.getGithubUsername())
                .linkedinUrl(savedUser.getLinkedinUrl())
                .role(savedUser.getRole().name())
                .createdAt(savedUser.getCreatedAt())
                .lastLogin(savedUser.getLastLogin())
                .build();

        return ResponseEntity.ok(profile);
    }

    /**
     * Update GitHub username only.
     * PUT /api/users/me/github
     */
    @PutMapping("/me/github")
    public ResponseEntity<UserProfile> updateGithub(@RequestBody Map<String, String> request) {
        User user = getCurrentUser();
        String githubUsername = request.get("githubUsername");

        user.setGithubUsername(githubUsername);
        User savedUser = userRepository.save(user);

        log.info("GitHub username updated for user: {} -> {}", user.getUsername(), githubUsername);

        UserProfile profile = UserProfile.builder()
                .id(savedUser.getId())
                .username(savedUser.getUsername())
                .email(savedUser.getEmail())
                .githubUsername(savedUser.getGithubUsername())
                .linkedinUrl(savedUser.getLinkedinUrl())
                .role(savedUser.getRole().name())
                .createdAt(savedUser.getCreatedAt())
                .lastLogin(savedUser.getLastLogin())
                .build();

        return ResponseEntity.ok(profile);
    }

    /**
     * Get user statistics.
     * GET /api/users/me/stats
     */
    @GetMapping("/me/stats")
    public ResponseEntity<Map<String, Object>> getStats() {
        User user = getCurrentUser();

        long totalApplications = applicationRepository.countByUserId(user.getId());
        long pendingApplications = applicationRepository.countByUserIdAndStatus(
                user.getId(), com.utopiahire.backend.model.Application.ApplicationStatus.PENDING);
        long reviewedApplications = applicationRepository.countByUserIdAndStatus(
                user.getId(), com.utopiahire.backend.model.Application.ApplicationStatus.REVIEWED);
        long interviewApplications = applicationRepository.countByUserIdAndStatus(
                user.getId(), com.utopiahire.backend.model.Application.ApplicationStatus.INTERVIEW);

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalApplications", totalApplications);
        stats.put("pendingApplications", pendingApplications);
        stats.put("reviewedApplications", reviewedApplications);
        stats.put("interviewApplications", interviewApplications);
        stats.put("hasGithub", user.getGithubUsername() != null && !user.getGithubUsername().isEmpty());
        stats.put("hasLinkedin", user.getLinkedinUrl() != null && !user.getLinkedinUrl().isEmpty());

        log.info("Stats retrieved for user: {}", user.getUsername());
        return ResponseEntity.ok(stats);
    }

    /**
     * Delete current user's account.
     * DELETE /api/users/me
     */
    @DeleteMapping("/me")
    public ResponseEntity<Void> deleteAccount() {
        User user = getCurrentUser();

        // Delete all applications first
        applicationRepository.deleteByUserId(user.getId());

        // Delete user account
        userRepository.delete(user);

        log.info("Account deleted for user: {}", user.getUsername());
        return ResponseEntity.noContent().build();
    }

    /**
     * Get the currently authenticated user from SecurityContext.
     */
    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String username = authentication.getName();

        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));
    }
}
