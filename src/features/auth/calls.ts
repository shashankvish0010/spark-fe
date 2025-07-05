import { apiClient, API_ENDPOINTS } from '@/lib/api';

// Types and Interfaces
export interface User {
  id: string;
  name: string;
  email: string;
}

export interface AuthResponse {
  message: string;
  data: {
    user: User;
    token: string;
  };
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupCredentials {
  name: string;
  email: string;
  password: string;
}

// API Calls
export const authCalls = {
  // Login user
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const response = await apiClient.post(API_ENDPOINTS.AUTH.LOGIN, credentials);
    return response.data;
  },

  // Register new user
  signup: async (credentials: SignupCredentials): Promise<AuthResponse> => {
    const response = await apiClient.post(API_ENDPOINTS.AUTH.SIGNUP, credentials);
    return response.data;
  },

  // Get current user profile
  getCurrentUser: async (): Promise<{ data: User }> => {
    const response = await apiClient.get(API_ENDPOINTS.AUTH.ME);
    return response.data;
  },

  // Refresh token
  refreshToken: async (): Promise<{ data: { token: string } }> => {
    const response = await apiClient.post(API_ENDPOINTS.AUTH.REFRESH);
    return response.data;
  },

  // Logout user
  logout: async (): Promise<{ message: string }> => {
    const response = await apiClient.post(API_ENDPOINTS.AUTH.LOGOUT);
    return response.data;
  },
}; 