import { apiHelpers } from './api';
import { Job, PageResponse } from '../types/backend-types';

class JobService {
    private readonly JOB_ENDPOINT = '/jobs';

    /**
     * Get all jobs with optional pagination
     */
    async getAllJobs(page = 0, size = 30): Promise<Job[]> {
        try {
            // Backend returns simple array, not paginated response
            const jobs = await apiHelpers.get<Job[]>(this.JOB_ENDPOINT);
            return Array.isArray(jobs) ? jobs : [];
        } catch (error) {
            console.error('Failed to fetch jobs:', error);
            return []; // Return empty array on error instead of throwing
        }
    }

    /**
     * Get job by ID
     */
    async getJobById(jobId: string): Promise<Job> {
        return await apiHelpers.get<Job>(`${this.JOB_ENDPOINT}/${jobId}`);
    }

    /**
     * Search jobs by keyword
     */
    async searchJobs(query: string, page = 0, size = 30): Promise<Job[]> {
        try {
            // Try backend search endpoint
            const jobs = await apiHelpers.get<Job[]>(
                `${this.JOB_ENDPOINT}/search?location=${encodeURIComponent(query)}&skills=${encodeURIComponent(query)}`
            );
            return Array.isArray(jobs) ? jobs : [];
        } catch (error) {
            // Fallback to filtering locally if search endpoint doesn't exist
            try {
                const allJobs = await this.getAllJobs();
                const lowerQuery = query.toLowerCase();

                return allJobs.filter(job =>
                    job.title?.toLowerCase().includes(lowerQuery) ||
                    job.company?.toLowerCase().includes(lowerQuery) ||
                    job.description?.toLowerCase().includes(lowerQuery) ||
                    job.requiredSkills?.some(skill => skill.toLowerCase().includes(lowerQuery))
                );
            } catch {
                return []; // Return empty array if everything fails
            }
        }
    }

    /**
     * Create new job (Admin only)
     */
    async createJob(jobData: Omit<Job, 'id'>): Promise<Job> {
        return await apiHelpers.post<Job>(this.JOB_ENDPOINT, jobData);
    }

    /**
     * Update existing job (Admin only)
     */
    async updateJob(jobId: string, jobData: Partial<Job>): Promise<Job> {
        return await apiHelpers.put<Job>(`${this.JOB_ENDPOINT}/${jobId}`, jobData);
    }

    /**
     * Delete job (Admin only)
     */
    async deleteJob(jobId: string): Promise<void> {
        await apiHelpers.delete<void>(`${this.JOB_ENDPOINT}/${jobId}`);
    }

    /**
     * Filter jobs by criteria
     */
    async filterJobs(filters: {
        location?: string;
        experienceLevel?: string;
        type?: string;
        skills?: string[];
    }): Promise<Job[]> {
        const allJobs = await this.getAllJobs();

        return allJobs.filter(job => {
            if (filters.location && !job.location.toLowerCase().includes(filters.location.toLowerCase())) {
                return false;
            }

            if (filters.experienceLevel && job.experienceLevel !== filters.experienceLevel) {
                return false;
            }

            if (filters.type && job.type !== filters.type) {
                return false;
            }

            if (filters.skills && filters.skills.length > 0) {
                const hasMatchingSkills = filters.skills.some(skill =>
                    job.requiredSkills.some(reqSkill =>
                        reqSkill.toLowerCase().includes(skill.toLowerCase())
                    )
                );
                if (!hasMatchingSkills) return false;
            }

            return true;
        });
    }

    /**
     * Get jobs by company
     */
    async getJobsByCompany(company: string): Promise<Job[]> {
        const allJobs = await this.getAllJobs();
        return allJobs.filter(job =>
            job.company.toLowerCase().includes(company.toLowerCase())
        );
    }

    /**
     * Get recent jobs (last N days)
     */
    async getRecentJobs(days = 30, limit = 10): Promise<Job[]> {
        const allJobs = await this.getAllJobs();
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - days);

        return allJobs
            .filter(job => job.postedDate && new Date(job.postedDate) >= cutoffDate)
            .sort((a, b) => {
                if (!a.postedDate || !b.postedDate) return 0;
                return new Date(b.postedDate).getTime() - new Date(a.postedDate).getTime();
            })
            .slice(0, limit);
    }
}

// Export singleton instance
export const jobService = new JobService();
export default jobService;
