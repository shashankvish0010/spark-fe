import axios, { AxiosError, AxiosInstance, AxiosResponse } from 'axios';
import { toast } from 'sonner';

// API Configuration
const API_CONFIG = {
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000',
  timeout: 10000, // Default timeout for regular requests
  headers: {
    'Content-Type': 'application/json',
  },
} as const;

// Upload-specific configuration (no timeout for large file uploads)
const UPLOAD_CONFIG = {
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000',
  timeout: 0, // No timeout for upload operations
  headers: {
    'Content-Type': 'multipart/form-data',
  },
} as const;

// Manual reply configuration (no timeout for long-running operations)
const MANUAL_REPLY_CONFIG = {
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000',
  timeout: 0, // No timeout for manual reply operations
  headers: {
    'Content-Type': 'application/json',
  },
} as const;

// Log API configuration for debugging
console.log('🔧 API Configuration:', {
  baseURL: API_CONFIG.baseURL,
  timeout: API_CONFIG.timeout,
  uploadTimeout: UPLOAD_CONFIG.timeout,
  manualReplyTimeout: MANUAL_REPLY_CONFIG.timeout,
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

// Create axios instance for regular requests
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
      /**
       * Error Handling Architecture
       * 
       * We follow a three-tier error handling strategy:
       * 
       * 1. API Interceptor Layer (this file):
       *    - Handles infrastructure errors (5xx, network, timeout)
       *    - Shows toasts for truly unexpected errors
       *    - Structures 4xx errors for business logic to handle
       *    - Does NOT show toasts for 4xx errors (client/validation errors)
       * 
       * 2. Business Logic Layer (hooks, components):
       *    - Handles all 4xx errors with context
       *    - Provides user-friendly error messages
       *    - Decides when to show toasts based on business rules
       * 
       * 3. Component Layer:
       *    - Handles UI-specific error states
       *    - Can override or supplement hook-level error handling
       * 
       * This prevents duplicate error toasts and allows for context-aware messaging.
       */
      
      // Handle different error scenarios
      if (error.response) {
        const { status, data } = error.response;
        const isLoginRequest = error.config?.url?.includes('/auth/login');
        const isManyChatRequest = error.config?.url?.includes('/manychat');
        
        // Handle authentication errors
        if (status === 401) {
          // Don't redirect on login page - let the login form handle the error
          if (isLoginRequest) {
            // Preserve the original error message from backend
            const errorMessage = data?.message || 'Invalid credentials';
            return Promise.reject(new Error(errorMessage));
          }

          // Don't logout for ManyChat API validation errors - just show the error
          if (isManyChatRequest) {
            const errorMessage = data?.message || 'ManyChat API validation failed';
            return Promise.reject(new Error(errorMessage));
          }

          // For other authenticated routes, clear auth and redirect
          clearAuth();
          redirectToLogin();
          return Promise.reject(new Error('Authentication required'));
        }

        // Handle server errors (5xx) - these are truly unexpected and should be surfaced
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
          
          // Only show toast on client side for unexpected server errors
          if (typeof window !== 'undefined') {
            toast.error(message);
          }
          
          // Create structured error for potential retry logic
          const serverError = new Error(message) as Error & { status?: number; response?: any };
          serverError.status = status;
          serverError.response = data;
          
          return Promise.reject(serverError);
        }

        // Handle client errors (4xx) - let business logic handle these with context
        if (status >= 400 && status < 500) {
          // Extract error message from various response formats
          // Use type assertion for flexibility with different API response shapes
          const responseData = data as any;
          const errorMessage = responseData?.error || responseData?.message || `Request failed (${status})`;
          
          // Create a structured error object for better handling
          const apiError = new Error(errorMessage) as Error & { status?: number; response?: any };
          apiError.status = status;
          apiError.response = data;
          
          // Don't show toast here - let the calling component/hook handle error messaging
          // This prevents duplicate toasts and allows context-aware error messages
          return Promise.reject(apiError);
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

// Create axios instance for upload requests (no timeout)
const createUploadClient = (): AxiosInstance => {
  const client = axios.create(UPLOAD_CONFIG);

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

  // Response interceptor for uploads (simplified error handling)
  client.interceptors.response.use(
    (response: AxiosResponse) => {
      return response;
    },
    (error: AxiosError<ApiError>) => {
      // Handle different error scenarios for uploads
      if (error.response) {
        const { status, data } = error.response;
        
        // Handle authentication errors
        if (status === 401) {
          clearAuth();
          redirectToLogin();
          return Promise.reject(new Error('Authentication required'));
        }

        // Handle server errors
        if (status >= 500) {
          const message = data?.message || 'Upload failed. Please try again later.';
          
          // Log detailed error info for debugging
          console.error('🚨 UPLOAD SERVER ERROR (500+):', {
            status,
            url: error.config?.url,
            method: error.config?.method?.toUpperCase(),
            responseData: data,
            fullError: error
          });
          
          // Only show toast on client side
          if (typeof window !== 'undefined') {
            toast.error(message);
          }
          return Promise.reject(new Error(message));
        }

        // Handle client errors
        if (status >= 400) {
          // Special handling for email accounts upload - all duplicates case
          if (status === 400 && error.config?.url?.includes('/email-accounts/csv')) {
            const errorMessage = data?.message || 'Upload failed';
            
            // Check if this is the "all duplicates" case
            if (errorMessage.includes('all emails already exist') || 
                errorMessage.includes('No new email accounts were created')) {
              // This is a valid business logic response, not an error
              // Don't show error toast and don't reject the promise
              // Let the component handle this case
              return Promise.resolve({
                data: {
                  message: errorMessage,
                  data: {
                    total: 0,
                    successful: 0,
                    failed: 0,
                    skipped: 0,
                    errors: [],
                    skippedEmails: []
                  }
                }
              });
            }
          }
          
          // Handle other 400 errors normally
          const message = data?.message || 'Upload failed';
          if (typeof window !== 'undefined') {
            toast.error(message);
          }
          return Promise.reject(new Error(message));
        }
      }

      // Handle network errors (no timeout handling for uploads)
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

// Create axios instance for manual reply requests (no timeout)
const createManualReplyClient = (): AxiosInstance => {
  const client = axios.create(MANUAL_REPLY_CONFIG);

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

  // Response interceptor for manual reply (simplified error handling)
  client.interceptors.response.use(
    (response: AxiosResponse) => {
      return response;
    },
    (error: AxiosError<ApiError>) => {
      // Handle different error scenarios for manual reply
      if (error.response) {
        const { status, data } = error.response;
        
        // Handle authentication errors
        if (status === 401) {
          clearAuth();
          redirectToLogin();
          return Promise.reject(new Error('Authentication required'));
        }

        // Handle server errors
        if (status >= 500) {
          const message = data?.message || 'Manual reply failed. Please try again later.';
          
          // Log detailed error info for debugging
          console.error('🚨 MANUAL REPLY SERVER ERROR (500+):', {
            status,
            url: error.config?.url,
            method: error.config?.method?.toUpperCase(),
            responseData: data,
            fullError: error
          });
          
          // Only show toast on client side
          if (typeof window !== 'undefined') {
            toast.error(message);
          }
          return Promise.reject(new Error(message));
        }

        // Handle client errors
        if (status >= 400) {
          const message = data?.message || 'Manual reply failed';
          if (typeof window !== 'undefined') {
            toast.error(message);
          }
          return Promise.reject(new Error(message));
        }
      }

      // Handle network errors (no timeout handling for manual reply)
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

// Export configured clients
export const apiClient = createApiClient();
export const uploadClient = createUploadClient();
export const manualReplyClient = createManualReplyClient();

// API endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/api/v1/auth/login',
    SIGNUP: '/api/v1/auth/signup',
  },
  USER_SETTINGS: {
    PROFILE: '/api/v1/user-settings/profile',
    PASSWORD: '/api/v1/user-settings/password',
  },
  DASHBOARD: {
    DATA: '/api/v1/dashboard/data',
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
    LEAD_LIST_HEADERS: (id: string) => `/api/v1/campaigns/lead-list/headers/${id}`,
    DAILY_LIMIT: (id: string) => `/api/v1/campaigns/${id}/daily-limit`,
    USER_CONNECTED_ACCOUNTS: '/api/v1/campaigns/user/connected-accounts',
    USER_AVAILABLE_ACCOUNTS: '/api/v1/campaigns/user/available-accounts',
    SEQUENCES: '/api/v1/campaigns/sequences',
    // Sequence management endpoints
    EDIT_SEQUENCE: (id: string) => `/api/v1/campaigns/${id}/edit-sequence`,
    // New campaign management endpoints
    START: (id: string) => `/api/v1/scheduler/campaigns/${id}/start`,
    PAUSE: (id: string) => `/api/v1/scheduler/campaigns/${id}/pause`,
    TRIGGER: (id: string) => `/api/v1/scheduler/campaigns/${id}/trigger`,
    EXECUTIONS: (id: string) => `/api/v1/scheduler/campaigns/${id}/executions`,
    RUNNING: '/api/v1/scheduler/campaigns/running',
    // Campaign progress endpoint
    PROGRESS: (id: string) => `/api/v1/progress/campaign/${id}`,
    CHANNELS_PROGRESS: (id: string) => `/api/v1/progress/campaign/${id}/channels-progress`,
    // Campaign analytics endpoints
    ANALYTICS: (id: string) => `/api/v1/progress/campaign/${id}/analytics`,
    // Lead states endpoint
    LEAD_STATES: (id: string) => `/api/v1/progress/campaign/${id}/lead-states`,
  },
  CAMPAIGN_SETTINGS: {
    GENERAL: (id: string) => `/api/v1/campaign-settings/${id}/general`,
    CHANNELS: (id: string) => `/api/v1/campaign-settings/${id}/channels`,
    TIMING: (id: string) => `/api/v1/campaign-settings/${id}/timing`,
    ADVANCED: (id: string) => `/api/v1/campaign-settings/${id}/advanced`,
  },
  ICP: {
    QUESTIONS: '/api/v1/icp/questions',
    QUESTION_BY_ID: (id: string) => `/api/v1/icp/questions/${id}`,
    SUBMISSIONS: '/api/v1/icp/submissions',
    SUBMISSION_BY_ID: (id: string) => `/api/v1/icp/submissions/${id}`,
    CSV_RECOMMENDATIONS: (submissionId: string) => `/api/v1/icp/submissions/${submissionId}/csv-recommendations`,
  },
  UPLOAD: {
    CSV: '/api/v1/upload/csv',
    JOB_STATUS: (jobId: string) => `/api/v1/upload/job/${jobId}/status`,
    PROCESSED_CSV: (campaignId: string) => `/api/v1/upload/csv/processed/${campaignId}`,
    PRESIGNED_URL: (fileName: string) => `/api/v1/upload/presigned-url/${fileName}`,
    LEAD_LIST: '/api/v1/upload/lead-list',
    EMAIL_ACCOUNTS_CSV: '/api/v1/upload/email-accounts/csv',
  },
  PERSONALIZATION: {
    PROGRESS: (jobId: string) => `/api/v1/personalization/jobs/${jobId}/progress`,
  },
  OUTREACH: {
    MANUAL_REPLY: '/api/v1/outreach/manual-reply',
    UNVIEWED_EMAILS: (campaignId: string) => `/api/v1/outreach/unviewed-emails/${campaignId}`,
    THREAD_HISTORY: (campaignId: string, leadEmail: string, stepId: string) => 
      `/api/v1/outreach/thread-history/${campaignId}/${encodeURIComponent(leadEmail)}/${stepId}`,
    THREAD_STATS: (campaignId?: string) => 
      campaignId ? `/api/v1/outreach/thread-stats/${campaignId}` : '/api/v1/outreach/thread-stats',
    MARK_VIEWED: (campaignId: string, leadEmail: string, stepId: string, messageId: string) => 
      `/api/v1/outreach/mark-viewed/${campaignId}/${encodeURIComponent(leadEmail)}/${stepId}/${messageId}`,
    THREADS: (limit?: number) => `/api/v1/outreach/threads${limit ? `?limit=${limit}` : ''}`,
  },
  LINKEDIN: {
    CONNECT: '/api/v1/linkedin/connect',
    CHECK_REGISTRY: '/api/v1/linkedin/check-registry',
    UNVIEWED_MESSAGES: '/api/v1/linkedin/unviewed-messages',
    UPDATE_VIEWED_MESSAGES: '/api/v1/linkedin/update-viewed-messages',
    CHATS: '/api/v1/linkedin/chats',
    CHAT_CONVERSATION: (chatId: string) => `/api/v1/linkedin/chat/conversation/${chatId}`,
    SEND_MESSAGE: '/api/v1/linkedin/chat/send-message',
    DISCONNECT: '/api/v1/linkedin/disconnect',
    FETCH_PROFILE: (accountId: string) => `/api/v1/linkedin/account/${accountId}/fetch-profile`,
  },
  PROMPTS: {
    BASE: '/api/v1/prompts/prompts',
    BY_ID: (id: string) => `/api/v1/prompts/prompts/${id}`,
    SYNC_OFFER: '/api/v1/prompts/offer-prompts/sync',
    SYNC_CAMPAIGN: (id: string) => `/api/v1/prompts/offer-prompts/sync-campaign/${id}`,
    GET_PROMPTS: (id: string) => `/api/v1/prompts/offer-prompts/${id}/prompts`,
    CHAT_START: (recordId: string) => `/api/v1/prompts/chat/start/${recordId}`,
    DELETE_OFFER_PROMPT: (id: string) => `/api/v1/prompts/offer-prompts/${id}`,
    CAMPAIGN_OFFER_EXISTS: (campaignId: string) => `/api/v1/prompts/campaign-offer-exists/${campaignId}`,
  },
  BRIEFS: {
    BASE: '/api/v1/prompts/briefs',
    BY_ID: (id: string) => `/api/v1/prompts/briefs/${id}`,
  },
} as const;

// Utility functions

/**
 * Extracts error message from various error object shapes
 * This provides consistent error message extraction across the application
 * 
 * Priority order:
 * 1. error.message (from API interceptor)
 * 2. error.response.error (direct error field)
 * 3. error.response.message (direct message field)
 * 4. error.response.data.error (nested error field)
 * 5. error.response.data.message (nested message field)
 * 6. fallback message
 */
export const extractErrorMessage = (
  error: any, 
  fallbackMessage: string = 'An unexpected error occurred'
): string => {
  // Try error.message first (after API interceptor processing)
  if (error?.message) {
    return error.message;
  }
  
  // Try direct response fields
  if (error?.response) {
    if (error.response.error) return error.response.error;
    if (error.response.message) return error.response.message;
    
    // Try nested data fields
    if (error.response.data) {
      if (error.response.data.error) return error.response.data.error;
      if (error.response.data.message) return error.response.data.message;
    }
  }
  
  return fallbackMessage;
};

export const handleApiError = (error: unknown): string => {
  if (error instanceof Error) {
    return error.message;
  }
  return 'An unexpected error occurred';
};

export const isApiError = (error: unknown): error is ApiError => {
  return typeof error === 'object' && error !== null && 'message' in error;
}; 