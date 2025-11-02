import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { 
  promptCalls, 
  briefCalls,
  type CreatePromptRequest, 
  type UpdatePromptRequest,
  type GetPromptsParams,
  type UserPrompt,
  type PromptData,
  type SyncOfferPromptsRequest,
  type GetBriefsParams,
  type BriefPacksResponse,
  type BriefPackResponse,
  type StartChatBody,
  type ContinueChatBody,
  type CampaignOfferExistsResponse,
  UserPromptsResponse
} from './calls';
import { createQueryKeys, optimisticUpdate, invalidateQueries, removeQueries } from '@/lib/query-client';

// Query keys with better type safety
export const promptKeys = createQueryKeys('prompts');
export const briefKeys = createQueryKeys('briefs');

// Get prompts query
export const usePrompts = (params?: GetPromptsParams) => {
  return useQuery({
    queryKey: promptKeys.list(params || {}),
    queryFn: () => promptCalls.getPrompts(params),
    enabled: true,
    select: (data) => data.data, // Extract prompts data from response
  });
};

// Get single prompt query
export const usePrompt = (id: string) => {
  return useQuery({
    queryKey: promptKeys.detail(id),
    queryFn: () => promptCalls.getPromptById(id),
    enabled: !!id,
    select: (data) => data.data, // Extract prompt from response
  });
};

// Create prompt mutation
export const useCreatePrompt = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: promptCalls.createPrompt,
    onSuccess: (response) => {
      // Invalidate prompts list to refetch
      invalidateQueries(queryClient, promptKeys.lists());
      
      // Add the new prompt to cache
      queryClient.setQueryData(
        promptKeys.detail(response.data.id),
        { data: response.data }
      );
      
      toast.success('Prompt created successfully!');
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to create prompt');
    },
  });
};

// Update prompt mutation with optimistic updates
export const useUpdatePrompt = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdatePromptRequest }) => 
      promptCalls.updatePrompt(id, data),
    onMutate: async ({ id, data }) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: promptKeys.detail(id) });

      // Snapshot the previous value
      const previousPrompt = queryClient.getQueryData(promptKeys.detail(id));

      // Optimistically update to the new value
      optimisticUpdate(queryClient, promptKeys.detail(id), (old: { data: PromptData } | undefined) => {
        if (!old) return { data: {} as PromptData };
        return {
          ...old,
          data: { ...old.data, ...data } as PromptData
        };
      });

      // Return a context object with the snapshotted value
      return { previousPrompt };
    },
    onError: (err, { id }, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      if (context?.previousPrompt) {
        queryClient.setQueryData(promptKeys.detail(id), context.previousPrompt);
      }
      toast.error(err?.message || 'Failed to update prompt');
    },
    onSuccess: (response) => {
      // Update the specific prompt in cache with server response
      queryClient.setQueryData(
        promptKeys.detail(response.data.id),
        { data: response.data }
      );
      
      // Invalidate prompts list
      invalidateQueries(queryClient, promptKeys.lists());
      
      toast.success('Prompt updated successfully!');
    },
  });
};

// Delete prompt mutation with optimistic updates
export const useDeletePrompt = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: promptCalls.deletePrompt,
    onMutate: async (id) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: promptKeys.lists() });

      // Snapshot the previous value
      const previousPrompts = queryClient.getQueryData(promptKeys.lists());

      // Optimistically remove the prompt from the list
      optimisticUpdate(queryClient, promptKeys.lists(), (old: { prompts: UserPrompt[] } | undefined) => 
        old ? { ...old, prompts: old.prompts?.filter((prompt: UserPrompt) => prompt.id !== id) || [] } : { prompts: [] }
      );

      // Return a context object with the snapshotted value
      return { previousPrompts };
    },
    onError: (err, id, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      if (context?.previousPrompts) {
        queryClient.setQueryData(promptKeys.lists(), context.previousPrompts);
      }
      toast.error(err?.message || 'Failed to delete prompt');
    },
    onSuccess: (_, id) => {
      // Remove from cache
      removeQueries(queryClient, promptKeys.detail(id));
      
      // Invalidate prompts list
      invalidateQueries(queryClient, promptKeys.lists());
      
      toast.success('Prompt deleted successfully!');
    },
  });
};

export const useDeleteOfferPrompt = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: promptCalls.deleteOfferPrompt,
    onSuccess: () => {
      toast.success('Offer prompt deleted successfully!');
      invalidateQueries(queryClient, briefKeys.lists());
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to delete offer prompt');
    },
  });
};

// Sync offer prompts mutation
export const useSyncOfferPrompts = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: promptCalls.syncOfferPrompts,
    onSuccess: (response) => {
      // Invalidate prompts list to refetch
      invalidateQueries(queryClient, promptKeys.lists());
      // Invalidate briefs/offers list to refetch - new offer was created
      invalidateQueries(queryClient, briefKeys.lists());
      
      toast.success('Offer prompts synced successfully!');
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to sync offer prompts');
    },
  });
};

export const useSyncCampaignWithOffer = () => {
  return useMutation({
    mutationFn: ({ id, data }: { id: string, data: { campaignId: string, variables?: Record<string, string> } }) => 
      promptCalls.syncCampaignWithOffer(id, data),
  });
};

export const useGetPromptsForOffer = (id: string, options?: any) => {
  return useQuery({
    queryKey: ["prompts", id],
    queryFn: () => promptCalls.getPromptsForOffer(id),
    enabled: !!id,
    select: (data: UserPromptsResponse) => data.data,
    ...options,
  });
};

// Check if campaign has associated offer
export const useCampaignOfferExists = (campaignId: string, options?: any) => {
  return useQuery<CampaignOfferExistsResponse>({
    queryKey: ["campaign-offer-exists", campaignId],
    queryFn: () => promptCalls.checkCampaignOfferExists(campaignId),
    enabled: !!campaignId,
    ...options,
  });
};

// Start or Continue Chat for ICP Prompts
export const usePromptChat = () => {
  return useMutation({
    mutationFn: ({ recordId, body }: { recordId: string; body: StartChatBody | ContinueChatBody }) =>
      promptCalls.startOrContinueChat(recordId, body),
  });
};

// Get briefs query
export const useBriefs = (params?: GetBriefsParams) => {
  return useQuery({
    queryKey: briefKeys.list(params || {}),
    queryFn: () => briefCalls.getBriefs(params),
    enabled: true,
    select: (data) => data.data, // Extract briefs data from response
  });
};

// Get single brief query
export const useBrief = (id: string) => {
  return useQuery({
    queryKey: briefKeys.detail(id),
    queryFn: () => briefCalls.getBriefById(id),
    enabled: !!id,
    select: (data) => data.data, // Extract brief from response
  });
};
