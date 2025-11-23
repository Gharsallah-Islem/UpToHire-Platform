package com.utopiahire.backend.controller;

import com.utopiahire.backend.dto.AuthResponse;
import com.utopiahire.backend.dto.UserCredentials;
import com.utopiahire.backend.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * Controller for authentication endpoints.
 */
@Slf4j
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    /**
     * Login endpoint.
     */
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody UserCredentials credentials) {
        log.info("Login request for user: {}", credentials.getUsername());
        AuthResponse response = authService.login(credentials);
        return ResponseEntity.ok(response);
    }

    /**
     * Register endpoint (optional for MVP).
     */
    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody UserCredentials credentials) {
        log.info("Registration request for user: {}", credentials.getUsername());
        AuthResponse response = authService.register(credentials);
        return ResponseEntity.ok(response);
    }

    /**
     * Refresh token endpoint.
     */
    @PostMapping("/refresh")
    public ResponseEntity<AuthResponse> refreshToken(@RequestBody String refreshToken) {
        log.info("Token refresh request");
        AuthResponse response = authService.refreshToken(refreshToken);
        return ResponseEntity.ok(response);
    }
}
