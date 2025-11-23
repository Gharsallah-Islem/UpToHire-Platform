import { apiHelpers } from './api';
import { LoginRequest, RegisterRequest, AuthResponse, User } from '../types/backend-types';

class AuthService {
    private readonly AUTH_ENDPOINT = '/auth';
    private readonly TOKEN_KEY = 'token';
    private readonly USER_KEY = 'user';

    /**
     * Login user with username and password
     */
    async login(username: string, password: string): Promise<AuthResponse> {
        const response = await apiHelpers.post<AuthResponse>(
            `${this.AUTH_ENDPOINT}/login`,
            { username, password } as LoginRequest
        );

        // Store token and user info
        this.setToken(response.token);
        this.setUser(response.user);

        return response;
    }

    /**
     * Register new user
     */
    async register(
        name: string,
        email: string,
        password: string,
        githubUsername?: string
    ): Promise<AuthResponse> {
        const response = await apiHelpers.post<AuthResponse>(
            `${this.AUTH_ENDPOINT}/register`,
            { name, email, password, githubUsername } as RegisterRequest
        );

        // Store token and user info
        this.setToken(response.token);
        this.setUser(response.user);

        return response;
    }

    /**
     * Logout user - Clear local storage
     */
    logout(): void {
        localStorage.removeItem(this.TOKEN_KEY);
        localStorage.removeItem(this.USER_KEY);

        // Redirect to login page
        window.location.href = '/auth';
    }

    /**
     * Get current authentication token
     */
    getToken(): string | null {
        return localStorage.getItem(this.TOKEN_KEY);
    }

    /**
     * Set authentication token
     */
    private setToken(token: string): void {
        localStorage.setItem(this.TOKEN_KEY, token);
    }

    /**
     * Get current user from local storage
     */
    getCurrentUser(): User | null {
        const userStr = localStorage.getItem(this.USER_KEY);
        if (!userStr) return null;

        try {
            return JSON.parse(userStr) as User;
        } catch (error) {
            console.error('Error parsing user data:', error);
            return null;
        }
    }

    /**
     * Set current user in local storage
     */
    private setUser(user: User): void {
        localStorage.setItem(this.USER_KEY, JSON.stringify(user));
    }

    /**
     * Check if user is authenticated
     */
    isAuthenticated(): boolean {
        const token = this.getToken();
        const user = this.getCurrentUser();

        return !!token && !!user;
    }

    /**
     * Check if current user is admin
     */
    isAdmin(): boolean {
        const user = this.getCurrentUser();
        return user?.role === 'ADMIN';
    }

    /**
     * Update user profile
     */
    async updateProfile(userId: string, updates: Partial<User>): Promise<User> {
        const response = await apiHelpers.put<User>(
            `${this.AUTH_ENDPOINT}/profile/${userId}`,
            updates
        );

        // Update local storage
        this.setUser(response);

        return response;
    }

    /**
     * Refresh token (if backend supports it)
     */
    async refreshToken(): Promise<string> {
        const response = await apiHelpers.post<{ token: string }>(
            `${this.AUTH_ENDPOINT}/refresh`
        );

        this.setToken(response.token);
        return response.token;
    }
}

// Export singleton instance
export const authService = new AuthService();
export default authService;
