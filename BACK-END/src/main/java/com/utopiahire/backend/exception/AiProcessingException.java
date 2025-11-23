package com.utopiahire.backend.exception;

/**
 * Exception thrown when AI processing fails.
 */
public class AiProcessingException extends CustomException {

    public AiProcessingException(String message) {
        super(message, 500);
    }

    public AiProcessingException(String message, Throwable cause) {
        super(message, 500, cause);
    }

    public AiProcessingException(String message, String details) {
        super(message, 500, details);
    }
}
