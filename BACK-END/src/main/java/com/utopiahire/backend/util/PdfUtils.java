package com.utopiahire.backend.util;

import com.lowagie.text.*;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import lombok.extern.slf4j.Slf4j;

import java.awt.Color;

/**
 * Utility class for PDF generation and formatting using OpenPDF.
 */
@Slf4j
public class PdfUtils {

    private static final Font TITLE_FONT = new Font(Font.HELVETICA, 18, Font.BOLD, Color.BLACK);
    private static final Font HEADING_FONT = new Font(Font.HELVETICA, 14, Font.BOLD, new Color(41, 128, 185));
    private static final Font NORMAL_FONT = new Font(Font.HELVETICA, 11, Font.NORMAL, Color.BLACK);
    private static final Font SMALL_FONT = new Font(Font.HELVETICA, 9, Font.NORMAL, Color.GRAY);

    /**
     * Create a new PDF document.
     */
    public static Document createDocument() {
        return new Document(PageSize.A4, 36, 36, 54, 54);
    }

    /**
     * Add title to document.
     */
    public static void addTitle(Document document, String title) throws DocumentException {
        Paragraph titleParagraph = new Paragraph(title, TITLE_FONT);
        titleParagraph.setAlignment(Element.ALIGN_CENTER);
        titleParagraph.setSpacingAfter(20);
        document.add(titleParagraph);
    }

    /**
     * Add heading to document.
     */
    public static void addHeading(Document document, String heading) throws DocumentException {
        Paragraph headingParagraph = new Paragraph(heading, HEADING_FONT);
        headingParagraph.setSpacingBefore(10);
        headingParagraph.setSpacingAfter(10);
        document.add(headingParagraph);
    }

    /**
     * Add paragraph with normal styling.
     */
    public static void addParagraph(Document document, String text) throws DocumentException {
        Paragraph paragraph = new Paragraph(text, NORMAL_FONT);
        paragraph.setSpacingAfter(10);
        paragraph.setAlignment(Element.ALIGN_JUSTIFIED);
        document.add(paragraph);
    }

    /**
     * Add a table to the document.
     */
    public static void addTable(Document document, String[][] data, String[] headers) throws DocumentException {
        if (data == null || data.length == 0) {
            return;
        }

        int columns = headers != null ? headers.length : data[0].length;
        PdfPTable table = new PdfPTable(columns);
        table.setWidthPercentage(100);
        table.setSpacingBefore(10);
        table.setSpacingAfter(10);

        // Add headers if provided
        if (headers != null) {
            for (String header : headers) {
                PdfPCell cell = new PdfPCell(new Phrase(header, HEADING_FONT));
                cell.setBackgroundColor(new Color(52, 152, 219));
                cell.setPadding(8);
                cell.setHorizontalAlignment(Element.ALIGN_CENTER);
                table.addCell(cell);
            }
        }

        // Add data rows
        for (String[] row : data) {
            for (String cell : row) {
                PdfPCell dataCell = new PdfPCell(new Phrase(cell != null ? cell : "", NORMAL_FONT));
                dataCell.setPadding(5);
                table.addCell(dataCell);
            }
        }

        document.add(table);
    }

    /**
     * Add a bullet list to the document.
     */
    public static void addBulletList(Document document, java.util.List<String> items) throws DocumentException {
        List list = new List(List.UNORDERED);
        list.setListSymbol("•");
        list.setIndentationLeft(20);

        for (String item : items) {
            ListItem listItem = new ListItem(item, NORMAL_FONT);
            list.add(listItem);
        }

        document.add(list);
    }

    /**
     * Add a horizontal line separator.
     */
    public static void addSeparator(Document document) throws DocumentException {
        Paragraph separator = new Paragraph("_".repeat(80), SMALL_FONT);
        separator.setAlignment(Element.ALIGN_CENTER);
        document.add(separator);
    }

    /**
     * Add footer text.
     */
    public static void addFooter(Document document, String footerText) throws DocumentException {
        Paragraph footer = new Paragraph(footerText, SMALL_FONT);
        footer.setAlignment(Element.ALIGN_CENTER);
        footer.setSpacingBefore(20);
        document.add(footer);
    }

    /**
     * Create a colored box for highlighting information.
     */
    public static void addHighlightBox(Document document, String title, String content) throws DocumentException {
        PdfPTable table = new PdfPTable(1);
        table.setWidthPercentage(100);
        table.setSpacingBefore(10);
        table.setSpacingAfter(10);

        PdfPCell cell = new PdfPCell();
        cell.setBackgroundColor(new Color(236, 240, 241));
        cell.setPadding(10);
        cell.setBorder(Rectangle.NO_BORDER);

        Paragraph titlePara = new Paragraph(title, HEADING_FONT);
        Paragraph contentPara = new Paragraph(content, NORMAL_FONT);

        cell.addElement(titlePara);
        cell.addElement(contentPara);
        table.addCell(cell);

        document.add(table);
    }
}
