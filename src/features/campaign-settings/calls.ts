import { apiClient, API_ENDPOINTS } from '@/lib/api';

// Types and Interfaces
export interface CampaignGeneralSettings {
  name?: string;
  description?: string;
  startDate?: string;
}

export interface CampaignChannelsSettings {
  email?: string[];
  sms?: string[];
  linkedin?: string[];
}

export interface CampaignTimingSettings {
  timeZone?: string;
  sendingWindow?: string;
  timing?: {
    startTime?: string;
    endTime?: string;
    activeDays?: string[];
    isActive?: boolean;
  };
  isActive?: boolean;
}

export interface CampaignAdvancedSettings {
  aiResponses?: boolean;
  trackEngagement?: boolean;
}

// API Response Types
export interface CampaignGeneralResponse {
  message: string;
  data: {
    id: string;
    name: string;
    description: string;
  };
}

export interface CampaignChannelsResponse {
  message: string;
  data: {
    email: string[];
    sms: string[];
    linkedin: string[];
  };
}

export interface CampaignTimingResponse {
  message: string;
  data: {
    timeZone: string;
    sendingWindow: string;
    startTime: string;
    endTime: string;
    activeDays: string[];
    isActive: boolean;
  };
}

export interface CampaignAdvancedResponse {
  message: string;
  data: {
    aiResponses: boolean;
    trackEngagement: boolean;
  };
}

// API Calls
export const campaignSettingsCalls = {
  // Update General Settings
  updateGeneral: async (
    campaignId: string,
    settings: CampaignGeneralSettings
  ): Promise<CampaignGeneralResponse> => {
    const response = await apiClient.put(
      API_ENDPOINTS.CAMPAIGN_SETTINGS.GENERAL(campaignId),
      settings
    );
    return response.data;
  },

  // Update Campaign Channels
  updateChannels: async (
    campaignId: string,
    settings: CampaignChannelsSettings
  ): Promise<CampaignChannelsResponse> => {
    const response = await apiClient.put(
      API_ENDPOINTS.CAMPAIGN_SETTINGS.CHANNELS(campaignId),
      settings
    );
    return response.data;
  },

  // Update Campaign Timing
  updateTiming: async (
    campaignId: string,
    settings: CampaignTimingSettings
  ): Promise<CampaignTimingResponse> => {
    const response = await apiClient.put(
      API_ENDPOINTS.CAMPAIGN_SETTINGS.TIMING(campaignId),
      settings
    );
    return response.data;
  },

  // Update Advanced Settings
  updateAdvanced: async (
    campaignId: string,
    settings: CampaignAdvancedSettings
  ): Promise<CampaignAdvancedResponse> => {
    const response = await apiClient.put(
      API_ENDPOINTS.CAMPAIGN_SETTINGS.ADVANCED(campaignId),
      settings
    );
    return response.data;
  },
};
