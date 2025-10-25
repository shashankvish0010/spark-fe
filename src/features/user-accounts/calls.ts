import { apiClient, API_ENDPOINTS } from '@/lib/api';
import { ConnectedAccountsByUserIdResponse } from '../campaigns/calls';

// Types and Interfaces
export interface ConnectedAccounts {
  email: string[];
  sms: string[];
  linkedin: string[];
}

export interface SetConnectedAccountsRequest {
  emails: string[];
  sms: string[];
  linkedinAccounts: string[];
}

export interface SetConnectedAccountsResponse {
  message: string;
  data: {
    emails: string[];
    sms: string[];
    linkedin: string[];
  };
}

export interface GetConnectedAccountsResponse {
  data: {
    connectedAccounts: ConnectedAccounts;
  };
}

// API Calls
export const userAccountsCalls = {
  // Get user connected accounts
  getConnectedAccounts: async (): Promise<GetConnectedAccountsResponse> => {
    const response = await apiClient.get(API_ENDPOINTS.CAMPAIGNS.USER_CONNECTED_ACCOUNTS);
    return response.data;
  },

  // Get user connected accounts by user ID with full details
  getConnectedAccountsByUserId: async (userId: string): Promise<ConnectedAccountsByUserIdResponse> => {
    const response = await apiClient.get(`${API_ENDPOINTS.CAMPAIGNS.USER_CONNECTED_ACCOUNTS}/${userId}`);
    return response.data;
  },

  // Set user connected accounts
  setConnectedAccounts: async (data: SetConnectedAccountsRequest): Promise<SetConnectedAccountsResponse> => {
    const response = await apiClient.post(API_ENDPOINTS.CAMPAIGNS.USER_CONNECTED_ACCOUNTS, data);
    return response.data;
  },
}; 