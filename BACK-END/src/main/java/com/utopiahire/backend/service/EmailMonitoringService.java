package com.utopiahire.backend.service;

import com.utopiahire.backend.model.Application;
import com.utopiahire.backend.model.Application.ApplicationStatus;
import com.utopiahire.backend.model.User;
import com.utopiahire.backend.repository.ApplicationRepository;
import com.utopiahire.backend.repository.UserRepository;
import jakarta.mail.*;
import jakarta.mail.internet.InternetAddress;
import jakarta.mail.search.FlagTerm;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Service for monitoring email inbox for job application responses.
 * Multi-user system: Each user can configure their own email credentials.
 * Automatically detects interview invites, rejections, and updates application
 * status.
 */
@Service
@Slf4j
@RequiredArgsConstructor
public class EmailMonitoringService {

    private final ApplicationRepository applicationRepository;
    private final UserRepository userRepository;

    // Keywords for detecting interview invitations
    private static final String[] INTERVIEW_KEYWORDS = {
            "interview", "schedule", "next step", "phone screen",
            "video call", "meet with", "technical round", "assessment",
            "coding challenge", "available to meet"
    };

    // Keywords for detecting rejections
    private static final String[] REJECTION_KEYWORDS = {
            "unfortunately", "not moving forward", "other candidates",
            "position has been filled", "not selected", "decided to pursue",
            "regret to inform", "not the right fit"
    };

    // Keywords for detecting offers
    private static final String[] OFFER_KEYWORDS = {
            "offer", "congratulations", "pleased to extend",
            "join our team", "compensation package", "start date"
    };

    /**
     * Monitor email inbox every 30 minutes for ALL users with email monitoring
     * enabled
     */
    @Scheduled(cron = "0 */30 * * * *") // Every 30 minutes
    public void monitorAllUsersInboxes() {
        log.info("📧 Starting scheduled email monitoring for all users...");

        // Get all users with email monitoring enabled
        List<User> usersWithMonitoring = userRepository.findAll().stream()
                .filter(User::isEmailMonitoringEnabled)
                .filter(user -> user.getMonitoringEmail() != null && !user.getMonitoringEmail().isEmpty())
                .filter(user -> user.getMonitoringEmailPassword() != null
                        && !user.getMonitoringEmailPassword().isEmpty())
                .toList();

        if (usersWithMonitoring.isEmpty()) {
            log.info("📧 No users have email monitoring configured");
            return;
        }

        log.info("📧 Monitoring {} user inboxes", usersWithMonitoring.size());

        for (User user : usersWithMonitoring) {
            try {
                log.info("📧 Checking inbox for user: {}", user.getUsername());
                checkInboxForUser(user);
            } catch (Exception e) {
                log.error("❌ Error monitoring inbox for user {}: {}", user.getUsername(), e.getMessage(), e);
            }
        }

        log.info("✅ Completed email monitoring for all users");
    }

    /**
     * Manually trigger inbox check for a specific user (called from API)
     */
    public Map<String, Object> checkInboxNow(User user) {
        Map<String, Object> result = new HashMap<>();

        try {
            if (!user.isEmailMonitoringEnabled()) {
                result.put("status", "disabled");
                result.put("message", "Email monitoring is not enabled for your account");
                return result;
            }

            if (user.getMonitoringEmail() == null || user.getMonitoringEmail().isEmpty() ||
                    user.getMonitoringEmailPassword() == null || user.getMonitoringEmailPassword().isEmpty()) {
                result.put("status", "not_configured");
                result.put("message", "Email monitoring credentials not configured");
                return result;
            }

            int processedCount = checkInboxForUser(user);

            result.put("status", "success");
            result.put("message", "Inbox checked successfully");
            result.put("emailsProcessed", processedCount);
            result.put("user", user.getUsername());

            return result;

        } catch (Exception e) {
            log.error("❌ Error checking inbox for user {}: {}", user.getUsername(), e.getMessage(), e);
            result.put("status", "error");
            result.put("message", "Error checking inbox: " + e.getMessage());
            return result;
        }
    }

