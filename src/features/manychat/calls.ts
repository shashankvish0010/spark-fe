import { apiClient } from '@/src/lib/api';

export interface ManyChatValidationRequest {
  apiKey: string;
  pageId?: string;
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

/**
 * ManyChat API calls
 */
export const manychatCalls = {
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
  }
}; 