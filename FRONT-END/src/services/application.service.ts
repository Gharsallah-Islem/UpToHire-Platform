/**
 * Application Service
 * Handles job application operations
 */

import api from './api';
import {
    Application,
    ApplyJobRequest,
    ApplicationStatusResponse
} from '../types/backend-types';

class ApplicationService {
    private static instance: ApplicationService;

    private constructor() { }

    static getInstance(): ApplicationService {
        if (!ApplicationService.instance) {
            ApplicationService.instance = new ApplicationService();
        }
        return ApplicationService.instance;
    }

    /**
     * Apply to a job
     */
    async applyToJob(jobId: string, coverLetter?: string): Promise<Application> {
        const request: ApplyJobRequest = {
            jobId,
            coverLetter
        };
        const response = await api.post<Application>('/applications/apply', request);
        return response.data;
    }

    /**
     * Get current user's applications
     */
    async getMyApplications(): Promise<Application[]> {
        const response = await api.get<Application[]>('/applications/my-applications');
        return response.data;
    }

    /**
     * Get application details by ID
     */
    async getApplicationDetails(id: number): Promise<Application> {
        const response = await api.get<Application>(`/applications/${id}`);
        return response.data;
    }

    /**
     * Withdraw an application
     */
    async withdrawApplication(id: number): Promise<Application> {
        const response = await api.put<Application>(`/applications/${id}/withdraw`);
        return response.data;
    }

    /**
     * Check if user has applied to a job
     */
    async checkApplicationStatus(jobId: string): Promise<ApplicationStatusResponse> {
        const response = await api.get<ApplicationStatusResponse>(`/applications/job/${jobId}/status`);
        return response.data;
    }

    /**
     * Get applications filtered by status
     */
    async getApplicationsByStatus(status?: string): Promise<Application[]> {
        const applications = await this.getMyApplications();

        if (!status || status === 'all') {
            return applications;
        }

        return applications.filter(app => app.status === status.toUpperCase());
    }

    /**
     * Configure email monitoring settings
     */
    async configureEmailMonitoring(config: {
        enabled: boolean;
        email: string;
        password: string;
        host?: string;
        port?: number;
    }): Promise<any> {
        const response = await api.post('/applications/email-config', config);
        return response.data;
    }

    /**
     * Get email monitoring configuration
     */
    async getEmailConfig(): Promise<{
        enabled: boolean;
        email: string;
        host: string;
        port: number;
        configured: boolean;
    }> {
        const response = await api.get('/applications/email-config');
        return response.data;
    }

    /**
     * Manually trigger inbox check
     */
    async checkInbox(): Promise<{
        status: string;
        message: string;
        emailsProcessed?: number;
        user?: string;
    }> {
        const response = await api.post('/applications/check-inbox');
        return response.data;
    }

    /**
     * Get application statistics
     */
    async getApplicationStats(): Promise<{
        total: number;
        pending: number;
        reviewed: number;
        interview: number;
        rejected: number;
        withdrawn: number;
        successRate: number;
    }> {
        const response = await api.get('/applications/stats');
        return response.data;
    }
}

export const applicationService = ApplicationService.getInstance();
export default applicationService;
