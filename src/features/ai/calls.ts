import { apiClient, API_ENDPOINTS } from '@/lib/api';
import type { 
  GetBriefsParams, 
  BriefPacksResponse, 
  BriefPackResponse 
} from '@/src/types/offer';

// Types and Interfaces
export type PromptType = 'Reply' | 'Message';

export interface UserPrompt {
  id: string;
  prompt: string;
  type: PromptType;
  variables?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreatePromptRequest {
  prompt: string;
  type: PromptType;
  variables?: string[];
}

export interface UpdatePromptRequest {
  prompt?: string;
  type?: PromptType;
  variables?: string[];
}

export interface GetPromptsParams {
  type?: PromptType;
  page?: number;
  limit?: number;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface UserPromptsData {
  prompts: UserPrompt[];
  pagination: PaginationInfo;
}

export interface PromptData {
  id: string;
  prompt: string;
  type: PromptType;
  variables?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface SyncOfferPromptsRequest {
  userPromptsIds: string[];
  name: string;
  webSearch: boolean;
  icpSubmissionFormId: string;
  offerId?: string; // Optional: when provided, updates existing offer instead of creating new one
}

export interface SyncOfferPromptsData {
  id: string;
  prompts: string[];
  createdAt: string;
}

// Response interfaces
export interface PromptResponse {
  success: boolean;
  data: PromptData;
}

export interface UserPromptsResponse {
  success: boolean;
  data: UserPromptsData;
}

export interface DeletePromptResponse {
  success: boolean;
  message: string;
}

export interface SyncOfferPromptsResponse {
  success: boolean;
  data: SyncOfferPromptsData;
}

// Campaign Offer Mapping interfaces
export interface CampaignOfferMapping {
  id: string;
  offerId: string;
  variables: Record<string, string>;
  campaign: any; // Campaign entity object
  offer: any; // IcpPromptsMapping entity object
  createdAt: string;
  updatedAt: string;
}

export interface CampaignOfferExistsResponse {
  success: boolean;
  exists: boolean;
  data: CampaignOfferMapping | null;
}

// Chat Types
export interface StartChatBody {
  channelType: 'LinkedIn' | 'Email';
  variablesToMap?: Record<string, string>;
}

export interface ContinueChatBody extends StartChatBody {
  userResponse: string;
}

export interface ChatEntry {
  role: 'system' | 'user';
  message: string;
}

export interface ChatResponse {
  message: string;
  data: {
    chatHistory: ChatEntry[];
  };
}

// Brief Pack Types (using Offer types with aliases)
export type { 
  GetBriefsParams, 
  BriefPacksResponse, 
  BriefPackResponse 
} from '@/src/types/offer';

// API Calls
export const promptCalls = {
  // Create User Prompt
  createPrompt: async (data: CreatePromptRequest): Promise<PromptResponse> => {
    const response = await apiClient.post(API_ENDPOINTS.PROMPTS.BASE, data);
    return response.data;
  },

  // Get All User Prompts
  getPrompts: async (params?: GetPromptsParams): Promise<UserPromptsResponse> => {
    const response = await apiClient.get(API_ENDPOINTS.PROMPTS.BASE, { params });
    return response.data;
  },

  // Get Single Prompt
  getPromptById: async (id: string): Promise<PromptResponse> => {
    const response = await apiClient.get(API_ENDPOINTS.PROMPTS.BY_ID(id));
    return response.data;
  },

  // Update Prompt
  updatePrompt: async (id: string, data: UpdatePromptRequest): Promise<PromptResponse> => {
    const response = await apiClient.put(API_ENDPOINTS.PROMPTS.BY_ID(id), data);
    return response.data;
  },

  // Delete Prompt
  deletePrompt: async (id: string): Promise<DeletePromptResponse> => {
    const response = await apiClient.delete(API_ENDPOINTS.PROMPTS.BY_ID(id));
    return response.data;
  },

  // Sync Offer Prompts
  syncOfferPrompts: async (data: SyncOfferPromptsRequest): Promise<SyncOfferPromptsResponse> => {
    const response = await apiClient.post(API_ENDPOINTS.PROMPTS.SYNC_OFFER, data);
    return response.data;
  },

  // Sync Campaign With Offer
  syncCampaignWithOffer: async (id: string, data: { campaignId: string, variables?: Record<string, string> }): Promise<any> => {
    const response = await apiClient.post(API_ENDPOINTS.PROMPTS.SYNC_CAMPAIGN(id), data);
    return response.data;
  },

  // Get Prompts for Offer
  getPromptsForOffer: async (id: string): Promise<any> => {
    const response = await apiClient.get(API_ENDPOINTS.PROMPTS.GET_PROMPTS(id));
    return response.data;
  },

  // Start or Continue Chat for ICP Prompts
  startOrContinueChat: async (
    recordId: string,
    body: StartChatBody | ContinueChatBody
  ): Promise<ChatResponse> => {
    const response = await apiClient.post(API_ENDPOINTS.PROMPTS.CHAT_START(recordId), body, {
      timeout: 60000, // 60 second timeout for AI processing
    });
    return response.data;
  },

  deleteOfferPrompt: async (id: string): Promise<DeletePromptResponse> => {
    const response = await apiClient.delete(
      API_ENDPOINTS.PROMPTS.DELETE_OFFER_PROMPT(id)
    );
    return response.data;
  },

  // Check if campaign has associated offer
  checkCampaignOfferExists: async (campaignId: string): Promise<CampaignOfferExistsResponse> => {
    const response = await apiClient.get(API_ENDPOINTS.PROMPTS.CAMPAIGN_OFFER_EXISTS(campaignId));
    return response.data;
  },
};

// Brief Pack API Calls
export const briefCalls = {
  // Get All Briefs
  getBriefs: async (params?: GetBriefsParams): Promise<BriefPacksResponse> => {
    const response = await apiClient.get(API_ENDPOINTS.BRIEFS.BASE, { params });
    return response.data;
  },

  // Get Single Brief
  getBriefById: async (id: string): Promise<BriefPackResponse> => {
    const response = await apiClient.get(API_ENDPOINTS.BRIEFS.BY_ID(id));
    return response.data;
  },
};
