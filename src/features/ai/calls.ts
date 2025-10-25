import { apiClient, API_ENDPOINTS } from '@/lib/api';
import type { 
  GetBriefsParams, 
  BriefPacksResponse, 
  BriefPackResponse 
} from '@/types/brief-pack';

// Types and Interfaces
export type PromptType = 'General' | 'Reply' | 'Message';

export interface UserPrompt {
  id: string;
  prompt: string;
  type: PromptType;
  variables: string[];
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
  variables: string[];
  createdAt: string;
  updatedAt: string;
}

export interface SyncOfferPromptsRequest {
  icpSubmissionFormId: string;
  userPromptsIds: string[];
  name: string;
}

export interface SyncOfferPromptsData {
  id: string;
  icpSubmissionFormId: string;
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

// Brief Pack Types
export type { 
  GetBriefsParams, 
  BriefPacksResponse, 
  BriefPackResponse 
} from '@/types/brief-pack';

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
