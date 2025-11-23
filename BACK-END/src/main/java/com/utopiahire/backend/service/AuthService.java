package com.utopiahire.backend.service;

import com.utopiahire.backend.dto.AuthResponse;
import com.utopiahire.backend.dto.UserCredentials;

/**
 * Service interface for authentication operations.
 */
public interface AuthService {

    /**
     * Authenticate user and generate JWT token.
     */
    AuthResponse login(UserCredentials credentials);

    /**
     * Refresh JWT token.
     */
    AuthResponse refreshToken(String refreshToken);

    /**
     * Register new user (optional for MVP).
     */
    AuthResponse register(UserCredentials credentials);
}
