import { apiClient, API_ENDPOINTS } from '@/lib/api';

// Types and Interfaces
export interface DashboardUserData {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface DashboardMetricsData {
  totalLeads: number;
  qualifiedLeads: number;
  activeCampaigns: number;
  pendingApproval: number;
  totalSent: number;
  totalReplies: number;
  averageOpenRate: number;
}

export interface DashboardCampaignMetrics {
  leadsCount: number;
  sentCount: number;
  repliesCount: number;
  openRate: number;
  progress: number;
}

export interface DashboardCampaignData {
  id: string;
  name: string;
  status: string;
  createdAt: string;
  metrics: DashboardCampaignMetrics;
}

export interface DashboardData {
  user: DashboardUserData;
  metrics: DashboardMetricsData;
  campaigns: DashboardCampaignData[];
}

export interface DashboardResponse {
  success: boolean;
  message: string;
  data: DashboardData;
}

// API Calls
export const dashboardCalls = {
  // Get dashboard data for authenticated user
  getDashboardData: async (): Promise<DashboardResponse> => {
    const response = await apiClient.get(API_ENDPOINTS.DASHBOARD.DATA, {
      timeout: 60000
    });
    return response.data;
  },
}; 