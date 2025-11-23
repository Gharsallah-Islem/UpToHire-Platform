package com.utopiahire.backend.exception;

/**
 * Exception thrown when file upload validation fails.
 */
public class UploadValidationException extends CustomException {

    public UploadValidationException(String message) {
        super(message, 400);
    }

    public UploadValidationException(String message, String details) {
        super(message, 400, details);
    }

    public UploadValidationException(String message, Throwable cause) {
        super(message, 400, cause);
    }
}
