/**
 * Admin Service
 * Handles admin-only operations for job management
 */

import api from './api';
import { Job, CreateJobRequest } from '../types/backend-types';

class AdminService {
    private static instance: AdminService;

    private constructor() { }

    static getInstance(): AdminService {
        if (!AdminService.instance) {
            AdminService.instance = new AdminService();
        }
        return AdminService.instance;
    }

    /**
     * Create a new job (ADMIN only)
     */
    async createJob(job: CreateJobRequest): Promise<Job> {
        const response = await api.post<Job>('/jobs', job);
        return response.data;
    }

    /**
     * Update an existing job (ADMIN only)
     */
    async updateJob(jobId: string, job: Partial<Job>): Promise<Job> {
        const response = await api.put<Job>(`/jobs/${jobId}`, job);
        return response.data;
    }

    /**
     * Delete a job (ADMIN only)
     */
    async deleteJob(jobId: string): Promise<void> {
        await api.delete(`/jobs/${jobId}`);
    }

    /**
     * Get all jobs (for admin management)
     */
    async getAllJobs(): Promise<Job[]> {
        const response = await api.get<Job[]>('/jobs');
        return response.data;
    }
}

export const adminService = AdminService.getInstance();
export default adminService;
