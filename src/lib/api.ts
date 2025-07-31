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

// Log API configuration for debugging
console.log('🔧 API Configuration:', {
  baseURL: API_CONFIG.baseURL,
  timeout: API_CONFIG.timeout,
  env: process.env.NEXT_PUBLIC_API_URL,
  isClient: typeof window !== 'undefined'
});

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

// Helper function to safely get localStorage token
const getToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
};

// Helper function to safely clear auth data
const clearAuth = (): void => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

// Helper function to safely redirect
const redirectToLogin = (): void => {
  if (typeof window === 'undefined') return;
  window.location.href = '/auth/login';
};

// Create axios instance
const createApiClient = (): AxiosInstance => {
  const client = axios.create(API_CONFIG);

  // Request interceptor
  client.interceptors.request.use(
    (config) => {
      // Add auth token if available
      const token = getToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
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
        const isLoginRequest = error.config?.url?.includes('/auth/login');
        
        // Handle authentication errors
        if (status === 401) {
          // Don't redirect on login page - let the login form handle the error
          if (isLoginRequest) {
            // Preserve the original error message from backend
            const errorMessage = data?.message || 'Invalid credentials';
            return Promise.reject(new Error(errorMessage));
          }

          // For other authenticated routes, clear auth and redirect
          clearAuth();
          redirectToLogin();
          return Promise.reject(new Error('Authentication required'));
        }

        // Handle server errors
        if (status >= 500) {
          const message = data?.message || 'Server error. Please try again later.';
          
          // Log detailed error info for debugging
          console.error('🚨 SERVER ERROR (500+):', {
            status,
            url: error.config?.url,
            method: error.config?.method?.toUpperCase(),
            data: error.config?.data,
            responseData: data,
            headers: error.config?.headers,
            fullError: error
          });
          
          // Only show toast on client side
          if (typeof window !== 'undefined') {
            toast.error(message);
          }
          return Promise.reject(new Error(message));
        }

        // Handle client errors (but not login errors which we want to handle specifically)
        if (status >= 400) {
          const message = data?.message || 'Request failed';
          // Don't show toast for login errors - let the login form handle it
          // Only show toast on client side
          if (!isLoginRequest && typeof window !== 'undefined') {
            toast.error(message);
          }
          return Promise.reject(new Error(message));
        }
      }

      // Handle network errors
      if (error.code === 'ECONNABORTED') {
        if (typeof window !== 'undefined') {
          toast.error('Request timeout. Please try again.');
        }
        return Promise.reject(new Error('Request timeout'));
      }

      if (!error.response) {
        if (typeof window !== 'undefined') {
          toast.error('Network error. Please check your connection.');
        }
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
  },
  AI: {
    GENERATE: '/api/v1/ai/generate',
  },
  MANYCHAT: {
    VALIDATE: '/api/v1/manychat/validate',
    PAGE_INFO: '/api/v1/manychat/page-info',
    FLOWS: '/api/v1/manychat/flows',
    WEBHOOK: '/api/v1/manychat/webhook',
    TYPEFORM: '/api/v1/manychat/typeform',
    STATUS: '/api/v1/manychat/status',
    DISCONNECT: '/api/v1/manychat/disconnect',
  },
  CAMPAIGNS: {
    BASE: '/api/v1/campaigns',
    BY_ID: (id: string) => `/api/v1/campaigns/${id}`,
    STATUS: (id: string) => `/api/v1/campaigns/${id}/status`,
    METRICS: (id: string) => `/api/v1/campaigns/${id}/metrics`,
    CHANNELS: (id: string) => `/api/v1/campaigns/${id}/channels`,
    CONFIG: (id: string) => `/api/v1/campaigns/${id}/config`,
    LEAD_LIST: (id: string) => `/api/v1/campaigns/${id}/lead-list`,
    USER_CONNECTED_ACCOUNTS: '/api/v1/campaigns/user/connected-accounts',
    // New campaign management endpoints
    START: (id: string) => `/api/v1/scheduler/campaigns/${id}/start`,
    PAUSE: (id: string) => `/api/v1/scheduler/campaigns/${id}/pause`,
    TRIGGER: (id: string) => `/api/v1/scheduler/campaigns/${id}/trigger`,
    EXECUTIONS: (id: string) => `/api/v1/scheduler/campaigns/${id}/executions`,
    RUNNING: '/api/v1/scheduler/campaigns/running',
  },
  UPLOAD: {
    CSV: '/api/v1/upload/csv',
    PROCESSED_CSV: (campaignId: string) => `/api/v1/upload/csv/processed/${campaignId}`,
    PRESIGNED_URL: (fileName: string) => `/api/v1/upload/presigned-url/${fileName}`,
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