package com.utopiahire.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

/**
 * DTO for processing response with report metadata.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProcessResponse {

    private String downloadUrl;

    @Builder.Default
    private String status = "pending";

    @Builder.Default
    private Double inclusivityScore = 0.0;

    private String message;

    private String sessionId;

    private Long expiresAt;

    private Map<String, Object> resumeData;

    private List<Map<String, Object>> jobMatches;
}
