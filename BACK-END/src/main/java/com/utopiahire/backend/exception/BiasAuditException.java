package com.utopiahire.backend.exception;

/**
 * Exception thrown when bias audit fails or detects critical issues.
 */
public class BiasAuditException extends CustomException {

    public BiasAuditException(String message) {
        super(message, 500);
    }

    public BiasAuditException(String message, Throwable cause) {
        super(message, 500, cause);
    }

    public BiasAuditException(String message, String details) {
        super(message, 500, details);
    }
}
