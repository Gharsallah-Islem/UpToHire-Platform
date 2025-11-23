package com.utopiahire.backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * Main entry point for UtopiaHire Backend application.
 * 
 * This is an AI-powered career platform designed for job seekers in
 * Sub-Saharan Africa and MENA region, featuring:
 * - Resume Review/Rewrite with NLP and ATS optimization
 * - Ethical Footprint Scanner for GitHub/LinkedIn profiles
 * - Job Matcher with embedding-based personalization
 * - Fairness audits for bias mitigation (~35% reduction)
 * - Multilingual support (English, Arabic, French)
 * - Privacy-by-design with in-memory processing
 * - Security-by-design with JWT authentication
 * 
 * @author UtopiaHire Team
 * @version 1.0.0
 */
@SpringBootApplication
@EnableAsync
@EnableScheduling
public class UtopiahireBackendApplication {

	public static void main(String[] args) {
		SpringApplication.run(UtopiahireBackendApplication.class, args);
	}

}
