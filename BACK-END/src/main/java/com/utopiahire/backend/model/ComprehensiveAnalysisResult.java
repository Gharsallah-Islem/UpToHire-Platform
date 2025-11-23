package com.utopiahire.backend.model;

import com.utopiahire.backend.domain.Job;
import com.utopiahire.backend.domain.Resume;
import com.utopiahire.backend.service.JobMatcherService.JobMatch;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ComprehensiveAnalysisResult {

    // Resume Analysis
    private Resume parsedResume;
    private Resume resume; // Frontend compatibility (alias for parsedResume)
    private int skillsExtracted;
    private String resumeSummary;
    private ResumeImprovement resumeImprovement;
    private Map<String, Double> atsScores;

    // Digital Footprint
    private DigitalFootprint digitalFootprint;
    private boolean hasGitHubProfile;
    private double footprintScore;

    // Job Matching
    private List<JobMatch> topMatches;
    private JobMatch bestMatch;
    private double averageMatchScore;
    private int totalJobsAnalyzed;

    // Bias Analysis on Jobs
    private List<BiasReport> jobBiasReports;
    private List<BiasReport> biasReports; // Frontend compatibility (alias for jobBiasReports)
    private int compliantJobs;
    private int biasedJobs;

    // Career Insights
    private List<String> topSkills;
    private List<String> skillGaps;
    private List<String> learningRecommendations;
    private List<String> careerRecommendations; // Frontend compatibility (alias for learningRecommendations)
    private List<String> learningPath; // Frontend compatibility
    private Map<String, Integer> industryDemand;

    // Overall Metrics
    private double candidateScore; // 0-100: Overall candidate strength
    private String marketReadiness; // "EXCELLENT", "GOOD", "FAIR", "NEEDS_IMPROVEMENT"
    private long processingTimeMs;

    // Metadata
    private long timestamp;
    private String status;
    private String errorMessage;
}