    /**
     * Check inbox for a specific user's unread job application responses
     */
    private int checkInboxForUser(User user) throws Exception {
        // Connect to email server using user's credentials
        Properties props = new Properties();
        props.put("mail.store.protocol", "imaps");
        props.put("mail.imaps.host", user.getMonitoringEmailHost());
        props.put("mail.imaps.port", user.getMonitoringEmailPort());
        props.put("mail.imaps.ssl.enable", "true");

        Session session = Session.getInstance(props);
        Store store = session.getStore("imaps");

        try {
            store.connect(user.getMonitoringEmailHost(), user.getMonitoringEmail(), user.getMonitoringEmailPassword());
            log.info("✅ Connected to email server for user {}: {}", user.getUsername(), user.getMonitoringEmailHost());

            // Open inbox
            Folder inbox = store.getFolder("INBOX");
            inbox.open(Folder.READ_WRITE);

            // Get unread messages
            Message[] messages = inbox.search(new FlagTerm(new Flags(Flags.Flag.SEEN), false));
            log.info("📬 Found {} unread messages for user {}", messages.length, user.getUsername());

            int processedCount = 0;
            for (Message message : messages) {
                try {
                    if (processEmailMessage(message, user)) {
                        processedCount++;
                    }
                } catch (Exception e) {
                    log.error("❌ Error processing message: {}", e.getMessage());
                }
            }

            log.info("✅ Processed {} job-related emails for user {}", processedCount, user.getUsername());

            inbox.close(false);
            return processedCount;
        } finally {
            store.close();
        }
    }

    /**
     * Process individual email message to detect job application responses
     */
    private boolean processEmailMessage(Message message, User user) throws Exception {
        String subject = message.getSubject();
        String from = getFromAddress(message);
        String content = getMessageContent(message);

        log.debug("📧 Processing email from: {}, subject: {}", from, subject);

        // Check if email is job-related
        if (!isJobRelatedEmail(subject, content, from)) {
            return false;
        }

        // Extract company name from email
        String company = extractCompanyName(from, subject, content);

        // Find matching applications
        List<Application> matchingApps = findMatchingApplications(company, from);

        if (matchingApps.isEmpty()) {
            log.debug("No matching applications found for company: {} (user: {})", company, user.getUsername());
            return false;
        }

        // Detect response type and update application status
        ApplicationStatus newStatus = detectResponseType(subject, content);

        for (Application app : matchingApps) {
            // Only update applications belonging to this user
            if (app.getUser() != null && app.getUser().getId().equals(user.getId())) {
                updateApplicationStatus(app, newStatus, subject, content);
            }
        }

        return true;
    }

    /**
     * Check if email is job/recruitment related
     */
    private boolean isJobRelatedEmail(String subject, String content, String from) {
        String combined = (subject + " " + content + " " + from).toLowerCase();

        // Check for job-related keywords
        String[] jobKeywords = {
                "application", "position", "role", "job", "recruitment",
                "hiring", "hr", "talent", "career", "opportunity"
        };

        for (String keyword : jobKeywords) {
            if (combined.contains(keyword)) {
                return true;
            }
        }

        return false;
    }

    /**
     * Detect type of response (interview, rejection, offer, etc.)
     */
    private ApplicationStatus detectResponseType(String subject, String content) {
        String combined = (subject + " " + content).toLowerCase();

        // Check for interview invitation
        for (String keyword : INTERVIEW_KEYWORDS) {
            if (combined.contains(keyword)) {
                return ApplicationStatus.INTERVIEW;
            }
        }

        // Check for rejection
        for (String keyword : REJECTION_KEYWORDS) {
            if (combined.contains(keyword)) {
                return ApplicationStatus.REJECTED;
            }
        }

        // Check for offer
        for (String keyword : OFFER_KEYWORDS) {
            if (combined.contains(keyword)) {
                return ApplicationStatus.INTERVIEW; // Mark as interview for now, user can manually update
            }
        }

        // Default to reviewed
        return ApplicationStatus.REVIEWED;
    }

