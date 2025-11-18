/**
 * API Service Layer
 * Handles all HTTP requests to the backend API with authentication
 */

import { httpsCallable } from 'firebase/functions';
import { functions } from '../config/firebase';

// API Base URL - only used if backend API is available (optional)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

// Check if API is enabled
const isApiEnabled = !!import.meta.env.VITE_API_BASE_URL;

interface ApiError {
  message: string;
  status: number;
  data?: any;
}

class ApiService {
  private baseURL: string;
  private accessToken: string | null = null;
  private refreshToken: string | null = null;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
    // Load tokens from localStorage on initialization
    this.loadTokens();
  }

  private loadTokens() {
    this.accessToken = localStorage.getItem('accessToken');
    this.refreshToken = localStorage.getItem('refreshToken');
  }

  private saveTokens(accessToken: string, refreshToken: string) {
    this.accessToken = accessToken;
    this.refreshToken = refreshToken;
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
  }

  private clearTokens() {
    this.accessToken = null;
    this.refreshToken = null;
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    // Skip API calls if no base URL configured
    if (!this.baseURL) {
      throw new Error('API not configured');
    }

    const url = `${this.baseURL}${endpoint}`;
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    // Add authorization header if token exists
    if (this.accessToken) {
      headers['Authorization'] = `Bearer ${this.accessToken}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      // Handle token expiration
      if (response.status === 401 && this.refreshToken) {
        const refreshed = await this.refreshAccessToken();
        if (refreshed) {
          // Retry the original request with new token
          headers['Authorization'] = `Bearer ${this.accessToken}`;
          const retryResponse = await fetch(url, { ...options, headers });
          return this.handleResponse<T>(retryResponse);
        }
      }

      return this.handleResponse<T>(response);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const error: ApiError = {
        message: data.message || 'An error occurred',
        status: response.status,
        data,
      };
      throw error;
    }

    return data;
  }

  private handleError(error: any): ApiError {
    if (error.message && error.status) {
      return error;
    }

    return {
      message: error.message || 'Network error',
      status: 0,
      data: null,
    };
  }

  private async refreshAccessToken(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseURL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: this.refreshToken }),
      });

      if (response.ok) {
        const data = await response.json();
        this.saveTokens(data.data.accessToken, data.data.refreshToken);
        return true;
      }

      this.clearTokens();
      return false;
    } catch {
      this.clearTokens();
      return false;
    }
  }

  // Authentication methods
  async login(email: string, password: string) {
    const response = await this.request<any>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    if (response.data?.tokens) {
      this.saveTokens(
        response.data.tokens.accessToken,
        response.data.tokens.refreshToken
      );
    }

    return response;
  }

  async register(userData: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role: string;
    schoolId: string;
    phoneNumber?: string;
  }) {
    const response = await this.request<any>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });

    if (response.data?.tokens) {
      this.saveTokens(
        response.data.tokens.accessToken,
        response.data.tokens.refreshToken
      );
    }

    return response;
  }

  async logout() {
    try {
      await this.request('/auth/logout', { method: 'POST' });
    } finally {
      this.clearTokens();
    }
  }

  async getCurrentUser() {
    return this.request<any>('/auth/me', { method: 'GET' });
  }

  async changePassword(currentPassword: string, newPassword: string) {
    return this.request<any>('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  }

  async forgotPassword(email: string) {
    return this.request<any>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  async resetPassword(token: string, newPassword: string) {
    return this.request<any>('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, newPassword }),
    });
  }

  // User Management methods
  async getUsers(schoolId: string, filters?: { role?: string; status?: string }) {
    const params = new URLSearchParams({
      schoolId,
      ...filters,
    });
    return this.request<any>(`/users?${params}`, { method: 'GET' });
  }

  async createUser(userData: any) {
    // Use Firebase Function instead of backend API
    const payload = {
      // Common fields
      email: userData.email,
      password: userData.password || `${userData.firstName}${Math.floor(Math.random() * 10000)}`,
      firstName: userData.firstName,
      lastName: userData.lastName,
      role: userData.role,
      schoolId: userData.schoolId,
      phoneNumber: userData.phoneNumber,
      avatar: userData.avatar,
      address: userData.address,
      
      // Student fields
      grade: userData.grade,
      previousSchool: userData.previousSchool,
      dateOfBirth: userData.dateOfBirth,
      age: userData.age,
      additionalInfo: userData.additionalInfo,
      
      // Teacher fields (PERMANENTLY ASSIGNED)
      subjects: userData.subjects, // Array of subject names
      gradesAssigned: userData.gradesAssigned, // Array of grade numbers
      degree: userData.degree,
      experience: userData.experience,
      
      // Staff fields
      jobTitle: userData.jobTitle,
      credentials: userData.credentials,
      
      // Parent fields
      occupation: userData.occupation,
      workplace: userData.workplace,
      relationship: userData.relationship,
      linkedStudentId: userData.linkedStudentId,
      childrenIds: userData.childrenIds,
      parentIds: userData.parentIds,
      studentIds: userData.studentIds,
      
      // Registration Operator fields
      loginId: userData.loginId,
      operatorPermissions: userData.operatorPermissions
    };

    try {
      console.log('createUser called with userData:', userData);
      console.log('Sending comprehensive payload to Cloud Function:', payload);
      
      const createSchoolUserFunction = httpsCallable(functions, 'createSchoolUser');
      const result = await createSchoolUserFunction(payload);
      
      return {
        success: true,
        message: 'User created successfully',
        data: result.data
      };
    } catch (error: any) {
      console.error('Error creating user:', error);
      
      // Handle specific error codes
      let errorMessage = error.message || 'Failed to create user';
      
      // Check for Firebase Functions error code
      if (error.code === 'functions/already-exists' || 
          errorMessage.includes('already exists') ||
          errorMessage.includes('409')) {
        errorMessage = `A user with email ${payload.email} already exists. Please use a different email address.`;
      } else if (error.code === 'functions/invalid-argument') {
        errorMessage = 'Invalid user data provided. Please check all fields and try again.';
      } else if (error.code === 'functions/permission-denied') {
        errorMessage = 'You do not have permission to create users.';
      }
      
      return {
        success: false,
        message: errorMessage,
        data: null
      };
    }
  }

  async updateUser(userId: string, userData: any) {
    try {
      console.log('Updating user via Cloud Function:', userId, userData);
      
      const updateSchoolUserFunction = httpsCallable(functions, 'updateSchoolUser');
      const result = await updateSchoolUserFunction({
        userId,
        updates: userData
      });
      
      return {
        success: true,
        message: 'User updated successfully',
        data: result.data
      };
    } catch (error: any) {
      console.error('Error updating user:', error);
      return {
        success: false,
        message: error.message || 'Failed to update user',
        data: null
      };
    }
  }

  async deleteUser(userId: string) {
    try {
      console.log('Deleting user via Cloud Function:', userId);
      
      const deleteSchoolUserFunction = httpsCallable(functions, 'deleteSchoolUser');
      const result = await deleteSchoolUserFunction({ userId });
      
      return {
        success: true,
        message: 'User deleted successfully',
        data: result.data
      };
    } catch (error: any) {
      console.error('Error deleting user:', error);
      return {
        success: false,
        message: error.message || 'Failed to delete user',
        data: null
      };
    }
  }

  async toggleUserStatus(userId: string, status: 'active' | 'blocked') {
    try {
      console.log('Toggling user status via Cloud Function:', userId, status);
      
      const toggleUserStatusFunction = httpsCallable(functions, 'toggleUserStatus');
      const result = await toggleUserStatusFunction({ userId, status });
      
      return {
        success: true,
        message: `User ${status === 'blocked' ? 'blocked' : 'unblocked'} successfully`,
        data: result.data
      };
    } catch (error: any) {
      console.error('Error toggling user status:', error);
      return {
        success: false,
        message: error.message || 'Failed to update user status',
        data: null
      };
    }
  }

  async resetUserPassword(userId: string) {
    // TODO: Implement password reset via Firebase Admin SDK
    console.warn('resetUserPassword: Not yet implemented');
    return {
      success: false,
      message: 'Password reset not yet implemented',
      data: null
    };
  }

  // Generic CRUD methods for flexibility
  async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  async post<T>(endpoint: string, data: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async put<T>(endpoint: string, data: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async patch<T>(endpoint: string, data: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }

  // File upload with FormData
  async uploadFile<T>(endpoint: string, formData: FormData): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    const headers: HeadersInit = {};

    if (this.accessToken) {
      headers['Authorization'] = `Bearer ${this.accessToken}`;
    }

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: formData,
      });

      return this.handleResponse<T>(response);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    return !!this.accessToken;
  }

  // Get current access token
  getAccessToken(): string | null {
    return this.accessToken;
  }
}

// Export singleton instance
export const api = new ApiService(API_BASE_URL);
export default api;
