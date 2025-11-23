package com.utopiahire.backend.service.impl;

import com.utopiahire.backend.dto.AuthResponse;
import com.utopiahire.backend.dto.UserCredentials;
import com.utopiahire.backend.exception.CustomException;
import com.utopiahire.backend.model.User;
import com.utopiahire.backend.repository.UserRepository;
import com.utopiahire.backend.service.AuthService;
import com.utopiahire.backend.service.JwtService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

/**
 * Implementation of authentication service.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public AuthResponse login(UserCredentials credentials) {
        log.info("Login attempt for user: {}", credentials.getUsername());

        // Authenticate user
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        credentials.getUsername(),
                        credentials.getPassword()));

        User user = (User) authentication.getPrincipal();

        // Generate tokens
        String accessToken = jwtService.generateToken(user);

        log.info("User {} logged in successfully", credentials.getUsername());

        return AuthResponse.builder()
                .token(accessToken)
                .user(mapUserToDto(user))
                .build();
    }

    @Override
    public AuthResponse refreshToken(String refreshToken) {
        String username = jwtService.extractUsername(refreshToken);

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new CustomException("User not found", 404));

        if (!jwtService.isTokenValid(refreshToken, user)) {
            throw new CustomException("Invalid refresh token", 401);
        }

        String newAccessToken = jwtService.generateToken(user);

        return AuthResponse.builder()
                .token(newAccessToken)
                .user(mapUserToDto(user))
                .build();
    }

    @Override
    public AuthResponse register(UserCredentials credentials) {
        // Use name as username if provided, otherwise use username field
        String username = credentials.getName() != null ? credentials.getName() : credentials.getUsername();

        if (username == null || username.trim().isEmpty()) {
            throw new CustomException("Name or username is required", 400);
        }

        // Check if username exists
        if (userRepository.existsByUsername(username)) {
            throw new CustomException("Username already exists", 400);
        }

        // Create new user
        User newUser = User.builder()
                .username(username)
                .email(credentials.getEmail())
                .githubUsername(credentials.getGithubUsername())
                .passwordHash(passwordEncoder.encode(credentials.getPassword()))
                .role(User.Role.USER)
                .enabled(true)
                .accountNonExpired(true)
                .accountNonLocked(true)
                .credentialsNonExpired(true)
                .build();

        userRepository.save(newUser);
        log.info("New user registered: {}", username);

        // Generate tokens
        String accessToken = jwtService.generateToken(newUser);

        return AuthResponse.builder()
                .token(accessToken)
                .user(mapUserToDto(newUser))
                .build();
    }

    /**
     * Helper method to map User entity to AuthResponse.UserDto
     */
    private AuthResponse.UserDto mapUserToDto(User user) {
        return AuthResponse.UserDto.builder()
                .id(user.getId() != null ? user.getId().toString() : null)
                .name(user.getUsername())
                .email(user.getEmail())
                .githubUsername(user.getGithubUsername())
                .role(user.getRole().name())
                .createdAt(user.getCreatedAt() != null ? user.getCreatedAt().toString() : null)
                .build();
    }
}
