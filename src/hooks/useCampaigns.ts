import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { campaignService } from '@/services/campaign.service';
import {
  CreateCampaignRequest,
  UpdateCampaignRequest,
  CampaignStatus,
  Campaign
} from '@/types/campaign';

// Query keys
export const campaignKeys = {
  all: ['campaigns'] as const,
  lists: () => [...campaignKeys.all, 'list'] as const,
  list: (filters: Record<string, any>) => [...campaignKeys.lists(), filters] as const,
  details: () => [...campaignKeys.all, 'detail'] as const,
  detail: (id: string) => [...campaignKeys.details(), id] as const,
};

// Get campaigns query
export const useCampaigns = (params?: {
  status?: string;
  page?: number;
  limit?: number;
}) => {
  return useQuery({
    queryKey: campaignKeys.list(params || {}),
    queryFn: () => campaignService.getCampaigns(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Get single campaign query
export const useCampaign = (id: string) => {
  return useQuery({
    queryKey: campaignKeys.detail(id),
    queryFn: () => campaignService.getCampaignById(id),
    enabled: !!id,
  });
};

// Create campaign mutation
export const useCreateCampaign = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateCampaignRequest) => campaignService.createCampaign(data),
    onSuccess: (response) => {
      // Invalidate campaigns list to refetch
      queryClient.invalidateQueries({ queryKey: campaignKeys.lists() });
      
      // Show success message
      const action = response.data.status === 'running' ? 'created and launched' : 'created';
      toast.success(`Campaign ${action} successfully!`);
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.error || 'Failed to create campaign');
    },
  });
};

// Update campaign mutation
export const useUpdateCampaign = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<UpdateCampaignRequest> }) => 
      campaignService.updateCampaign(id, data),
    onSuccess: (response) => {
      // Update the specific campaign in cache
      queryClient.setQueryData(
        campaignKeys.detail(response.data.id),
        response
      );
      
      // Invalidate campaigns list
      queryClient.invalidateQueries({ queryKey: campaignKeys.lists() });
      
      toast.success('Campaign updated successfully!');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.error || 'Failed to update campaign');
    },
  });
};

// Delete campaign mutation
export const useDeleteCampaign = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => campaignService.deleteCampaign(id),
    onSuccess: (_, id) => {
      // Remove from cache
      queryClient.removeQueries({ queryKey: campaignKeys.detail(id) });
      
      // Invalidate campaigns list
      queryClient.invalidateQueries({ queryKey: campaignKeys.lists() });
      
      toast.success('Campaign deleted successfully!');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.error || 'Failed to delete campaign');
    },
  });
};

// Update campaign status mutation
export const useUpdateCampaignStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: CampaignStatus }) => 
      campaignService.updateCampaignStatus(id, status),
    onSuccess: (response) => {
      // Update the specific campaign in cache
      queryClient.setQueryData(
        campaignKeys.detail(response.data.id),
        response
      );
      
      // Update campaigns list cache
      queryClient.setQueryData(
        campaignKeys.lists(),
        (oldData: any) => {
          if (!oldData) return oldData;
          
          return {
            ...oldData,
            data: oldData.data.map((campaign: Campaign) =>
              campaign.id === response.data.id ? response.data : campaign
            ),
          };
        }
      );
      
      const statusMessages = {
        [CampaignStatus.RUNNING]: 'Campaign started successfully!',
        [CampaignStatus.PAUSED]: 'Campaign paused successfully!',
        [CampaignStatus.DRAFT]: 'Campaign saved as draft!',
        [CampaignStatus.COMPLETED]: 'Campaign completed!',
      };
      
      toast.success(statusMessages[response.data.status] || 'Campaign status updated!');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.error || 'Failed to update campaign status');
    },
  });
};

// Get campaign metrics query
export const useCampaignMetrics = (id: string) => {
  return useQuery({
    queryKey: [...campaignKeys.detail(id), 'metrics'],
    queryFn: () => campaignService.getCampaignMetrics(id),
    enabled: !!id,
  });
};

// Duplicate campaign mutation
export const useDuplicateCampaign = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, name }: { id: string; name?: string }) => 
      campaignService.duplicateCampaign(id, name),
    onSuccess: () => {
      // Invalidate campaigns list to refetch
      queryClient.invalidateQueries({ queryKey: campaignKeys.lists() });
      
      toast.success('Campaign duplicated successfully!');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.error || 'Failed to duplicate campaign');
    },
  });
}; 