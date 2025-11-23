package com.utopiahire.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO for authentication requests.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserCredentials {

    // For login - username is required
    private String username;

    @NotBlank(message = "Password is required")
    private String password;

    // For registration - name is used as username
    private String name;

    @Email(message = "Email should be valid")
    private String email;

    private String githubUsername;
}
