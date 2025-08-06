import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { dashboardCalls, type DashboardData } from './calls';

// Query keys
export const dashboardKeys = {
  all: ['dashboard'] as const,
  data: () => [...dashboardKeys.all, 'data'] as const,
};

// Hook to fetch dashboard data
export const useDashboardData = () => {
  return useQuery({
    queryKey: dashboardKeys.data(),
    queryFn: async (): Promise<DashboardData> => {
      const response = await dashboardCalls.getDashboardData();
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
    retry: 2,
  });
};

// Hook to get user data from dashboard
export const useDashboardUser = () => {
  const { data: dashboardData, ...rest } = useDashboardData();
  
  return {
    data: dashboardData?.user || null,
    ...rest,
  };
};

// Hook to get metrics from dashboard
export const useDashboardMetrics = () => {
  const { data: dashboardData, ...rest } = useDashboardData();
  
  return {
    data: dashboardData?.metrics || null,
    ...rest,
  };
};

// Hook to get campaigns from dashboard
export const useDashboardCampaigns = () => {
  const { data: dashboardData, ...rest } = useDashboardData();
  
  return {
    data: dashboardData?.campaigns || null,
    ...rest,
  };
}; 