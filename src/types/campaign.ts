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
  data: Campaign[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
} 