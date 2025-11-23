package com.utopiahire.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * DTO for user profile response.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserProfile {

    private Long id;

    private String username;

    private String email;

    private String githubUsername;

    private String linkedinUrl;

    private String role;

    private LocalDateTime createdAt;

    private LocalDateTime lastLogin;
}
