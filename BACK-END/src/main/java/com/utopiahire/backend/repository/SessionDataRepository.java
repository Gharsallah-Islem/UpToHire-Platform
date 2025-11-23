package com.utopiahire.backend.repository;

import com.utopiahire.backend.model.SessionData;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Repository for session data management.
 * Provides custom queries for finding and cleaning up expired sessions.
 */
@Repository
public interface SessionDataRepository extends JpaRepository<SessionData, String> {

    /**
     * Find all sessions that have expired.
     */
    @Query("SELECT s FROM SessionData s WHERE s.expiration < :currentTime")
    List<SessionData> findExpired(Long currentTime);

    /**
     * Delete all expired sessions.
     */
    @Modifying
    @Transactional
    @Query("DELETE FROM SessionData s WHERE s.expiration < :currentTime")
    int deleteExpired(Long currentTime);

    /**
     * Count expired sessions.
     */
    @Query("SELECT COUNT(s) FROM SessionData s WHERE s.expiration < :currentTime")
    long countExpired(Long currentTime);

    /**
     * Find sessions that expire before a given time.
     */
    List<SessionData> findByExpirationBefore(Long expirationTime);

    /**
     * Find sessions that expire after a given time (active sessions).
     */
    List<SessionData> findByExpirationAfter(Long expirationTime);

    /**
     * Count sessions expiring before a given time.
     */
    long countByExpirationBefore(Long expirationTime);

    /**
     * Count sessions expiring after a given time (active sessions).
     */
    long countByExpirationAfter(Long expirationTime);
}
