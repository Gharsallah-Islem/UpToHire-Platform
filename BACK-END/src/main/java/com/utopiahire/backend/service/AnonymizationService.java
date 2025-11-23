package com.utopiahire.backend.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.List;
import java.util.ArrayList;

/**
 * Service for anonymizing sensitive personal information (PII) from resume text
 * Privacy-first approach: Remove names, emails, phones, addresses before
 * storage
 */
@Service
@Slf4j
public class AnonymizationService {

    // Regex patterns for PII detection
    private static final Pattern EMAIL_PATTERN = Pattern.compile(
            "\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Z|a-z]{2,}\\b");

    private static final Pattern PHONE_PATTERN = Pattern.compile(
            "\\b(?:\\+?\\d{1,3}[-.\\s]?)?(?:\\(?\\d{2,4}\\)?[-.\\s]?)?\\d{3,4}[-.\\s]?\\d{3,4}\\b");

    private static final Pattern ADDRESS_PATTERN = Pattern.compile(
            "\\b\\d+\\s+[A-Za-z\\s]+(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Lane|Ln|Drive|Dr|Court|Ct|Circle|Cir)\\b",
            Pattern.CASE_INSENSITIVE);

    private static final Pattern ZIP_CODE_PATTERN = Pattern.compile(
            "\\b\\d{5}(?:-\\d{4})?\\b");

    // Common name prefixes/titles to help identify names
    private static final List<String> NAME_PREFIXES = List.of(
            "Mr.", "Ms.", "Mrs.", "Dr.", "Prof.", "M.", "Mme.", "Mlle.");

    // Placeholder replacements for anonymized data
    private static final String EMAIL_PLACEHOLDER = "[EMAIL_REDACTED]";
    private static final String PHONE_PLACEHOLDER = "[PHONE_REDACTED]";
    private static final String ADDRESS_PLACEHOLDER = "[ADDRESS_REDACTED]";
    private static final String NAME_PLACEHOLDER = "[NAME_REDACTED]";

    /**
     * Anonymize all PII from resume text
     * 
     * @param text Original resume text
     * @return Anonymized text with PII removed
     */
    public String anonymizeResumeText(String text) {
        if (text == null || text.isEmpty()) {
            return text;
        }

        log.info("🔒 Anonymizing resume text ({} chars)", text.length());

        String anonymized = text;
        int piiCount = 0;

        // 1. Remove email addresses
        Matcher emailMatcher = EMAIL_PATTERN.matcher(anonymized);
        int emailCount = 0;
        while (emailMatcher.find()) {
            emailCount++;
        }
        anonymized = emailMatcher.replaceAll(EMAIL_PLACEHOLDER);
        piiCount += emailCount;
        log.debug("   ✓ Removed {} email addresses", emailCount);

        // 2. Remove phone numbers
        Matcher phoneMatcher = PHONE_PATTERN.matcher(anonymized);
        int phoneCount = 0;
        while (phoneMatcher.find()) {
            phoneCount++;
        }
        anonymized = phoneMatcher.replaceAll(PHONE_PLACEHOLDER);
        piiCount += phoneCount;
        log.debug("   ✓ Removed {} phone numbers", phoneCount);

        // 3. Remove addresses
        Matcher addressMatcher = ADDRESS_PATTERN.matcher(anonymized);
        int addressCount = 0;
        while (addressMatcher.find()) {
            addressCount++;
        }
        anonymized = addressMatcher.replaceAll(ADDRESS_PLACEHOLDER);
        piiCount += addressCount;
        log.debug("   ✓ Removed {} addresses", addressCount);

        // 4. Remove ZIP codes
        Matcher zipMatcher = ZIP_CODE_PATTERN.matcher(anonymized);
        int zipCount = 0;
        while (zipMatcher.find()) {
            zipCount++;
        }
        anonymized = zipMatcher.replaceAll("");
        piiCount += zipCount;
        log.debug("   ✓ Removed {} ZIP codes", zipCount);

        // 5. Remove names from header (first 5 lines typically contain name)
        anonymized = anonymizeNamesInHeader(anonymized);

        log.info("✅ Anonymization complete: {} PII items removed", piiCount);

        return anonymized;
    }

    /**
     * Anonymize names that typically appear in resume header
     * Looks for capitalized words in first few lines
     */
    private String anonymizeNamesInHeader(String text) {
        String[] lines = text.split("\\n");
        StringBuilder result = new StringBuilder();

        for (int i = 0; i < lines.length; i++) {
            String line = lines[i];

            // Only anonymize potential names in first 5 lines (header section)
            if (i < 5) {
                // Check if line contains name prefixes (Mr., Ms., Dr., etc.)
                for (String prefix : NAME_PREFIXES) {
                    if (line.contains(prefix)) {
                        // Replace "Mr. John Doe" style patterns
                        line = line.replaceAll(
                                prefix + "\\s+[A-Z][a-z]+(?:\\s+[A-Z][a-z]+)*",
                                NAME_PLACEHOLDER);
                    }
                }

                // If line is short (< 50 chars) and contains mostly capitalized words,
                // it's likely a name
                if (line.length() < 50 && isLikelyNameLine(line)) {
                    line = NAME_PLACEHOLDER;
                    log.debug("   ✓ Removed name from header: line {}", i + 1);
                }
            }

            result.append(line);
            if (i < lines.length - 1) {
                result.append("\n");
            }
        }

        return result.toString();
    }

