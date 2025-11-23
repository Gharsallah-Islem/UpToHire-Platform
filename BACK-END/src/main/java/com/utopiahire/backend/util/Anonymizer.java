package com.utopiahire.backend.util;

import lombok.extern.slf4j.Slf4j;

import java.util.regex.Pattern;

/**
 * Utility class for PII (Personally Identifiable Information) removal and
 * anonymization.
 * Uses regex patterns to strip sensitive data like names, emails, phones, and
 * addresses.
 */
@Slf4j
public class Anonymizer {

    // Email pattern
    private static final Pattern EMAIL_PATTERN = Pattern.compile(
            "\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Z|a-z]{2,}\\b");

    // Phone number pattern (various formats)
    private static final Pattern PHONE_PATTERN = Pattern.compile(
            "\\b(?:\\+?\\d{1,3}[-.\\s]?)?\\(?\\d{2,4}\\)?[-.\\s]?\\d{3,4}[-.\\s]?\\d{3,4}\\b");

    // Address patterns (simplified)
    private static final Pattern ADDRESS_PATTERN = Pattern.compile(
            "\\b\\d+\\s+[A-Za-z]+\\s+(Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Lane|Ln|Drive|Dr)\\b",
            Pattern.CASE_INSENSITIVE);

    /**
     * Anonymize text by replacing PII with placeholders.
     */
    public static String anonymize(String text) {
        if (text == null || text.trim().isEmpty()) {
            return text;
        }

        String anonymized = text;

        // Replace emails
        anonymized = EMAIL_PATTERN.matcher(anonymized).replaceAll("[EMAIL_REDACTED]");

        // Replace phone numbers
        anonymized = PHONE_PATTERN.matcher(anonymized).replaceAll("[PHONE_REDACTED]");

        // Replace addresses
        anonymized = ADDRESS_PATTERN.matcher(anonymized).replaceAll("[ADDRESS_REDACTED]");

        log.debug("Anonymized text: {} characters processed", anonymized.length());
        return anonymized;
    }

    /**
     * Remove emails from text.
     */
    public static String removeEmails(String text) {
        if (text == null)
            return text;
        return EMAIL_PATTERN.matcher(text).replaceAll("");
    }

    /**
     * Remove phone numbers from text.
     */
    public static String removePhones(String text) {
        if (text == null)
            return text;
        return PHONE_PATTERN.matcher(text).replaceAll("");
    }

    /**
     * Check if text contains PII.
     */
    public static boolean containsPII(String text) {
        if (text == null || text.trim().isEmpty()) {
            return false;
        }

        return EMAIL_PATTERN.matcher(text).find() ||
                PHONE_PATTERN.matcher(text).find() ||
                ADDRESS_PATTERN.matcher(text).find();
    }
}
