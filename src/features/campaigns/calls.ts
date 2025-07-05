import { apiClient, API_ENDPOINTS } from '@/lib/api';

// Types and Interfaces
export enum CampaignStatus {
  DRAFT = 'draft',
  RUNNING = 'running',
  PAUSED = 'paused',
  COMPLETED = 'completed'
}

export enum CampaignChannel {
  EMAIL = 'email',
  LINKEDIN = 'linkedin',
  SMS = 'sms'
}

export interface ConnectedChannels {
  email: boolean;
  linkedin: boolean;
  sms: boolean;
}

export interface AdvancedSettings {
  autoStopOnReply: boolean;
  channelSpacing: boolean;
  personalization: boolean;
  trackEngagement: boolean;
}

export interface Campaign {
  id: string;
  name: string;
  description?: string;
  status: CampaignStatus;
  channels: CampaignChannel[];
  connectedChannels: ConnectedChannels;
  leadListId?: string;
  sequencerId?: string;
  dailyLimit: number;
  startDate?: string;
  timeZone: string;
  sendingWindow: string;
  advancedSettings: AdvancedSettings;
  leadsCount: number;
  progress: number;
  sentCount: number;
  repliesCount: number;
  openRate: number;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCampaignRequest {
  name: string;
  description?: string;
  channels: CampaignChannel[];
  connectedChannels: ConnectedChannels;
  leadListId?: string;
  sequencerId?: string;
  dailyLimit?: number;
  startDate?: string;
  timeZone?: string;
  sendingWindow?: string;
  advancedSettings: AdvancedSettings;
  leadsCount?: number;
  status?: 'draft' | 'running';
}

export interface UpdateCampaignRequest extends Partial<CreateCampaignRequest> {
  id: string;
}

export interface CampaignResponse {
  message: string;
  data: Campaign;
}

export interface CampaignsResponse {
  message: string;
  data: Campaign[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface CampaignMetrics {
  totalSent: number;
  totalReplies: number;
  totalOpens: number;
  totalClicks: number;
  openRate: number;
  replyRate: number;
  clickRate: number;
  bounceRate: number;
}

export interface CampaignMetricsResponse {
  message: string;
  data: {
    campaign: Campaign;
    metrics: CampaignMetrics;
  };
}

// API Calls
export const campaignCalls = {
  // Create a new campaign
  createCampaign: async (data: CreateCampaignRequest): Promise<CampaignResponse> => {
    const response = await apiClient.post(API_ENDPOINTS.CAMPAIGNS.BASE, data);
    return response.data;
  },

  // Get all campaigns for the authenticated user
  getCampaigns: async (params?: {
    status?: string;
    page?: number;
    limit?: number;
  }): Promise<CampaignsResponse> => {
    const response = await apiClient.get(API_ENDPOINTS.CAMPAIGNS.BASE, { params });
    return response.data;
  },

  // Get a specific campaign by ID
  getCampaignById: async (id: string): Promise<CampaignResponse> => {
    const response = await apiClient.get(API_ENDPOINTS.CAMPAIGNS.BY_ID(id));
    return response.data;
  },

  // Update a campaign
  updateCampaign: async (id: string, data: Partial<UpdateCampaignRequest>): Promise<CampaignResponse> => {
    const response = await apiClient.put(API_ENDPOINTS.CAMPAIGNS.BY_ID(id), data);
    return response.data;
  },

  // Delete a campaign
  deleteCampaign: async (id: string): Promise<{ message: string }> => {
    const response = await apiClient.delete(API_ENDPOINTS.CAMPAIGNS.BY_ID(id));
    return response.data;
  },

  // Update campaign status (play/pause/stop)
  updateCampaignStatus: async (id: string, status: CampaignStatus): Promise<CampaignResponse> => {
    const response = await apiClient.patch(API_ENDPOINTS.CAMPAIGNS.STATUS(id), { status });
    return response.data;
  },

  // Get campaign metrics and analytics
  getCampaignMetrics: async (id: string): Promise<CampaignMetricsResponse> => {
    const response = await apiClient.get(API_ENDPOINTS.CAMPAIGNS.METRICS(id));
    return response.data;
  },

  // Duplicate a campaign
  duplicateCampaign: async (id: string, name?: string): Promise<CampaignResponse> => {
    const response = await apiClient.post(API_ENDPOINTS.CAMPAIGNS.DUPLICATE(id), { name });
    return response.data;
  }
}; 