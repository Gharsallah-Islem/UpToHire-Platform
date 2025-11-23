import { apiHelpers } from './api';
import {
    ComprehensiveAnalysis,
    MatchResult,
    BiasReport,
    DigitalFootprint,
} from '../types/backend-types';

class OrchestrationService {
    private readonly ORCHESTRATE_ENDPOINT = '/orchestrate';
    private readonly MATCHING_ENDPOINT = '/matching';
    private readonly FOOTPRINT_ENDPOINT = '/footprint';
    private readonly BIAS_ENDPOINT = '/bias';

    /**
     * Comprehensive AI Analysis - Upload CV and get full analysis
     * This is the main orchestration endpoint that runs the complete pipeline
     */
    async analyzeResume(
        file: File,
        githubUsername?: string,
        topN = 5
    ): Promise<ComprehensiveAnalysis> {
        const additionalData: Record<string, any> = { topN };

        if (githubUsername) {
            additionalData.githubUsername = githubUsername;
        }

        return await apiHelpers.uploadFile<ComprehensiveAnalysis>(
            `${this.ORCHESTRATE_ENDPOINT}/analyze`,
            file,
            additionalData
        );
    }

    /**
     * Get job matches for uploaded resume
     * Returns top N matching jobs with scores
     */
    async getJobMatches(
        file: File,
        githubUsername?: string,
        topN = 10
    ): Promise<MatchResult[]> {
        const additionalData: Record<string, any> = { topN };

        if (githubUsername) {
            additionalData.githubUsername = githubUsername;
        }

        return await apiHelpers.uploadFile<MatchResult[]>(
            `${this.MATCHING_ENDPOINT}/match`,
            file,
            additionalData
        );
    }

    /**
     * Analyze GitHub profile to get digital footprint
     */
    async analyzeGitHubProfile(githubUsername: string): Promise<DigitalFootprint> {
        return await apiHelpers.get<DigitalFootprint>(
            `${this.FOOTPRINT_ENDPOINT}/github?username=${githubUsername}`
        );
    }

    /**
     * Get bias audit report for a specific job
     */
    async auditJobForBias(jobId: string): Promise<BiasReport> {
        return await apiHelpers.get<BiasReport>(
            `${this.BIAS_ENDPOINT}/audit/${jobId}`
        );
    }

    /**
     * Get bias audit reports for multiple jobs
     */
    async auditMultipleJobs(jobIds: string[]): Promise<BiasReport[]> {
        return await apiHelpers.post<BiasReport[]>(
            `${this.BIAS_ENDPOINT}/audit-multiple`,
            { jobIds }
        );
    }

    /**
     * Generate PDF career insights report
     * Returns blob for download
     */
    async generateCareerReport(
        file: File,
        githubUsername?: string
    ): Promise<Blob> {
        const formData = new FormData();
        formData.append('file', file);

        if (githubUsername) {
            formData.append('githubUsername', githubUsername);
        }

        const response = await fetch(
            `http://localhost:8080/api/orchestrate/report`,
            {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`,
                },
                body: formData,
            }
        );

        if (!response.ok) {
            throw new Error('Failed to generate career report');
        }

        return await response.blob();
    }

    /**
     * Download generated career report
     */
    downloadReport(blob: Blob, filename = 'career-insights.pdf'): void {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
    }

    /**
     * Get skill gap analysis between resume and job
     */
    getMissingSkills(matchResult: MatchResult): string[] {
        return matchResult.missingSkills || [];
    }

    /**
     * Get matching skills between resume and job
     */
    getMatchingSkills(matchResult: MatchResult): string[] {
        return matchResult.matchingSkills || [];
    }

    /**
     * Calculate skill coverage percentage
     */
    getSkillCoverage(matchResult: MatchResult): number {
        const totalSkills = matchResult.job.requiredSkills.length;
        if (totalSkills === 0) return 100;

        const matchingSkills = matchResult.matchingSkills?.length || 0;
        return Math.round((matchingSkills / totalSkills) * 100);
    }

    /**
     * Format processing time for display
     */
    formatProcessingTime(ms: number): string {
        if (ms < 1000) {
            return `${ms}ms`;
        } else if (ms < 60000) {
            return `${(ms / 1000).toFixed(1)}s`;
        } else {
            const minutes = Math.floor(ms / 60000);
            const seconds = Math.floor((ms % 60000) / 1000);
            return `${minutes}m ${seconds}s`;
        }
    }

    /**
     * Get market readiness color for UI
     */
    getMarketReadinessColor(readiness: string): string {
        switch (readiness) {
            case 'EXCELLENT':
                return 'text-green-600';
            case 'GOOD':
                return 'text-blue-600';
            case 'FAIR':
                return 'text-yellow-600';
            case 'POOR':
                return 'text-red-600';
            default:
                return 'text-gray-600';
        }
    }

    /**
     * Get bias severity color for UI
     */
    getBiasSeverityColor(severity: string): string {
        switch (severity) {
            case 'CRITICAL':
                return 'text-red-700 bg-red-50';
            case 'HIGH':
                return 'text-orange-700 bg-orange-50';
            case 'MEDIUM':
                return 'text-yellow-700 bg-yellow-50';
            case 'LOW':
                return 'text-blue-700 bg-blue-50';
            default:
                return 'text-gray-700 bg-gray-50';
        }
    }

    /**
     * Auto-fetch and analyze LinkedIn profile (automatic data retrieval)
     * Uses RapidAPI to fetch LinkedIn data automatically
     */
    async analyzeLinkedInProfileAuto(linkedinUrl: string): Promise<DigitalFootprint> {
        return await apiHelpers.get<DigitalFootprint>(
            `${this.FOOTPRINT_ENDPOINT}/linkedin/auto?url=${encodeURIComponent(linkedinUrl)}`
        );
    }

    /**
     * Analyze LinkedIn profile footprint (manual data entry)
     */
    async analyzeLinkedInProfile(
        linkedinUrl: string,
        headline?: string,
        connections?: number,
        certifications?: string[],
        endorsements?: string[]
    ): Promise<DigitalFootprint> {
        return await apiHelpers.post<DigitalFootprint>(
            `${this.FOOTPRINT_ENDPOINT}/linkedin`,
            {
                linkedinUrl,
                headline,
                connections,
                certifications,
                endorsements
            }
        );
    }

    /**
     * Analyze combined GitHub + LinkedIn footprint
     */
    async analyzeCombinedFootprint(
        githubUsername?: string,
        linkedinUrl?: string,
        headline?: string,
        connections?: number,
        certifications?: string[],
        endorsements?: string[]
    ): Promise<DigitalFootprint> {
        return await apiHelpers.post<DigitalFootprint>(
            `${this.FOOTPRINT_ENDPOINT}/combined`,
            {
                githubUsername,
                linkedinUrl,
                headline,
                connections,
                certifications,
                endorsements
            }
        );
    }
}

// Export singleton instance
export const orchestrationService = new OrchestrationService();
export default orchestrationService;
