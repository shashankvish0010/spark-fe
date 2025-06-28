import axios from 'axios';
import {
  Campaign,
  CreateCampaignRequest,
  UpdateCampaignRequest,
  CampaignResponse,
  CampaignsResponse,
  CampaignStatus
} from '@/types/campaign';

// Construct API URL without duplication
const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
const API_URL = baseUrl.endsWith('/api/v1') ? baseUrl : `${baseUrl}/api/v1`;

// Add auth token to all requests
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const campaignService = {
  // Create a new campaign
  createCampaign: async (data: CreateCampaignRequest): Promise<CampaignResponse> => {
    const response = await axios.post(`${API_URL}/campaigns`, data);
    return response.data;
  },

  // Get all campaigns for the authenticated user
  getCampaigns: async (params?: {
    status?: string;
    page?: number;
    limit?: number;
  }): Promise<CampaignsResponse> => {
    const response = await axios.get(`${API_URL}/campaigns`, { params });
    return response.data;
  },

  // Get a specific campaign by ID
  getCampaignById: async (id: string): Promise<CampaignResponse> => {
    const response = await axios.get(`${API_URL}/campaigns/${id}`);
    return response.data;
  },

  // Update a campaign
  updateCampaign: async (id: string, data: Partial<UpdateCampaignRequest>): Promise<CampaignResponse> => {
    const response = await axios.put(`${API_URL}/campaigns/${id}`, data);
    return response.data;
  },

  // Delete a campaign
  deleteCampaign: async (id: string): Promise<{ message: string }> => {
    const response = await axios.delete(`${API_URL}/campaigns/${id}`);
    return response.data;
  },

  // Update campaign status (play/pause/stop)
  updateCampaignStatus: async (id: string, status: CampaignStatus): Promise<CampaignResponse> => {
    const response = await axios.patch(`${API_URL}/campaigns/${id}/status`, { status });
    return response.data;
  },

  // Get campaign metrics and analytics
  getCampaignMetrics: async (id: string): Promise<{ data: { campaign: any; metrics: any } }> => {
    const response = await axios.get(`${API_URL}/campaigns/${id}/metrics`);
    return response.data;
  },

  // Duplicate a campaign
  duplicateCampaign: async (id: string, name?: string): Promise<CampaignResponse> => {
    const response = await axios.post(`${API_URL}/campaigns/${id}/duplicate`, { name });
    return response.data;
  }
}; 