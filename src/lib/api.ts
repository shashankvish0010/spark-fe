import axios, { AxiosError, AxiosInstance, AxiosResponse } from 'axios';
import { toast } from 'sonner';

// API Configuration
const API_CONFIG = {
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
} as const;

// Error types
export interface ApiError {
  message: string;
  status?: number;
  code?: string;
}

// Response wrapper
export interface ApiResponse<T = any> {
  message: string;
  data: T;
  success: boolean;
}

// Create axios instance
const createApiClient = (): AxiosInstance => {
  const client = axios.create(API_CONFIG);

  // Request interceptor
  client.interceptors.request.use(
    (config) => {
      // Add auth token
      if (typeof window !== 'undefined') {
        const token = localStorage.getItem('token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  // Response interceptor
  client.interceptors.response.use(
    (response: AxiosResponse) => {
      return response;
    },
    (error: AxiosError<ApiError>) => {
      // Handle different error scenarios
      if (error.response) {
        const { status, data } = error.response;
        
        // Handle authentication errors
        if (status === 401) {
          if (typeof window !== 'undefined') {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/auth/login';
          }
          return Promise.reject(new Error('Authentication required'));
        }

        // Handle server errors
        if (status >= 500) {
          toast.error('Server error. Please try again later.');
          return Promise.reject(new Error('Server error'));
        }

        // Handle client errors
        if (status >= 400) {
          const message = data?.message || 'Request failed';
          toast.error(message);
          return Promise.reject(new Error(message));
        }
      }

      // Handle network errors
      if (error.code === 'ECONNABORTED') {
        toast.error('Request timeout. Please try again.');
        return Promise.reject(new Error('Request timeout'));
      }

      if (!error.response) {
        toast.error('Network error. Please check your connection.');
        return Promise.reject(new Error('Network error'));
      }

      return Promise.reject(error);
    }
  );

  return client;
};

// Export configured client
export const apiClient = createApiClient();

// API endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/api/v1/auth/login',
    SIGNUP: '/api/v1/auth/signup',
    LOGOUT: '/api/v1/auth/logout',
    ME: '/api/v1/auth/me',
    REFRESH: '/api/v1/auth/refresh',
  },
  CAMPAIGNS: {
    BASE: '/api/v1/campaigns',
    BY_ID: (id: string) => `/api/v1/campaigns/${id}`,
    STATUS: (id: string) => `/api/v1/campaigns/${id}/status`,
    METRICS: (id: string) => `/api/v1/campaigns/${id}/metrics`,
    DUPLICATE: (id: string) => `/api/v1/campaigns/${id}/duplicate`,
  },
  UPLOAD: {
    CSV: '/api/v1/upload/csv',
    PROCESSED_CSV: '/api/v1/upload/csv/processed',
    LEAD_LIST: '/api/v1/upload/lead-list',
  },
} as const;

// Utility functions
export const handleApiError = (error: unknown): string => {
  if (error instanceof Error) {
    return error.message;
  }
  return 'An unexpected error occurred';
};

export const isApiError = (error: unknown): error is ApiError => {
  return typeof error === 'object' && error !== null && 'message' in error;
}; 