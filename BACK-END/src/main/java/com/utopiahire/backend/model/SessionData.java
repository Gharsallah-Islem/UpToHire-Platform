package com.utopiahire.backend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * JPA entity for storing temporary anonymized session data.
 * Used for privacy-first processing - data is deleted after report generation.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "session_data", indexes = {
        @Index(name = "idx_session_expiration", columnList = "expiration")
})
public class SessionData {

    @Id
    @Column(name = "session_id", length = 36, nullable = false)
    private String sessionId;

    @Lob
    @Column(name = "anonymized_data", nullable = false, columnDefinition = "TEXT")
    private String anonymizedData;

    @Column(name = "expiration", nullable = false)
    private Long expiration;

    /**
     * Check if the session has expired.
     */
    @Transient
    public boolean isExpired() {
        return System.currentTimeMillis() > expiration;
    }
}
