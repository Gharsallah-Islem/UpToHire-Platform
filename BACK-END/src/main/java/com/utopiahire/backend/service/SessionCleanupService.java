package com.utopiahire.backend.service;

import com.utopiahire.backend.model.SessionData;
import com.utopiahire.backend.repository.SessionDataRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

/**
 * Session Cleanup Service
 * Implements privacy-by-design: automatically deletes expired session data
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class SessionCleanupService {

    private final SessionDataRepository sessionDataRepository;

    /**
     * Clean up expired sessions every 5 minutes
     */
    @Scheduled(fixedRate = 300000) // 5 minutes in milliseconds
    @Transactional
    public void cleanupExpiredSessions() {
        long currentTime = Instant.now().toEpochMilli();

        try {
            List<SessionData> expiredSessions = sessionDataRepository.findByExpirationBefore(currentTime);

            if (!expiredSessions.isEmpty()) {
                log.info("🗑️ Cleaning up {} expired sessions...", expiredSessions.size());

                // Delete expired sessions
                sessionDataRepository.deleteAll(expiredSessions);

                log.info("✅ Successfully deleted {} expired sessions", expiredSessions.size());
            } else {
                log.debug("✓ No expired sessions to clean up");
            }

        } catch (Exception e) {
            log.error("❌ Failed to cleanup expired sessions: {}", e.getMessage(), e);
        }
    }

    /**
     * Force cleanup all sessions (for testing/admin purposes)
     */
    @Transactional
    public int forceCleanupAllSessions() {
        log.warn("⚠️ Force cleanup: Deleting ALL sessions");

        try {
            List<SessionData> allSessions = sessionDataRepository.findAll();
            int count = allSessions.size();

            sessionDataRepository.deleteAll();

            log.info("✅ Force cleanup complete: {} sessions deleted", count);
            return count;

        } catch (Exception e) {
            log.error("❌ Force cleanup failed: {}", e.getMessage(), e);
            return 0;
        }
    }

    /**
     * Get count of active sessions
     */
    public long getActiveSessionCount() {
        long currentTime = Instant.now().toEpochMilli();
        return sessionDataRepository.countByExpirationAfter(currentTime);
    }

    /**
     * Get count of expired sessions waiting for cleanup
     */
    public long getExpiredSessionCount() {
        long currentTime = Instant.now().toEpochMilli();
        return sessionDataRepository.countByExpirationBefore(currentTime);
    }

    /**
     * Manual trigger for immediate cleanup (for testing)
     */
    public void triggerCleanup() {
        log.info("🔧 Manual cleanup triggered");
        cleanupExpiredSessions();
    }
}
