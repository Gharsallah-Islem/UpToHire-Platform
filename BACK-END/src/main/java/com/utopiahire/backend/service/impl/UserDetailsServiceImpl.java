package com.utopiahire.backend.service.impl;

import com.utopiahire.backend.model.User;
import com.utopiahire.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

/**
 * UserDetailsService implementation for Spring Security.
 * Loads user-specific data for authentication.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class UserDetailsServiceImpl implements UserDetailsService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        log.debug("Loading user by username: {}", username);

        return userRepository.findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + username));
    }

    /**
     * Initialize default user for MVP testing.
     * Uses @EventListener instead of @PostConstruct to avoid circular dependency.
     */
    @EventListener(ApplicationReadyEvent.class)
    public void initializeDefaultUser() {
        if (!userRepository.existsByUsername("testuser")) {
            User defaultUser = User.builder()
                    .username("testuser")
                    .email("test@utopiahire.com")
                    .passwordHash(passwordEncoder.encode("password123"))
                    .role(User.Role.USER)
                    .enabled(true)
                    .accountNonExpired(true)
                    .accountNonLocked(true)
                    .credentialsNonExpired(true)
                    .build();

            userRepository.save(defaultUser);
            log.info("Default test user created: testuser");
        }
    }
}
