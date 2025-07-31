import { apiClient, API_ENDPOINTS } from '@/lib/api';

// Types and Interfaces
export enum CampaignStatus {
  DRAFT = 'draft',
  RUNNING = 'running',
  PAUSED = 'paused',
  COMPLETED = 'completed'
}

export enum ExecutionStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  FAILED = 'failed',
  SKIPPED = 'skipped'
}

export enum CampaignChannel {
  EMAIL = 'email',
  LINKEDIN = 'linkedin',
  SMS = 'sms'
}

// AI Generate Types
export interface AIGenerateRequest {
  message: string;
  channel: 'email' | 'linkedin' | 'message';
  tone?: string;
  leadData?: Record<string, any>;
  scriptType?: 'custom' | 'ai_generated';
  campaignId?: string;
  saveScript?: boolean;
}

export interface AIGenerateResponse {
  success: boolean;
  response: string;
  metadata: {
    channel: string;
    tone?: string;
    timestamp: string;
    originalMessage: string;
    scriptSaved: boolean;
    requestId: string;
    processingTime: number;
  };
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

export interface User {
  id: string;
  // ... other user fields
}

export interface CampaignConfig {
  channels?: CampaignChannel[];
  emailConnected?: boolean;
  linkedinConnected?: boolean;
  smsConnected?: boolean;
  dailyLimit?: number;
  startDate?: string; // ISO date string
  timeZone?: string;
  sendingWindow?: string;
  autoStopOnReply?: boolean;
  channelSpacing?: boolean;
  personalization?: boolean;
  trackEngagement?: boolean;
}

export interface CampaignMetrics {
  totalLeads: number;
  leadsCount: number; // Backend returns this field
  progress: number;
  sentCount: number;
  repliesCount: number;
  openRate: number;
  replyRate: string;
  dailyAverage: number;
  channelsActive: number;
  isActive: boolean;
  daysRunning: number;
  estimatedCompletion: number;
}

export interface Campaign {
  id: string;
  name: string;
  description?: string;
  status: CampaignStatus;
  createdAt: string; // datetime string from API
  config?: CampaignConfig;
  metrics?: CampaignMetrics;
  sequences?: any[];
}

export interface Sequence {
  id: string;
  name?: string;
  description?: string;
}

export interface CreateSequenceRequest {
  id?: string;
  name: string;
  description?: string;
  payload?: {
    steps: any[];
    config: {
      startTrigger: string;
      maxExecutionTime?: number;
      timezone?: string;
      allowWeekends?: boolean;
      allowedHours?: {
        start: string;
        end: string;
      };
    };
  };
}

export interface SequenceResponse {
  message: string;
  data: {
    id: string;
    name: string;
    description?: string;
    payload?: any;
    createdAt: string;
  };
}

export interface CreateUserScriptsRequest {
  message: string;
  messageType?: 'custom' | 'ai';
  messageFormat?: 'html' | 'text';
  channel?: 'email' | 'linkedin' | 'sms';
  subject?: string;
}

export interface UserScriptsResponse {
  message: string;
  data: {
    id: string;
    messageId: string;
    message: string;
    messageType: 'custom' | 'ai_generated';
    messageFormat?: 'html' | 'text';
    channel?: 'email' | 'linkedin' | 'sms';
    subject?: string;
    createdAt: string;
  };
}

export interface CreateCampaignRequest {
  name: string;
  description?: string;
  sequenceId?: string;
}

export interface UpdateCampaignRequest {
  name?: string;
  description?: string;
  channels?: CampaignChannel[];
  connectedChannels?: {
    email: boolean;
    linkedin: boolean;
    sms: boolean;
  };
  dailyLimit?: number;
  startDate?: string; // ISO date
  timeZone?: string;
  sendingWindow?: string;
  advancedSettings?: {
    autoStopOnReply: boolean;
    channelSpacing: boolean;
    personalization: boolean;
    trackEngagement: boolean;
  };
  sequences?: any[];
  status?: string;
  leadListUrl?: string;
}

export interface UpdateCampaignLeadListRequest {
  processedFileUrl?: string;
  originalFileUrl?: string;
  totalLeads?: number;
  validLeads?: number;
  invalidLeads?: number;
}

// New campaign management interfaces
export interface StartCampaignResponse {
  success: boolean;
  message: string;
  campaign: {
    id: string;
    name: string;
    status: CampaignStatus;
    startDate: string;
    timezone: string;
  };
}

export interface PauseCampaignResponse {
  success: boolean;
  message: string;
}

export interface CampaignStatusResponse {
  success: boolean;
  campaign: {
    id: string;
    name: string;
    status: CampaignStatus;
    outreachStarted: boolean;
    lastExecutionTime: string;
    nextExecutionTime: string;
    statistics: {
      total: number;
      completed: number;
      failed: number;
      pending: number;
      successRate: number;
    };
  };
}

export interface RunningCampaignsResponse {
  success: boolean;
  campaigns: Array<{
    id: string;
    name: string;
    status: CampaignStatus;
    outreachStarted: boolean;
    lastExecutionTime: string;
    nextExecutionTime: string;
    config: {
      startDate: string;
      timezone: string;
      sendingWindow: string;
    };
  }>;
}

export interface TriggerCampaignResponse {
  success: boolean;
  message: string;
}

export interface ExecutionHistoryItem {
  id: string;
  stepId: string;
  leadEmail: string;
  status: ExecutionStatus;
  scheduledTime: string;
  executedTime: string;
  retryCount: number;
  errorMessage: string | null;
}

export interface ExecutionHistoryResponse {
  success: boolean;
  executions: ExecutionHistoryItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

// Response interfaces matching backend structure
export interface CampaignResponse {
  message: string;
  data: Campaign;
}

export interface CampaignsResponse {
  data: Campaign[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface CampaignDetailResponse {
  data: Campaign;
}

export interface DeleteCampaignResponse {
  message: string;
}

export interface UpdateCampaignStatusResponse {
  message: string;
  data: Campaign;
}

export interface UpdateCampaignLeadListResponse {
  message: string;
  data: {
    campaignId: string;
    leadListUrl: string;
    uploadResults: {
      originalFileUrl?: string;
      processedFileUrl?: string;
      totalLeads: number;
      validLeads: number;
      invalidLeads: number;
    };
    config?: CampaignConfig;
    metrics?: CampaignMetrics;
  };
}

export interface CampaignMetricsData {
  totalLeads: number;
  leadsCount: number; // Backend returns this field
  progress: number;
  sentCount: number;
  repliesCount: number;
  openRate: number;
  replyRate: string;
  dailyAverage: number;
  channelsActive: number;
  isActive: boolean;
  daysRunning: number;
  estimatedCompletion: number;
}

export interface CampaignMetricsResponse {
  data: {
    campaign: Campaign;
    metrics: CampaignMetricsData;
    config: CampaignConfig;
  };
}

// API Calls
export const campaignCalls = {
  // Create a new campaign
  createCampaign: async (data: CreateCampaignRequest): Promise<CampaignResponse> => {
    const response = await apiClient.post(API_ENDPOINTS.CAMPAIGNS.BASE, data);
    return response.data;
  },

  // Create a new sequence (as part of campaigns)
  createCampaignSequence: async (data: CreateSequenceRequest): Promise<SequenceResponse> => {
    const response = await apiClient.post(`${API_ENDPOINTS.CAMPAIGNS.BASE}/${data.id}/sequence`, data);
    return response.data;
  },

  createSequence: async (data: CreateSequenceRequest): Promise<SequenceResponse> => {
    const response = await apiClient.post(`${API_ENDPOINTS.CAMPAIGNS.BASE}/sequences`, data);
    return response.data;
  },

  // Create user scripts
  createUserScripts: async (data: CreateUserScriptsRequest): Promise<UserScriptsResponse> => {
    const response = await apiClient.post(`${API_ENDPOINTS.CAMPAIGNS.BASE}/scripts`, data);
    return response.data;
  },

  sendCampaigns: async (id: string): Promise<CampaignResponse> => {
    const response = await apiClient.post(`${API_ENDPOINTS.CAMPAIGNS.BASE}/${id}/outreach`);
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
  getCampaignById: async (id: string): Promise<CampaignDetailResponse> => {
    const response = await apiClient.get(API_ENDPOINTS.CAMPAIGNS.BY_ID(id));
    return response.data;
  },

  // Update a campaign
  updateCampaign: async (id: string, data: Partial<UpdateCampaignRequest>): Promise<CampaignResponse> => {
    const response = await apiClient.put(API_ENDPOINTS.CAMPAIGNS.BY_ID(id), data);
    return response.data;
  },

  // Delete a campaign
  deleteCampaign: async (id: string): Promise<DeleteCampaignResponse> => {
    const response = await apiClient.delete(API_ENDPOINTS.CAMPAIGNS.BY_ID(id));
    return response.data;
  },

  // Update campaign status (play/pause/stop)
  updateCampaignStatus: async (id: string, status: CampaignStatus): Promise<UpdateCampaignStatusResponse> => {
    const response = await apiClient.patch(API_ENDPOINTS.CAMPAIGNS.STATUS(id), { status });
    return response.data;
  },

  // Get campaign metrics and analytics
  getCampaignMetrics: async (id: string): Promise<CampaignMetricsResponse> => {
    const response = await apiClient.get(API_ENDPOINTS.CAMPAIGNS.METRICS(id));
    return response.data;
  },

  // Sync campaign channels
  syncCampaignChannels: async (id: string, data: {
    emails: string[];
    sms: string[];
    linkedinAccounts: string[];
  }): Promise<{
    message: string;
    data: {
      campaignId: string;
      emails: string[];
      sms: string[];
      linkedin: string[];
    };
  }> => {
    const response = await apiClient.post(API_ENDPOINTS.CAMPAIGNS.CHANNELS(id), data);
    return response.data;
  },

  // Sync campaign config
  syncCampaignConfig: async (id: string, data: {
    channels?: CampaignChannel[];
    emailConnected?: boolean;
    linkedinConnected?: boolean;
    smsConnected?: boolean;
    dailyLimit?: number;
    startDate?: string;
    timeZone?: string;
    sendingWindow?: string;
    autoStopOnReply?: boolean;
    channelSpacing?: boolean;
    personalization?: boolean;
    trackEngagement?: boolean;
  }): Promise<{
    message: string;
    data: any; // campaign config object
  }> => {
    const response = await apiClient.post(API_ENDPOINTS.CAMPAIGNS.CONFIG(id), data);
    return response.data;
  },

  // Update campaign lead list
  updateCampaignLeadList: async (id: string, data: UpdateCampaignLeadListRequest): Promise<UpdateCampaignLeadListResponse> => {
    const response = await apiClient.post(API_ENDPOINTS.CAMPAIGNS.LEAD_LIST(id), data);
    return response.data;
  },

  // New campaign management API calls
  startCampaign: async (campaignId: string): Promise<StartCampaignResponse> => {
    const response = await apiClient.post(API_ENDPOINTS.CAMPAIGNS.START(campaignId));
    return response.data;
  },

  pauseCampaign: async (campaignId: string): Promise<PauseCampaignResponse> => {
    const response = await apiClient.post(API_ENDPOINTS.CAMPAIGNS.PAUSE(campaignId));
    return response.data;
  },

  getCampaignStatus: async (campaignId: string): Promise<CampaignStatusResponse> => {
    const response = await apiClient.get(API_ENDPOINTS.CAMPAIGNS.STATUS(campaignId));
    return response.data;
  },

  getRunningCampaigns: async (): Promise<RunningCampaignsResponse> => {
    const response = await apiClient.get(API_ENDPOINTS.CAMPAIGNS.RUNNING);
    return response.data;
  },

  triggerCampaignExecution: async (campaignId: string): Promise<TriggerCampaignResponse> => {
    const response = await apiClient.post(API_ENDPOINTS.CAMPAIGNS.TRIGGER(campaignId));
    return response.data;
  },

  // Get execution history
  getExecutionHistory: async (campaignId: string, params?: {
    page?: number;
    limit?: number;
  }): Promise<ExecutionHistoryResponse> => {
    const response = await apiClient.get(API_ENDPOINTS.CAMPAIGNS.EXECUTIONS(campaignId), { params });
    return response.data;
  },

  // AI Generate
  generateAI: async (data: AIGenerateRequest): Promise<AIGenerateResponse> => {
    const response = await apiClient.post(API_ENDPOINTS.AI.GENERATE, data);
    return response.data;
  },
}; 
