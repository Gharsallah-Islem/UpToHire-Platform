package com.utopiahire.backend.util;

import com.opencsv.CSVReader;
import com.opencsv.exceptions.CsvException;
import com.utopiahire.backend.domain.Job;
import lombok.extern.slf4j.Slf4j;

import java.io.FileReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/**
 * Utility class for loading job data from CSV files.
 */
@Slf4j
public class CsvLoader {

    /**
     * Load jobs from CSV file in resources.
     * Expected CSV format:
     * title,description,location,company,experienceLevel,employmentType,source,url
     */
    public static List<Job> loadJobsFromResource(String resourcePath) {
        List<Job> jobs = new ArrayList<>();

        try (InputStream inputStream = CsvLoader.class.getClassLoader().getResourceAsStream(resourcePath);
                CSVReader csvReader = new CSVReader(new InputStreamReader(inputStream))) {

            if (inputStream == null) {
                log.error("CSV resource not found: {}", resourcePath);
                return jobs;
            }

            List<String[]> records = csvReader.readAll();

            // Skip header row
            boolean firstRow = true;
            for (String[] record : records) {
                if (firstRow) {
                    firstRow = false;
                    continue;
                }

                if (record.length >= 3) {
                    Job job = Job.builder()
                            .id(UUID.randomUUID().toString())
                            .title(record[0])
                            .description(record.length > 1 ? record[1] : "")
                            .location(record.length > 2 ? record[2] : "")
                            .company(record.length > 3 ? record[3] : "")
                            .experienceLevel(record.length > 4 ? record[4] : "")
                            .employmentType(record.length > 5 ? record[5] : "")
                            .source(record.length > 6 ? record[6] : "")
                            .url(record.length > 7 ? record[7] : "")
                            .build();
                    jobs.add(job);
                }
            }

            log.info("Loaded {} jobs from {}", jobs.size(), resourcePath);

        } catch (IOException | CsvException e) {
            log.error("Error loading jobs from CSV: {}", resourcePath, e);
        }

        return jobs;
    }

    /**
     * Load jobs from file system path.
     */
    public static List<Job> loadJobsFromFile(String filePath) {
        List<Job> jobs = new ArrayList<>();

        try (CSVReader csvReader = new CSVReader(new FileReader(filePath))) {

            List<String[]> records = csvReader.readAll();

            // Skip header row
            boolean firstRow = true;
            for (String[] record : records) {
                if (firstRow) {
                    firstRow = false;
                    continue;
                }

                if (record.length >= 3) {
                    Job job = Job.builder()
                            .id(UUID.randomUUID().toString())
                            .title(record[0])
                            .description(record.length > 1 ? record[1] : "")
                            .location(record.length > 2 ? record[2] : "")
                            .company(record.length > 3 ? record[3] : "")
                            .experienceLevel(record.length > 4 ? record[4] : "")
                            .employmentType(record.length > 5 ? record[5] : "")
                            .source(record.length > 6 ? record[6] : "")
                            .url(record.length > 7 ? record[7] : "")
                            .build();
                    jobs.add(job);
                }
            }

            log.info("Loaded {} jobs from {}", jobs.size(), filePath);

        } catch (IOException | CsvException e) {
            log.error("Error loading jobs from CSV file: {}", filePath, e);
        }

        return jobs;
    }
}
