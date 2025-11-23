package com.utopiahire.backend.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.web.multipart.MultipartFile;

/**
 * DTO for processing requests including resume upload and profile URLs.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProcessRequest {

    @NotNull(message = "Resume file is required")
    private MultipartFile resume;

    private String githubUrl;

    private String linkedinUrl;

    @Builder.Default
    private String language = "en";

    private String region;
}
