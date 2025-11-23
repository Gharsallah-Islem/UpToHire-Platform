package com.utopiahire.backend.util;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.MessageSource;
import org.springframework.stereotype.Component;

import java.util.Locale;

/**
 * Utility class for internationalization (i18n) support.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class I18nUtils {

    private final MessageSource messageSource;

    /**
     * Get localized message by key and language code.
     */
    public String getMessage(String key, String languageCode) {
        Locale locale = getLocale(languageCode);
        return messageSource.getMessage(key, null, key, locale);
    }

    /**
     * Get localized message with parameters.
     */
    public String getMessage(String key, String languageCode, Object... params) {
        Locale locale = getLocale(languageCode);
        return messageSource.getMessage(key, params, key, locale);
    }

    /**
     * Convert language code to Locale.
     */
    public Locale getLocale(String languageCode) {
        if (languageCode == null || languageCode.isEmpty()) {
            return Locale.ENGLISH;
        }

        return switch (languageCode.toLowerCase()) {
            case "ar", "arabic" -> Locale.forLanguageTag("ar");
            case "fr", "french" -> Locale.FRENCH;
            default -> Locale.ENGLISH;
        };
    }

    /**
     * Get language name from code.
     */
    public String getLanguageName(String languageCode) {
        return switch (languageCode.toLowerCase()) {
            case "ar" -> "Arabic";
            case "fr" -> "French";
            case "en" -> "English";
            default -> "English";
        };
    }
}
