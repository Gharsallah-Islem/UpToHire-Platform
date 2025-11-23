package com.utopiahire.backend.service;

import com.lowagie.text.*;
import com.lowagie.text.pdf.*;
import com.utopiahire.backend.domain.Resume;
import com.utopiahire.backend.service.JobMatcherService.JobMatch;
import lombok.extern.slf4j.Slf4j;
import org.jfree.chart.ChartFactory;
import org.jfree.chart.JFreeChart;
import org.jfree.chart.plot.PlotOrientation;
import org.jfree.chart.plot.SpiderWebPlot;
import org.jfree.data.category.DefaultCategoryDataset;
import org.springframework.stereotype.Service;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.*;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Slf4j
public class PdfReportService {

    private static final Color PRIMARY_COLOR = new Color(41, 128, 185);
    private static final Color SECONDARY_COLOR = new Color(52, 73, 94);
    private static final Color SUCCESS_COLOR = new Color(46, 204, 113);
    private static final Color WARNING_COLOR = new Color(230, 126, 34);
    private static final Color DANGER_COLOR = new Color(231, 76, 60);
    private static final Color LIGHT_GRAY = new Color(236, 240, 241);

    public byte[] generateCareerInsightsReport(Resume resume, List<JobMatch> jobMatches) throws Exception {
        log.info("Generating career insights PDF report for: {}", resume.getFileName());

        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        Document document = new Document(PageSize.A4, 50, 50, 50, 50);

        try {
            PdfWriter writer = PdfWriter.getInstance(document, outputStream);

            // Add page numbers and footer
            writer.setPageEvent(new PageEventHelper());

            document.open();

            // Title Page
            addTitlePage(document, resume);
            document.newPage();

            // Executive Summary
            addExecutiveSummary(document, resume, jobMatches);
            document.newPage();

            // Skills Analysis
            addSkillsAnalysis(document, resume, jobMatches);
            document.newPage();

            // Job Matches Section
            addJobMatchesSection(document, jobMatches);
            document.newPage();

            // Skill Gap Analysis
            addSkillGapAnalysis(document, jobMatches);
            document.newPage();

            // Learning Recommendations
            addLearningRecommendations(document, jobMatches);

            document.close();

            log.info("PDF report generated successfully. Size: {} bytes", outputStream.size());
            return outputStream.toByteArray();

        } catch (Exception e) {
            log.error("Error generating PDF report", e);
            throw e;
        }
    }

    private void addTitlePage(Document document, Resume resume) throws DocumentException {
        // Logo/Header space
        Paragraph header = new Paragraph("\n\n\n", FontFactory.getFont(FontFactory.HELVETICA, 12));
        document.add(header);

        // Main title
        Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 36, PRIMARY_COLOR);
        Paragraph title = new Paragraph("Career Insights Report", titleFont);
        title.setAlignment(Element.ALIGN_CENTER);
        document.add(title);

        // Subtitle
        Font subtitleFont = FontFactory.getFont(FontFactory.HELVETICA, 18, SECONDARY_COLOR);
        Paragraph subtitle = new Paragraph("\nAI-Powered Career Analysis & Job Matching", subtitleFont);
        subtitle.setAlignment(Element.ALIGN_CENTER);
        document.add(subtitle);

        // Candidate info
        document.add(new Paragraph("\n\n\n\n"));
        Font infoFont = FontFactory.getFont(FontFactory.HELVETICA, 12, SECONDARY_COLOR);

        if (resume.getContactInfo() != null && resume.getContactInfo().getName() != null) {
            Paragraph name = new Paragraph("Candidate: " + resume.getContactInfo().getName(),
                    FontFactory.getFont(FontFactory.HELVETICA_BOLD, 14));
            name.setAlignment(Element.ALIGN_CENTER);
            document.add(name);
        }

