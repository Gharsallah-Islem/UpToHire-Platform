import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';

// Base API configuration
const API_BASE_URL = 'http://localhost:8080/api';

// Create axios instance with default configuration
const api: AxiosInstance = axios.create({
    baseURL: API_BASE_URL,
    timeout: 30000, // 30 seconds (AI processing can take time)
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor - Add JWT token to all requests
api.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        const token = localStorage.getItem('token');

        if (token && config.headers) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error: AxiosError) => {
        return Promise.reject(error);
    }
);

// Response interceptor - Handle common errors
api.interceptors.response.use(
    (response: AxiosResponse) => {
        return response;
    },
    (error: AxiosError) => {
        // Handle 401 Unauthorized - Token expired or invalid
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');

            // Redirect to login if not already there
            if (!window.location.pathname.includes('/auth')) {
                window.location.href = '/auth';
            }
        }

        // Handle 403 Forbidden
        if (error.response?.status === 403) {
            console.error('Access forbidden:', error.response.data);
        }

        // Handle 500 Internal Server Error
        if (error.response?.status === 500) {
            console.error('Server error:', error.response.data);
        }

        return Promise.reject(error);
    }
);

// Helper functions for common API operations
export const apiHelpers = {
    // Get request with error handling
    async get<T>(url: string, config = {}): Promise<T> {
        const response = await api.get<T>(url, config);
        return response.data;
    },

    // Post request with error handling
    async post<T>(url: string, data?: any, config = {}): Promise<T> {
        const response = await api.post<T>(url, data, config);
        return response.data;
    },

    // Put request with error handling
    async put<T>(url: string, data?: any, config = {}): Promise<T> {
        const response = await api.put<T>(url, data, config);
        return response.data;
    },

    // Delete request with error handling
    async delete<T>(url: string, config = {}): Promise<T> {
        const response = await api.delete<T>(url, config);
        return response.data;
    },

    // Upload file (multipart/form-data)
    async uploadFile<T>(url: string, file: File, additionalData?: Record<string, any>): Promise<T> {
        const formData = new FormData();
        formData.append('resume', file);

        // Add any additional data to the form
        if (additionalData) {
            Object.entries(additionalData).forEach(([key, value]) => {
                formData.append(key, typeof value === 'object' ? JSON.stringify(value) : value);
            });
        }

        const response = await api.post<T>(url, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });

        return response.data;
    },
};

// Export the axios instance for direct use if needed
export default api;
