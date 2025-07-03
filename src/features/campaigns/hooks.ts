import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { 
  campaignCalls, 
  type CreateCampaignRequest, 
  type UpdateCampaignRequest, 
  type CampaignStatus,
  type Campaign 
} from './calls';
import { createQueryKeys, optimisticUpdate, invalidateQueries, removeQueries } from '@/lib/query-client';

// Query keys with better type safety
export const campaignKeys = createQueryKeys('campaigns');

// Get campaigns query
export const useCampaigns = (params?: {
  status?: string;
  page?: number;
  limit?: number;
}) => {
  return useQuery({
    queryKey: campaignKeys.list(params || {}),
    queryFn: () => campaignCalls.getCampaigns(params),
    enabled: true,
    select: (data) => data.data, // Extract campaigns array from response
  });
};

// Get single campaign query
export const useCampaign = (id: string) => {
  return useQuery({
    queryKey: campaignKeys.detail(id),
    queryFn: () => campaignCalls.getCampaignById(id),
    enabled: !!id,
    select: (data) => data.data, // Extract campaign from response
  });
};

// Create campaign mutation
export const useCreateCampaign = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: campaignCalls.createCampaign,
    onSuccess: (response) => {
      // Invalidate campaigns list to refetch
      invalidateQueries(queryClient, campaignKeys.lists());
      
      // Show success message
      const action = response.data.status === 'running' ? 'created and launched' : 'created';
      toast.success(`Campaign ${action} successfully!`);
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to create campaign');
    },
  });
};

// Update campaign mutation with optimistic updates
export const useUpdateCampaign = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<UpdateCampaignRequest> }) => 
      campaignCalls.updateCampaign(id, data),
    onMutate: async ({ id, data }) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: campaignKeys.detail(id) });

      // Snapshot the previous value
      const previousCampaign = queryClient.getQueryData(campaignKeys.detail(id));

      // Optimistically update to the new value
      optimisticUpdate(queryClient, campaignKeys.detail(id), (old: any) => ({
        ...old,
        data: { ...old?.data, ...data }
      }));

      // Return a context object with the snapshotted value
      return { previousCampaign };
    },
    onError: (err, { id }, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      if (context?.previousCampaign) {
        queryClient.setQueryData(campaignKeys.detail(id), context.previousCampaign);
      }
      toast.error(err?.message || 'Failed to update campaign');
    },
    onSuccess: (response) => {
      // Update the specific campaign in cache with server response
      queryClient.setQueryData(
        campaignKeys.detail(response.data.id),
        response
      );
      
      // Invalidate campaigns list
      invalidateQueries(queryClient, campaignKeys.lists());
      
      toast.success('Campaign updated successfully!');
    },
  });
};

// Delete campaign mutation with optimistic updates
export const useDeleteCampaign = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: campaignCalls.deleteCampaign,
    onMutate: async (id) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: campaignKeys.lists() });

      // Snapshot the previous value
      const previousCampaigns = queryClient.getQueryData(campaignKeys.lists());

      // Optimistically remove the campaign from the list
      optimisticUpdate(queryClient, campaignKeys.lists(), (old: Campaign[] | undefined) => 
        old?.filter((campaign: Campaign) => campaign.id !== id) || []
      );

      // Return a context object with the snapshotted value
      return { previousCampaigns };
    },
    onError: (err, id, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      if (context?.previousCampaigns) {
        queryClient.setQueryData(campaignKeys.lists(), context.previousCampaigns);
      }
      toast.error(err?.message || 'Failed to delete campaign');
    },
    onSuccess: (_, id) => {
      // Remove from cache
      removeQueries(queryClient, campaignKeys.detail(id));
      
      // Invalidate campaigns list
      invalidateQueries(queryClient, campaignKeys.lists());
      
      toast.success('Campaign deleted successfully!');
    },
  });
};

// Update campaign status mutation with optimistic updates
export const useUpdateCampaignStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: CampaignStatus }) => 
      campaignCalls.updateCampaignStatus(id, status),
    onMutate: async ({ id, status }) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: campaignKeys.detail(id) });
      await queryClient.cancelQueries({ queryKey: campaignKeys.lists() });

      // Snapshot the previous values
      const previousCampaign = queryClient.getQueryData(campaignKeys.detail(id));
      const previousCampaigns = queryClient.getQueryData(campaignKeys.lists());

      // Optimistically update the campaign detail
      optimisticUpdate(queryClient, campaignKeys.detail(id), (old: any) => ({
        ...old,
        data: { ...old?.data, status }
      }));

      // Optimistically update the campaigns list
      optimisticUpdate(queryClient, campaignKeys.lists(), (old: Campaign[] | undefined) =>
        old?.map((campaign: Campaign) =>
          campaign.id === id ? { ...campaign, status } : campaign
        ) || []
      );

      // Return a context object with the snapshotted values
      return { previousCampaign, previousCampaigns };
    },
    onError: (err, { id }, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      if (context?.previousCampaign) {
        queryClient.setQueryData(campaignKeys.detail(id), context.previousCampaign);
      }
      if (context?.previousCampaigns) {
        queryClient.setQueryData(campaignKeys.lists(), context.previousCampaigns);
      }
      toast.error(err?.message || 'Failed to update campaign status');
    },
    onSuccess: (response) => {
      // Update the specific campaign in cache with server response
      queryClient.setQueryData(
        campaignKeys.detail(response.data.id),
        response
      );
      
      // Update campaigns list cache with server response
      queryClient.setQueryData(
        campaignKeys.lists(),
        (oldData: Campaign[] | undefined) => {
          if (!oldData) return oldData;
          
          return oldData.map((campaign: Campaign) =>
            campaign.id === response.data.id ? response.data : campaign
          );
        }
      );
      
      const actionText = response.data.status === 'running' ? 'started' : 
                        response.data.status === 'paused' ? 'paused' : 'stopped';
      toast.success(`Campaign ${actionText} successfully!`);
    },
  });
};

// Get campaign metrics query
export const useCampaignMetrics = (id: string) => {
  return useQuery({
    queryKey: campaignKeys.metrics(id),
    queryFn: () => campaignCalls.getCampaignMetrics(id),
    enabled: !!id,
    select: (data) => data.data, // Extract metrics data from response
    staleTime: 30 * 1000, // 30 seconds
  });
};

// Duplicate campaign mutation
export const useDuplicateCampaign = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, name }: { id: string; name?: string }) => 
      campaignCalls.duplicateCampaign(id, name),
    onSuccess: () => {
      // Invalidate campaigns list to refetch
      invalidateQueries(queryClient, campaignKeys.lists());
      
      toast.success('Campaign duplicated successfully!');
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to duplicate campaign');
    },
  });
}; 