        if (resume.getContactInfo() != null && resume.getContactInfo().getEmail() != null) {
            Paragraph email = new Paragraph("Email: " + resume.getContactInfo().getEmail(), infoFont);
            email.setAlignment(Element.ALIGN_CENTER);
            document.add(email);
        }

        document.add(new Paragraph("\n\n"));

        // Date
        Font dateFont = FontFactory.getFont(FontFactory.HELVETICA, 10, Color.GRAY);
        Paragraph date = new Paragraph("Generated: " + new Date().toString(), dateFont);
        date.setAlignment(Element.ALIGN_CENTER);
        document.add(date);

        // Powered by
        document.add(new Paragraph("\n\n\n\n\n\n"));
        Font poweredFont = FontFactory.getFont(FontFactory.HELVETICA_OBLIQUE, 10, Color.GRAY);
        Paragraph powered = new Paragraph("Powered by UtopiaHire AI", poweredFont);
        powered.setAlignment(Element.ALIGN_CENTER);
        document.add(powered);
    }

    private void addExecutiveSummary(Document document, Resume resume, List<JobMatch> jobMatches)
            throws DocumentException {
        addSectionHeader(document, "Executive Summary");

        Font bodyFont = FontFactory.getFont(FontFactory.HELVETICA, 11);

        // Key metrics
        int totalSkills = resume.getSkills() != null ? resume.getSkills().size() : 0;
        int matchCount = jobMatches.size();
        double avgScore = jobMatches.stream()
                .mapToDouble(JobMatch::getScore)
                .average()
                .orElse(0.0) * 100; // Convert to percentage

        JobMatch topMatch = jobMatches.isEmpty() ? null : jobMatches.get(0);

        String summary = String.format(
                "This report provides a comprehensive analysis of your professional profile based on " +
                        "advanced AI algorithms. We've analyzed your resume containing %d skills and matched " +
                        "you with %d relevant job opportunities.\n\n" +
                        "Your profile shows an average compatibility score of %.1f%% with the analyzed positions. " +
                        "%s\n\n" +
                        "The following sections provide detailed insights into your strengths, opportunities for " +
                        "growth, and personalized recommendations to advance your career.",
                totalSkills,
                matchCount,
                avgScore,
                topMatch != null
                        ? String.format("Your strongest match is '%s' at %s with a %.0f%% compatibility score.",
                                topMatch.getJob().getTitle(), topMatch.getJob().getCompany(),
                                topMatch.getScore() * 100) // Convert to percentage
                        : "No matches found.");

        Paragraph summaryPara = new Paragraph(summary, bodyFont);
        summaryPara.setAlignment(Element.ALIGN_JUSTIFIED);
        summaryPara.setSpacingAfter(20);
        document.add(summaryPara);

        // Key highlights box
        addHighlightsBox(document, resume, jobMatches);
    }

    private void addHighlightsBox(Document document, Resume resume, List<JobMatch> jobMatches)
            throws DocumentException {
        PdfPTable table = new PdfPTable(2);
        table.setWidthPercentage(100);
        table.setSpacingBefore(10);

        Font labelFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, Color.WHITE);
        Font valueFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 14, PRIMARY_COLOR);

        addHighlightCell(table, "Total Skills",
                String.valueOf(resume.getSkills() != null ? resume.getSkills().size() : 0),
                labelFont, valueFont);

        addHighlightCell(table, "Job Matches",
                String.valueOf(jobMatches.size()),
                labelFont, valueFont);

        if (!jobMatches.isEmpty()) {
            addHighlightCell(table, "Top Match Score",
                    String.format("%.0f%%", jobMatches.get(0).getScore() * 100), // Convert to percentage
                    labelFont, valueFont);

            double avgScore = jobMatches.stream()
                    .mapToDouble(JobMatch::getScore)
                    .average()
                    .orElse(0.0) * 100; // Convert to percentage
            addHighlightCell(table, "Average Score",
                    String.format("%.0f%%", avgScore),
                    labelFont, valueFont);
        }

        document.add(table);
    }

    private void addHighlightCell(PdfPTable table, String label, String value,
            Font labelFont, Font valueFont) {
        PdfPCell cell = new PdfPCell();
        cell.setPadding(10);
        cell.setBackgroundColor(LIGHT_GRAY);
        cell.setBorder(Rectangle.BOX);
        cell.setBorderColor(Color.WHITE);
        cell.setBorderWidth(2);

        Paragraph labelPara = new Paragraph(label,
                FontFactory.getFont(FontFactory.HELVETICA, 9, Color.GRAY));
        labelPara.setAlignment(Element.ALIGN_CENTER);
        cell.addElement(labelPara);

        Paragraph valuePara = new Paragraph(value, valueFont);
        valuePara.setAlignment(Element.ALIGN_CENTER);
        cell.addElement(valuePara);

        table.addCell(cell);
    }

    private void addSkillsAnalysis(Document document, Resume resume, List<JobMatch> jobMatches)
            throws DocumentException {
        addSectionHeader(document, "Skills Analysis");

        if (resume.getSkills() == null || resume.getSkills().isEmpty()) {
            document.add(new Paragraph("No skills data available.",
                    FontFactory.getFont(FontFactory.HELVETICA, 11)));
            return;
        }

        // Categorize skills by frequency in job matches
        Map<String, Integer> skillDemand = new HashMap<>();
        for (JobMatch match : jobMatches) {
            for (String skill : match.getMatchedSkills()) {
                skillDemand.put(skill, skillDemand.getOrDefault(skill, 0) + 1);
            }
        }

        // Top demanded skills from your profile
        List<Map.Entry<String, Integer>> topSkills = skillDemand.entrySet().stream()
                .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
                .limit(10)
                .collect(Collectors.toList());

        if (!topSkills.isEmpty()) {
            addSubsectionHeader(document, "Your Most In-Demand Skills");

            PdfPTable table = new PdfPTable(3);
            table.setWidthPercentage(100);
            table.setWidths(new int[] { 5, 3, 2 });
            table.setSpacingBefore(10);
            table.setSpacingAfter(20);

            addTableHeader(table, "Skill", "Matched Jobs", "Demand");

            for (Map.Entry<String, Integer> entry : topSkills) {
                addTableCell(table, entry.getKey());
                addTableCell(table, String.valueOf(entry.getValue()));

                String demandLevel = entry.getValue() >= 5 ? "High" : entry.getValue() >= 3 ? "Medium" : "Low";
                Color demandColor = entry.getValue() >= 5 ? SUCCESS_COLOR
                        : entry.getValue() >= 3 ? WARNING_COLOR : DANGER_COLOR;
                addTableCell(table, demandLevel, demandColor);
            }

            document.add(table);
        }

        // All skills overview
        addSubsectionHeader(document, "Complete Skills Profile");

        Paragraph skillsPara = new Paragraph(
                String.join(", ", resume.getSkills()),
                FontFactory.getFont(FontFactory.HELVETICA, 10));
        skillsPara.setAlignment(Element.ALIGN_JUSTIFIED);
        skillsPara.setSpacingAfter(20);
        document.add(skillsPara);
    }

    private void addJobMatchesSection(Document document, List<JobMatch> jobMatches)
            throws DocumentException {
        addSectionHeader(document, "Top Job Matches");

        if (jobMatches.isEmpty()) {
            document.add(new Paragraph("No job matches found.",
                    FontFactory.getFont(FontFactory.HELVETICA, 11)));
            return;
        }

        Font bodyFont = FontFactory.getFont(FontFactory.HELVETICA, 10);

        for (int i = 0; i < Math.min(5, jobMatches.size()); i++) {
            JobMatch match = jobMatches.get(i);

            // Job card
            PdfPTable card = new PdfPTable(1);
            card.setWidthPercentage(100);
            card.setSpacingBefore(10);
            card.setSpacingAfter(10);

            PdfPCell cardCell = new PdfPCell();
            cardCell.setPadding(15);
            cardCell.setBackgroundColor(LIGHT_GRAY);

            // Job title and company
            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 14, PRIMARY_COLOR);
            Paragraph titlePara = new Paragraph(
                    String.format("#%d - %s", i + 1, match.getJob().getTitle()),
                    titleFont);
            cardCell.addElement(titlePara);

            Font companyFont = FontFactory.getFont(FontFactory.HELVETICA, 11, SECONDARY_COLOR);
            Paragraph companyPara = new Paragraph(
                    String.format("%s | %s", match.getJob().getCompany(), match.getJob().getLocation()),
                    companyFont);
            companyPara.setSpacingAfter(10);
            cardCell.addElement(companyPara);

            // Score bar
            addScoreBar(cardCell, match);

            // Matched skills
            if (!match.getMatchedSkills().isEmpty()) {
                Paragraph matchedLabel = new Paragraph("✓ Matched Skills:",
                        FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, SUCCESS_COLOR));
                matchedLabel.setSpacingBefore(10);
                cardCell.addElement(matchedLabel);

                Paragraph matchedSkills = new Paragraph(
                        String.join(", ", match.getMatchedSkills()),
                        FontFactory.getFont(FontFactory.HELVETICA, 9));
                cardCell.addElement(matchedSkills);
            }

            // Missing skills
            if (!match.getMissingSkills().isEmpty()) {
                Paragraph missingLabel = new Paragraph("⚠ Skills to Develop:",
                        FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, WARNING_COLOR));
                missingLabel.setSpacingBefore(5);
                cardCell.addElement(missingLabel);

                Paragraph missingSkills = new Paragraph(
                        String.join(", ", match.getMissingSkills()),
                        FontFactory.getFont(FontFactory.HELVETICA, 9));
                cardCell.addElement(missingSkills);
            }

            card.addCell(cardCell);
            document.add(card);
        }
    }

    private void addScoreBar(PdfPCell cell, JobMatch match) throws DocumentException {
        PdfPTable scoreTable = new PdfPTable(3);
        scoreTable.setWidthPercentage(100);
        scoreTable.setSpacingBefore(5);
        scoreTable.setSpacingAfter(5);

        addScoreMetric(scoreTable, "Overall Match", match.getScore() * 100); // Convert to percentage
        addScoreMetric(scoreTable, "Semantic Similarity", match.getSimilarityScore() * 100);
        addScoreMetric(scoreTable, "Skill Match", match.getSkillMatchScore() * 100);

        cell.addElement(scoreTable);
    }

    private void addScoreMetric(PdfPTable table, String label, double score) {
        PdfPCell cell = new PdfPCell();
        cell.setBorder(Rectangle.NO_BORDER);
        cell.setPadding(5);

        Font labelFont = FontFactory.getFont(FontFactory.HELVETICA, 8, Color.GRAY);
        Paragraph labelPara = new Paragraph(label, labelFont);
        cell.addElement(labelPara);

        Color scoreColor = score >= 70 ? SUCCESS_COLOR : score >= 50 ? WARNING_COLOR : DANGER_COLOR;
        Font scoreFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12, scoreColor);
        Paragraph scorePara = new Paragraph(String.format("%.0f%%", score), scoreFont);
        cell.addElement(scorePara);

        table.addCell(cell);
    }

    private void addSkillGapAnalysis(Document document, List<JobMatch> jobMatches)
            throws DocumentException {
        addSectionHeader(document, "Skill Gap Analysis");

        // Collect all missing skills across matches
        Map<String, Integer> missingSkillsCount = new HashMap<>();
        for (JobMatch match : jobMatches) {
            for (String skill : match.getMissingSkills()) {
                missingSkillsCount.put(skill, missingSkillsCount.getOrDefault(skill, 0) + 1);
            }
        }

        if (missingSkillsCount.isEmpty()) {
            Paragraph noneMsg = new Paragraph(
                    "Great news! Your skill set covers all requirements for the analyzed positions.",
                    FontFactory.getFont(FontFactory.HELVETICA, 11, SUCCESS_COLOR));
            document.add(noneMsg);
            return;
        }

        List<Map.Entry<String, Integer>> topGaps = missingSkillsCount.entrySet().stream()
                .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
                .limit(15)
                .collect(Collectors.toList());

        Paragraph intro = new Paragraph(
                "The following skills are commonly requested in your target jobs but not currently in your profile. " +
                        "Developing these skills can significantly increase your job market competitiveness.\n\n",
                FontFactory.getFont(FontFactory.HELVETICA, 10));
        intro.setAlignment(Element.ALIGN_JUSTIFIED);
        document.add(intro);

        PdfPTable table = new PdfPTable(3);
        table.setWidthPercentage(100);
        table.setWidths(new int[] { 5, 2, 3 });
        table.setSpacingBefore(10);

        addTableHeader(table, "Missing Skill", "Frequency", "Priority");

        for (Map.Entry<String, Integer> entry : topGaps) {
            addTableCell(table, entry.getKey());
            addTableCell(table, String.valueOf(entry.getValue()));

            String priority = entry.getValue() >= 5 ? "Critical" : entry.getValue() >= 3 ? "High" : "Medium";
            Color priorityColor = entry.getValue() >= 5 ? DANGER_COLOR
                    : entry.getValue() >= 3 ? WARNING_COLOR : PRIMARY_COLOR;
            addTableCell(table, priority, priorityColor);
        }

        document.add(table);
    }

    private void addLearningRecommendations(Document document, List<JobMatch> jobMatches)
            throws DocumentException {
        addSectionHeader(document, "Personalized Learning Path");

        // Collect missing skills
        Map<String, Integer> missingSkills = new HashMap<>();
        for (JobMatch match : jobMatches) {
            for (String skill : match.getMissingSkills()) {
                missingSkills.put(skill, missingSkills.getOrDefault(skill, 0) + 1);
            }
        }

        if (missingSkills.isEmpty()) {
            Paragraph congrats = new Paragraph(
                    "Congratulations! Your current skill set aligns well with the analyzed positions. " +
                            "Continue to stay updated with industry trends and deepen your expertise in your core competencies.",
                    FontFactory.getFont(FontFactory.HELVETICA, 11));
            congrats.setAlignment(Element.ALIGN_JUSTIFIED);
            document.add(congrats);
            return;
        }

        Paragraph intro = new Paragraph(
                "Based on your skill gap analysis, we recommend the following learning priorities:\n\n",
                FontFactory.getFont(FontFactory.HELVETICA, 10));
        document.add(intro);

        List<Map.Entry<String, Integer>> prioritySkills = missingSkills.entrySet().stream()
                .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
                .limit(10)
                .collect(Collectors.toList());

        int rank = 1;
        for (Map.Entry<String, Integer> entry : prioritySkills) {
            addLearningRecommendation(document, rank++, entry.getKey(), entry.getValue(), jobMatches.size());
        }

        // General tips
        document.add(new Paragraph("\n"));
        addSubsectionHeader(document, "Learning Tips");

        List<String> tips = Arrays.asList(
                "Focus on high-priority skills that appear in multiple job requirements",
                "Consider online courses, certifications, and hands-on projects",
                "Build a portfolio showcasing your new skills through GitHub projects",
                "Join professional communities and attend industry events",
                "Practice consistently and seek mentorship from experienced professionals");

        com.lowagie.text.List tipsList = new com.lowagie.text.List(com.lowagie.text.List.UNORDERED);
        Font tipFont = FontFactory.getFont(FontFactory.HELVETICA, 10);

        for (String tip : tips) {
            ListItem item = new ListItem(tip, tipFont);
            tipsList.add(item);
        }

        document.add(tipsList);
    }

    private void addLearningRecommendation(Document document, int rank, String skill,
            int frequency, int totalJobs) throws DocumentException {
        double percentage = (frequency * 100.0) / totalJobs;

        Font rankFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 11, PRIMARY_COLOR);
        Font skillFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 11);
        Font detailFont = FontFactory.getFont(FontFactory.HELVETICA, 9, Color.GRAY);

        Chunk rankChunk = new Chunk(String.format("%d. ", rank), rankFont);
        Chunk skillChunk = new Chunk(skill, skillFont);
        Chunk detailChunk = new Chunk(
                String.format(" - Required by %.0f%% of matched jobs", percentage),
                detailFont);

        Paragraph para = new Paragraph();
        para.add(rankChunk);
        para.add(skillChunk);
        para.add(detailChunk);
        para.setSpacingAfter(8);

        document.add(para);
    }

    private void addSectionHeader(Document document, String title) throws DocumentException {
        Font headerFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18, PRIMARY_COLOR);
        Paragraph header = new Paragraph(title, headerFont);
        header.setSpacingBefore(10);
        header.setSpacingAfter(15);

        // Add underline
        PdfPTable line = new PdfPTable(1);
        line.setWidthPercentage(100);
        line.setSpacingAfter(10);
        PdfPCell cell = new PdfPCell();
        cell.setBorder(Rectangle.BOTTOM);
        cell.setBorderColor(PRIMARY_COLOR);
        cell.setBorderWidth(2);
        cell.setFixedHeight(0);
        line.addCell(cell);

        document.add(header);
        document.add(line);
    }

    private void addSubsectionHeader(Document document, String title) throws DocumentException {
        Font font = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 13, SECONDARY_COLOR);
        Paragraph header = new Paragraph(title, font);
        header.setSpacingBefore(10);
        header.setSpacingAfter(8);
        document.add(header);
    }

    private void addTableHeader(PdfPTable table, String... headers) {
        Font headerFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, Color.WHITE);

        for (String header : headers) {
            PdfPCell cell = new PdfPCell(new Phrase(header, headerFont));
            cell.setBackgroundColor(PRIMARY_COLOR);
            cell.setPadding(8);
            cell.setHorizontalAlignment(Element.ALIGN_CENTER);
            table.addCell(cell);
        }
    }

    private void addTableCell(PdfPTable table, String content) {
        addTableCell(table, content, Color.BLACK);
    }

    private void addTableCell(PdfPTable table, String content, Color color) {
        Font cellFont = FontFactory.getFont(FontFactory.HELVETICA, 9, color);
        PdfPCell cell = new PdfPCell(new Phrase(content, cellFont));
        cell.setPadding(6);
        cell.setHorizontalAlignment(Element.ALIGN_CENTER);
        cell.setBackgroundColor(Color.WHITE);
        table.addCell(cell);
    }

    // Page event helper for page numbers and footer
    static class PageEventHelper extends PdfPageEventHelper {
        @Override
        public void onEndPage(PdfWriter writer, Document document) {
            Font footerFont = FontFactory.getFont(FontFactory.HELVETICA, 8, Color.GRAY);

            // Page number
            Phrase pageNum = new Phrase("Page " + writer.getPageNumber(), footerFont);
            ColumnText.showTextAligned(writer.getDirectContent(),
                    Element.ALIGN_CENTER, pageNum,
                    document.getPageSize().getWidth() / 2,
                    document.bottom() - 10, 0);

            // Footer text
            Phrase footer = new Phrase("UtopiaHire - AI-Powered Career Insights", footerFont);
            ColumnText.showTextAligned(writer.getDirectContent(),
                    Element.ALIGN_CENTER, footer,
                    document.getPageSize().getWidth() / 2,
                    document.bottom() - 20, 0);
        }
    }
}
