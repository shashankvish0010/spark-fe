import { apiClient, API_ENDPOINTS } from '@/src/lib/api';

export interface ManyChatValidationRequest {
  apiKey: string;
  pageId?: string;
  userId?: string; // Added userId
}

export interface ManyChatPageInfo {
  id: string;
  name: string;
  username?: string;
  category?: string;
  followers_count?: number;
  verified?: boolean;
}

export interface ManyChatValidationResponse {
  success: boolean;
  message: string;
  pageInfo?: ManyChatPageInfo;
  error?: string;
}

export interface ManyChatFlow {
  ns: string;
  name: string;
  folder_id: number;
}

export interface ManyChatFolder {
  id: number;
  name: string;
  parent_id: number;
}

export interface ManyChatFlowsResponse {
  success: boolean;
  message: string;
  flows?: ManyChatFlow[];
  folders?: ManyChatFolder[];
  error?: string;
}

export interface ManyChatTypeformRequest {
  businessType: string; // Changed from enum to string to allow custom text
  goalType: string; // Changed from enum to string to allow custom text
  assetLink: string;
  calendlyUrl?: string;
  aiPromptCustomization?: string;
  caseStudies?: string;
  pageId: string;
  userId: string;
  useDefaultPrompt?: boolean;
}

export interface ManyChatTypeformResponse {
  success: boolean;
  message: string;
  data?: {
    agentId: string;
    ctaKeyword: string;
    webhookUrl: string;
    status: 'active' | 'inactive';
  };
  error?: string;
}

export interface ManyChatStatusResponse {
  success: boolean;
  hasManyChatConnection: boolean;
  hasFormData: boolean;
  suggestedStep: 'connect' | 'typeform' | 'webhook';
  userData?: {
    pageId: string;
    businessType?: string;
    goal?: string;
    calendlyUrl?: string;
    offerPageUrl?: string;
    caseStudies?: string;
    prompt?: string;
  };
  message: string;
  error?: string;
}

export interface ManyChatDisconnectResponse {
  success: boolean;
  message: string;
  disconnectedCount?: number;
  error?: string;
}

/**
 * ManyChat API calls
 */
export const manychatCalls = {
  /**
   * Checks if user has existing ManyChat credentials and form data
   */
  checkUserStatus: async (userId: string): Promise<ManyChatStatusResponse> => {
    try {
      const response = await apiClient.post('/api/v1/manychat/status', { userId });
      return response.data;
    } catch (error: any) {
      console.error('ManyChat status check error:', error);
      
      if (error.response?.data) {
        return error.response.data;
      }
      
      return {
        success: false,
        hasManyChatConnection: false,
        hasFormData: false,
        suggestedStep: 'connect',
        message: 'Failed to check user status',
        error: 'network_error'
      };
    }
  },

  /**
   * Disconnects ManyChat by removing user from ManyChat users table
   */
  disconnectManyChat: async (userId: string): Promise<ManyChatDisconnectResponse> => {
    try {
      const response = await apiClient.post('/api/v1/manychat/disconnect', { userId });
      return response.data;
    } catch (error: any) {
      console.error('ManyChat disconnect error:', error);
      
      if (error.response?.data) {
        return error.response.data;
      }
      
      return {
        success: false,
        message: 'Failed to disconnect ManyChat',
        error: 'network_error'
      };
    }
  },

  /**
   * Validates ManyChat API key and optionally page ID
   */
  validateCredentials: async (request: ManyChatValidationRequest): Promise<ManyChatValidationResponse> => {
    try {
      const response = await apiClient.post('/api/v1/manychat/validate', request);
      return response.data;
    } catch (error: any) {
      console.error('ManyChat validation error:', error);
      
      // Handle different error scenarios
      if (error.response?.data) {
        return error.response.data;
      }
      
      return {
        success: false,
        message: 'Failed to validate ManyChat credentials',
        error: 'network_error'
      };
    }
  },

  /**
   * Gets page information using ManyChat API
   */
  getPageInfo: async (apiKey: string): Promise<ManyChatValidationResponse> => {
    try {
      const response = await apiClient.post('/api/v1/manychat/page-info', { apiKey });
      return response.data;
    } catch (error: any) {
      console.error('ManyChat page info error:', error);
      
      if (error.response?.data) {
        return error.response.data;
      }
      
      return {
        success: false,
        message: 'Failed to retrieve page information',
        error: 'network_error'
      };
    }
  },

  /**
   * Gets flows from ManyChat API
   */
  getFlows: async (apiKey: string): Promise<ManyChatFlowsResponse> => {
    try {
      const response = await apiClient.post('/api/v1/manychat/flows', { apiKey });
      return response.data;
    } catch (error: any) {
      console.error('ManyChat flows error:', error);
      
      if (error.response?.data) {
        return error.response.data;
      }
      
      return {
        success: false,
        message: 'Failed to retrieve flows',
        error: 'network_error'
      };
    }
  },

  /**
   * Submits typeform data to create Instagram AI agent
   */
  submitTypeform: async (request: ManyChatTypeformRequest): Promise<ManyChatTypeformResponse> => {
    try {
      const response = await apiClient.post(API_ENDPOINTS.MANYCHAT.TYPEFORM, request);
      return response.data;
    } catch (error: any) {
      console.error('ManyChat typeform error:', error);
      
      if (error.response?.data) {
        return error.response.data;
      }
      
      return {
        success: false,
        message: 'Failed to submit typeform data',
        error: 'network_error'
      };
    }
  }
}; 