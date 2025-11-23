package com.utopiahire.backend.exception;

import lombok.Getter;

/**
 * Base custom exception for the application.
 */
@Getter
public class CustomException extends RuntimeException {

    private final int statusCode;
    private final String details;

    public CustomException(String message) {
        super(message);
        this.statusCode = 500;
        this.details = null;
    }

    public CustomException(String message, int statusCode) {
        super(message);
        this.statusCode = statusCode;
        this.details = null;
    }

    public CustomException(String message, int statusCode, String details) {
        super(message);
        this.statusCode = statusCode;
        this.details = details;
    }

    public CustomException(String message, Throwable cause) {
        super(message, cause);
        this.statusCode = 500;
        this.details = cause.getMessage();
    }

    public CustomException(String message, int statusCode, Throwable cause) {
        super(message, cause);
        this.statusCode = statusCode;
        this.details = cause.getMessage();
    }
}
