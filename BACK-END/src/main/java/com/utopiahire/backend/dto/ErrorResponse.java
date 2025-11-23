package com.utopiahire.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * DTO for standardized error responses.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ErrorResponse {

    private int code;

    private String message;

    private String details;

    @Builder.Default
    private LocalDateTime timestamp = LocalDateTime.now();

    private String path;
}
