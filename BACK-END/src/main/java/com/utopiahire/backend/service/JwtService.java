package com.utopiahire.backend.service;

import io.jsonwebtoken.Claims;
import org.springframework.security.core.userdetails.UserDetails;

/**
 * Service interface for JWT token operations.
 */
public interface JwtService {

    /**
     * Generate JWT token for user.
     */
    String generateToken(UserDetails userDetails);

    /**
     * Generate refresh token.
     */
    String generateRefreshToken(UserDetails userDetails);

    /**
     * Extract username from token.
     */
    String extractUsername(String token);

    /**
     * Validate token against user details.
     */
    boolean isTokenValid(String token, UserDetails userDetails);

    /**
     * Check if token is expired.
     */
    boolean isTokenExpired(String token);

    /**
     * Extract all claims from token.
     */
    Claims extractAllClaims(String token);
}