    /**
     * Update application status based on email response
     */
    private void updateApplicationStatus(Application app, ApplicationStatus newStatus,
            String emailSubject, String emailContent) {

        ApplicationStatus oldStatus = app.getStatus();

        // Only update if new status is "higher priority"
        if (shouldUpdateStatus(oldStatus, newStatus)) {
            app.setStatus(newStatus);
            applicationRepository.save(app);

            log.info("✅ Updated application {} status: {} → {} (Company: {})",
                    app.getId(), oldStatus, newStatus, app.getJobId());

            // TODO: Send notification to user (implement NotificationService)
            // notificationService.sendApplicationUpdate(app, emailSubject);
        }
    }

    /**
     * Determine if status should be updated based on priority
     */
    private boolean shouldUpdateStatus(ApplicationStatus current, ApplicationStatus newStatus) {
        // Priority: REJECTED > INTERVIEW > REVIEWED > PENDING
        int currentPriority = getStatusPriority(current);
        int newPriority = getStatusPriority(newStatus);

        return newPriority > currentPriority;
    }

    /**
     * Get status priority (higher = more important)
     */
    private int getStatusPriority(ApplicationStatus status) {
        return switch (status) {
            case PENDING -> 1;
            case REVIEWED -> 2;
            case INTERVIEW -> 3;
            case REJECTED -> 4;
            case WITHDRAWN -> 0;
        };
    }

    /**
     * Find applications matching company or sender email
     */
    private List<Application> findMatchingApplications(String company, String email) {
        // Get all pending/reviewed applications
        List<Application> allApps = applicationRepository.findAll();

        List<Application> matching = new ArrayList<>();
        for (Application app : allApps) {
            // Skip already finalized applications
            if (app.getStatus() == ApplicationStatus.REJECTED ||
                    app.getStatus() == ApplicationStatus.WITHDRAWN) {
                continue;
            }

            // Check if job ID contains company name
            String jobId = app.getJobId().toLowerCase();
            if (jobId.contains(company.toLowerCase())) {
                matching.add(app);
            }
        }

        return matching;
    }

    /**
     * Extract company name from email address or content
     */
    private String extractCompanyName(String email, String subject, String content) {
        // Try to extract from email domain
        if (email.contains("@")) {
            String domain = email.substring(email.indexOf("@") + 1);
            // Remove common email provider domains
            if (!domain.contains("gmail") && !domain.contains("yahoo") &&
                    !domain.contains("outlook") && !domain.contains("hotmail")) {
                return domain.split("\\.")[0]; // Get first part of domain
            }
        }

        // Try to extract from subject line (e.g., "Your Application at Google")
        Pattern pattern = Pattern.compile("at\\s+([A-Z][a-zA-Z]+)", Pattern.CASE_INSENSITIVE);
        Matcher matcher = pattern.matcher(subject);
        if (matcher.find()) {
            return matcher.group(1);
        }

        // Fallback to "Unknown"
        return "Unknown";
    }

    /**
     * Get sender email address
     */
    private String getFromAddress(Message message) throws MessagingException {
        Address[] froms = message.getFrom();
        if (froms != null && froms.length > 0) {
            InternetAddress address = (InternetAddress) froms[0];
            return address.getAddress();
        }
        return "";
    }

    /**
     * Get email message content as text
     */
    private String getMessageContent(Message message) throws Exception {
        Object content = message.getContent();

        if (content instanceof String) {
            return (String) content;
        } else if (content instanceof Multipart) {
            Multipart multipart = (Multipart) content;
            StringBuilder sb = new StringBuilder();

            for (int i = 0; i < multipart.getCount(); i++) {
                BodyPart bodyPart = multipart.getBodyPart(i);
                if (bodyPart.isMimeType("text/plain")) {
                    sb.append(bodyPart.getContent().toString());
                } else if (bodyPart.isMimeType("text/html")) {
                    // Strip HTML tags for analysis
                    String html = bodyPart.getContent().toString();
                    sb.append(html.replaceAll("<[^>]*>", " "));
                }
            }

            return sb.toString();
        }

        return "";
    }
}
