package com.utopiahire.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

/**
 * DTO for configuring email monitoring settings.
 */
@Data
public class EmailMonitoringConfigRequest {

    private boolean enabled;

    @Email
    private String email;

    @NotBlank
    private String password; // App Password, not regular password

    private String host = "imap.gmail.com";

    private Integer port = 993;
}