    /**
     * Check if a line is likely to contain a person's name
     * Heuristic: Short line with mostly capitalized words
     */
    private boolean isLikelyNameLine(String line) {
        String trimmed = line.trim();

        // Skip empty lines or lines with special characters
        if (trimmed.isEmpty() || trimmed.matches(".*[0-9@#$%^&*()].*")) {
            return false;
        }

        // Count capitalized words
        String[] words = trimmed.split("\\s+");
        if (words.length > 4) {
            return false; // Name lines are typically 1-3 words
        }

        int capitalizedCount = 0;
        for (String word : words) {
            if (!word.isEmpty() && Character.isUpperCase(word.charAt(0))) {
                capitalizedCount++;
            }
        }

        // If more than 50% of words are capitalized, likely a name
        return (double) capitalizedCount / words.length > 0.5;
    }

    /**
     * Anonymize email address specifically
     */
    public String anonymizeEmail(String email) {
        if (email == null || email.isEmpty()) {
            return email;
        }

        Matcher matcher = EMAIL_PATTERN.matcher(email);
        if (matcher.find()) {
            return EMAIL_PLACEHOLDER;
        }

        return email;
    }

    /**
     * Anonymize phone number specifically
     */
    public String anonymizePhone(String phone) {
        if (phone == null || phone.isEmpty()) {
            return phone;
        }

        Matcher matcher = PHONE_PATTERN.matcher(phone);
        if (matcher.find()) {
            return PHONE_PLACEHOLDER;
        }

        return phone;
    }

    /**
     * Check if text contains any PII
     * Useful for validation before storage
     */
    public boolean containsPII(String text) {
        if (text == null || text.isEmpty()) {
            return false;
        }

        return EMAIL_PATTERN.matcher(text).find() ||
                PHONE_PATTERN.matcher(text).find() ||
                ADDRESS_PATTERN.matcher(text).find() ||
                ZIP_CODE_PATTERN.matcher(text).find();
    }

    /**
     * Get anonymization report for transparency
     */
    public AnonymizationReport generateReport(String originalText, String anonymizedText) {
        AnonymizationReport report = new AnonymizationReport();

        report.setOriginalLength(originalText.length());
        report.setAnonymizedLength(anonymizedText.length());

        // Count removed items
        Matcher emailMatcher = EMAIL_PATTERN.matcher(originalText);
        while (emailMatcher.find()) {
            report.incrementEmailsRemoved();
        }

        Matcher phoneMatcher = PHONE_PATTERN.matcher(originalText);
        while (phoneMatcher.find()) {
            report.incrementPhonesRemoved();
        }

        Matcher addressMatcher = ADDRESS_PATTERN.matcher(originalText);
        while (addressMatcher.find()) {
            report.incrementAddressesRemoved();
        }

        report.setPiiRemaining(containsPII(anonymizedText));

        return report;
    }

    /**
     * Report class for anonymization statistics
     */
    public static class AnonymizationReport {
        private int originalLength;
        private int anonymizedLength;
        private int emailsRemoved;
        private int phonesRemoved;
        private int addressesRemoved;
        private boolean piiRemaining;

        public void incrementEmailsRemoved() {
            this.emailsRemoved++;
        }

        public void incrementPhonesRemoved() {
            this.phonesRemoved++;
        }

        public void incrementAddressesRemoved() {
            this.addressesRemoved++;
        }

        public int getTotalPiiRemoved() {
            return emailsRemoved + phonesRemoved + addressesRemoved;
        }

        // Getters and Setters
        public int getOriginalLength() {
            return originalLength;
        }

        public void setOriginalLength(int originalLength) {
            this.originalLength = originalLength;
        }

        public int getAnonymizedLength() {
            return anonymizedLength;
        }

        public void setAnonymizedLength(int anonymizedLength) {
            this.anonymizedLength = anonymizedLength;
        }

        public int getEmailsRemoved() {
            return emailsRemoved;
        }

        public int getPhonesRemoved() {
            return phonesRemoved;
        }

        public int getAddressesRemoved() {
            return addressesRemoved;
        }

        public boolean isPiiRemaining() {
            return piiRemaining;
        }

        public void setPiiRemaining(boolean piiRemaining) {
            this.piiRemaining = piiRemaining;
        }

        @Override
        public String toString() {
            return String.format(
                    "AnonymizationReport{emails=%d, phones=%d, addresses=%d, total=%d, piiRemaining=%s}",
                    emailsRemoved, phonesRemoved, addressesRemoved, getTotalPiiRemoved(), piiRemaining);
        }
    }
}
