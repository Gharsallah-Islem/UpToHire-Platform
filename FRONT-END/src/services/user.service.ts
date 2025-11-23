/**
 * User Profile Service
 * Handles user profile management operations
 */

import api from './api';
import {
    UserProfile,
    UpdateProfileRequest,
    UserStats
} from '../types/backend-types';

class UserService {
    private static instance: UserService;

    private constructor() { }

    static getInstance(): UserService {
        if (!UserService.instance) {
            UserService.instance = new UserService();
        }
        return UserService.instance;
    }

    /**
     * Get current user's profile
     */
    async getProfile(): Promise<UserProfile> {
        const response = await api.get<UserProfile>('/users/me');
        return response.data;
    }

    /**
     * Update current user's profile
     */
    async updateProfile(data: UpdateProfileRequest): Promise<UserProfile> {
        const response = await api.put<UserProfile>('/users/me', data);
        return response.data;
    }

    /**
     * Update GitHub username only
     */
    async updateGitHub(githubUsername: string): Promise<UserProfile> {
        const response = await api.put<UserProfile>('/users/me/github', {
            githubUsername
        });
        return response.data;
    }

    /**
     * Get user statistics
     */
    async getStats(): Promise<UserStats> {
        const response = await api.get<UserStats>('/users/me/stats');
        return response.data;
    }

    /**
     * Delete user account
     */
    async deleteAccount(): Promise<void> {
        await api.delete('/users/me');
    }
}

export const userService = UserService.getInstance();
export default userService;
