import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { 
  campaignCalls, 
  type CreateCampaignRequest, 
  type UpdateCampaignRequest, 
  type UpdateCampaignLeadListRequest,
  type UpdateCampaignLeadListResponse,
  type UpdateCampaignConfigRequest,
  type UpdateCampaignConfigResponse,
  type CampaignStatus,
  type Campaign,
  type CampaignsResponse,
  type CampaignDetailResponse,
  type CampaignResponse,
  type UpdateCampaignStatusResponse,
  type CampaignMetricsResponse,
  type CreateSequenceRequest,
  type SequenceResponse,
  type CreateUserScriptsRequest,
  type UserScriptsResponse,
  type StartCampaignResponse,
  type PauseCampaignResponse,
  type CampaignStatusResponse,
  type RunningCampaignsResponse,
  type TriggerCampaignResponse,
  type ExecutionHistoryResponse,
  type AIGenerateRequest,
  type AIGenerateResponse,
  type CampaignSequencesResponse,
  type CampaignSequence,
  type PersonalizationJobProgress,
  type PersonalizationProgressResponse,
  type CampaignProgressData,
  type CampaignProgressResponse,
  type ProgressStatusType,
  ProgressStatus,
  CampaignChannel,
  type CampaignDailyLimitResponse,
  type CampaignChannelsProgressResponse,
  type LeadCategorizationJobStatus,
  type CampaignAnalyticsData,
  type CampaignAnalyticsResponse,
  type CampaignAnalyticsNodeProgressData,
  type CampaignAnalyticsNodeProgressResponse,
  type CampaignProgressQueryParams,
  type DeleteConnectedAccountsRequest,
  type DeleteConnectedAccountsResponse,
  type LeadListHeadersResponse
} from './calls';
import { createQueryKeys, optimisticUpdate, invalidateQueries, removeQueries } from '@/lib/query-client';
import { CampaignChannelsResponse } from '../campaign-settings/calls';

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
    select: (data: CampaignsResponse) => data.data, // Extract campaigns array from response
  });
};

// Get single campaign query
export const useCampaign = (id: string) => {
  return useQuery({
    queryKey: campaignKeys.detail(id),
    queryFn: () => campaignCalls.getCampaignById(id),
    enabled: !!id,
    select: (data: CampaignDetailResponse) => data.data, // Extract campaign from response
  });
};

// Get running campaigns query
export const useRunningCampaigns = () => {
  return useQuery({
    queryKey: [...campaignKeys.all, 'running'],
    queryFn: () => campaignCalls.getRunningCampaigns(),
    enabled: true,
    select: (data: RunningCampaignsResponse) => data.campaigns,
  });
};

// Get campaign status query
export const useCampaignStatus = (id: string) => {
  return useQuery({
    queryKey: [...campaignKeys.detail(id), 'status'],
    queryFn: () => campaignCalls.getCampaignStatus(id),
    enabled: !!id,
    select: (data: CampaignStatusResponse) => data.campaign,
  });
};

export const useCampaignChannels = (id: string) => {
  return useQuery({
    queryKey: [...campaignKeys.detail(id), 'channels'],
    queryFn: () => campaignCalls.getCampaignChannels(id),
    enabled: !!id,
    select: (data: CampaignChannelsResponse) => data.data,
  });
};

// Get execution history query
export const useExecutionHistory = (id: string, params?: {
  page?: number;
  limit?: number;
}) => {
  return useQuery({
    queryKey: [...campaignKeys.detail(id), 'executions', params],
    queryFn: () => campaignCalls.getExecutionHistory(id, params),
    enabled: !!id,
    select: (data: ExecutionHistoryResponse) => data,
  });
};

// Get campaign sequences query
export const useCampaignSequences = () => {
  return useQuery({
    queryKey: [...campaignKeys.all, 'sequences'],
    queryFn: () => campaignCalls.getCampaignSequences(),
    enabled: true,
    select: (data: CampaignSequencesResponse) => data.data,
  });
};

// Create campaign mutation
export const useCreateCampaign = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: campaignCalls.createCampaign,
    onSuccess: (response: CampaignResponse) => {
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

export const useCreateCampaignSequence = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateSequenceRequest) => campaignCalls.createCampaignSequence(data),
    onSuccess: (response: SequenceResponse) => {
      // Invalidate campaigns list to refetch
      invalidateQueries(queryClient, campaignKeys.lists());
      
      toast.success('Sequence created successfully!');
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to create sequence');
    },
  });
};

export const useCreateSequence = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateSequenceRequest) => campaignCalls.createSequence(data),
    onSuccess: (response: SequenceResponse) => {
      // Invalidate campaigns list to refetch
      invalidateQueries(queryClient, campaignKeys.lists());
      
      toast.success('Sequence created successfully!');
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to create sequence');
    },
  });
}; 

export const useSendCampaigns = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (campaignId: string) => campaignCalls.sendCampaigns(campaignId),
    onSuccess: (response: CampaignResponse, campaignId: string) => {
      // Invalidate campaigns list to refetch
      invalidateQueries(queryClient, campaignKeys.lists());
      
      // Update the specific campaign in cache
      queryClient.setQueryData(
        campaignKeys.detail(campaignId),
        { data: response.data }
      );
      
      toast.success('Campaign sent successfully!');
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to send campaign');
    },
  });
};

export const useCreateUserScripts = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateUserScriptsRequest) => campaignCalls.createUserScripts(data),
    onSuccess: (response: UserScriptsResponse) => {
      toast.success('Message saved successfully!');
      return response.data.messageId; // Return messageId for use in the component
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to save message');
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
      optimisticUpdate(queryClient, campaignKeys.detail(id), (old: CampaignDetailResponse | undefined) => {
        if (!old) return { data: {} as Campaign };
        return {
          ...old,
          data: { ...old.data, ...data } as Campaign
        };
      });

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
    onSuccess: (response: CampaignResponse) => {
      // Update the specific campaign in cache with server response
      queryClient.setQueryData(
        campaignKeys.detail(response.data.id),
        { data: response.data }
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
      optimisticUpdate(queryClient, campaignKeys.detail(id), (old: CampaignDetailResponse | undefined) => {
        if (!old) return { data: {} as Campaign };
        return {
          ...old,
          data: { ...old.data, status } as Campaign
        };
      });

      // Optimistically update the campaign in the list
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
    onSuccess: (response: UpdateCampaignStatusResponse) => {
      // Update the specific campaign in cache with server response
      queryClient.setQueryData(
        campaignKeys.detail(response.data.id),
        { data: response.data }
      );
      
      // Invalidate campaigns list
      invalidateQueries(queryClient, campaignKeys.lists());
      
      const statusText = response.data.status === 'running' ? 'started' : 
                        response.data.status === 'paused' ? 'paused' : 'stopped';
      toast.success(`Campaign ${statusText} successfully!`);
    },
  });
};

// New campaign management mutations
export const useStartCampaign = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (campaignId: string) => campaignCalls.startCampaign(campaignId),
    onSuccess: (response: StartCampaignResponse) => {
      // Invalidate campaigns list and running campaigns
      invalidateQueries(queryClient, campaignKeys.lists());
      queryClient.invalidateQueries({ queryKey: [...campaignKeys.all, 'running'] });
      
      // Update the specific campaign in cache
      queryClient.setQueryData(
        campaignKeys.detail(response.campaign.id),
        { data: { ...response.campaign, status: 'running' } }
      );
      
      toast.success(response.message || 'Campaign started successfully!');
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to start campaign');
    },
  });
};

export const usePauseCampaign = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (campaignId: string) => campaignCalls.pauseCampaign(campaignId),
    onSuccess: (response: PauseCampaignResponse) => {
      // Invalidate campaigns list and running campaigns
      invalidateQueries(queryClient, campaignKeys.lists());
      queryClient.invalidateQueries({ queryKey: [...campaignKeys.all, 'running'] });
      
      toast.success(response.message || 'Campaign paused successfully!');
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to pause campaign');
    },
  });
};

export const useTriggerCampaignExecution = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (campaignId: string) => campaignCalls.triggerCampaignExecution(campaignId),
    onSuccess: (response: TriggerCampaignResponse) => {
      // Invalidate campaign status and execution history
      queryClient.invalidateQueries({ queryKey: [...campaignKeys.all, 'status'] });
      queryClient.invalidateQueries({ queryKey: [...campaignKeys.all, 'executions'] });
      
      toast.success(response.message || 'Campaign execution triggered successfully!');
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to trigger campaign execution');
    },
  });
};

// Update campaign lead list mutation
export const useUpdateCampaignLeadList = () => {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateCampaignLeadListRequest }) =>
      campaignCalls.updateCampaignLeadList(id, data),
    onSuccess: (response: UpdateCampaignLeadListResponse) => {
      // Handle both clustering enabled and disabled scenarios
      if (response.data.categorizationJob) {
        // Clustering is enabled - job is queued
        toast.success('Lead list updated successfully. Categorization job has been queued and will process in the background.');
      } else {
        // Clustering is disabled - immediate processing
        toast.success('Lead list updated successfully.');
      }
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to update campaign lead list');
    },
  });
};

// New hook for checking lead categorization job status
export const useLeadCategorizationJobStatus = (jobId: string | null, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['lead-categorization-job-status', jobId],
    queryFn: () => campaignCalls.getLeadCategorizationJobStatus(jobId!),
    enabled: enabled && !!jobId,
    refetchInterval: (query) => {
      // Stop polling when job is completed or failed
      const data = query.state.data as LeadCategorizationJobStatus | undefined;
      if (data?.data?.status === 'completed' || data?.data?.status === 'failed') {
        return false;
      }
      return 3000; // Poll every 3 seconds
    },
    refetchIntervalInBackground: true,
    retry: false, // Don't retry failed requests
  });
};

// Get campaign metrics query
export const useCampaignMetrics = (id: string) => {
  return useQuery({
    queryKey: [...campaignKeys.detail(id), 'metrics'],
    queryFn: () => campaignCalls.getCampaignMetrics(id),
    enabled: !!id,
    select: (data: CampaignMetricsResponse) => data.data,
  });
};

// Sync campaign channels mutation
export const useSyncCampaignChannels = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { 
      id: string; 
      data: {
        emails: string[];
        sms: string[];
        linkedinAccounts: string[];
      };
    }) => campaignCalls.syncCampaignChannels(id, data),
    onSuccess: (response) => {
      // Invalidate campaigns list
      invalidateQueries(queryClient, campaignKeys.lists());
      
      toast.success('Campaign channels synced successfully!');
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to sync campaign channels');
    },
  });
};

export const useSyncCampaignConfig = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { 
      id: string; 
      data: {
        dailyLimit?: number;
        startDate?: string;
        timeZone?: string;
        sendingWindow?: string;
        language?: string;
        aiResponses?: boolean;
        trackEngagement?: boolean;
        timing?: {
          startTime: string;
          endTime: string;
          activeDays: string[];
          isActive: boolean;
        };
      };
    }) => campaignCalls.syncCampaignConfig(id, data),
    onSuccess: (response) => {
      // Invalidate campaigns list
      invalidateQueries(queryClient, campaignKeys.lists());
      
      toast.success('Campaign configuration synced successfully!');
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to sync campaign configuration');
    },
  });
};

export const useGenerateAI = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      message: string;
      channel: 'email' | 'linkedin' | 'message';
      tone?: string;
      leadData?: Record<string, any>;
      scriptType?: 'custom' | 'ai_generated';
      campaignId?: string;
      saveScript?: boolean;
    }) => campaignCalls.generateAI(data),
    onSuccess: (response) => {
      toast.success('AI message generated successfully!');
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to generate AI message');
    },
  });
};

// Update campaign config mutation
export const useUpdateCampaignConfig = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateCampaignConfigRequest }) => 
      campaignCalls.updateCampaignConfig(id, data),
    onSuccess: (response: UpdateCampaignConfigResponse) => {
      // Update the specific campaign in cache
      queryClient.setQueryData(
        campaignKeys.detail(response.data.campaignId),
        (old: CampaignDetailResponse | undefined) => {
          if (!old) return { data: {} as Campaign };
          return {
            ...old,
            data: {
              ...old.data,
              config: {
                ...old.data.config,
                ...response.data.config
              }
            }
          };
        }
      );
      
      // Invalidate campaigns list
      invalidateQueries(queryClient, campaignKeys.lists());
      
      toast.success(response.message || 'Campaign configuration updated successfully!');
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to update campaign configuration');
    },
  });
};

// Get personalization job progress query
export const usePersonalizationProgress = (jobId: string | null, enabled: boolean = true) => {
  const [shouldPoll, setShouldPoll] = useState(true)
  
  const query = useQuery({
    queryKey: [...campaignKeys.all, 'personalization', jobId],
    queryFn: () => campaignCalls.getPersonalizationProgress(jobId!),
    enabled: !!jobId && enabled && shouldPoll,
    refetchInterval: shouldPoll ? 3000 : false, // Poll every 3 seconds (reduced from 2 seconds to be more reasonable)
    select: (data: PersonalizationProgressResponse) => data.data,
    refetchIntervalInBackground: true, // Enable background polling
    refetchOnWindowFocus: true, // Enable refetch on focus
  });

  // Stop polling when job is completed or failed
  useEffect(() => {
    if (query.data?.status === 'completed' || query.data?.status === 'failed') {
      setShouldPoll(false) // Stop polling
    }
  }, [query.data?.status]);

  return query;
};

// Get campaign progress query with intelligent polling
export const useCampaignProgress = (campaignId: string | null, enabled: boolean = true) => {
  const [shouldPoll, setShouldPoll] = useState(true);
  
  // Determine polling interval based on status
  const getPollingInterval = (status: ProgressStatusType) => {
    const interval = (() => {
      switch (status) {
        case 'in_progress':
          return 8000; // 8 seconds for active campaigns (more responsive)
        case 'paused':
          return 15000; // 15 seconds for paused campaigns
        case 'completed':
        case 'failed':
          return 120000; // 2 minutes for inactive campaigns (reduced from 5 min)
        default:
          return 30000; // 30 seconds for other states (reduced from 1 min)
      }
    })();
    
    console.log(`useCampaignProgress - Status: ${status}, Polling interval: ${interval}ms`);
    return interval;
  };

  const query = useQuery({
    queryKey: [...campaignKeys.detail(campaignId || ''), 'progress'],
    queryFn: () => {
      console.log(`useCampaignProgress - Making API call for campaign: ${campaignId}`);
      return campaignCalls.getCampaignProgress(campaignId!);
    },
    enabled: !!campaignId && enabled && shouldPoll,
    refetchInterval: (query) => {
      const raw = query.state.data as CampaignProgressResponse | undefined;
      const status = raw?.data?.status;
      const interval = (() => {
        if (!status) return 15000; // Default 15 seconds when no prior data (more responsive)
        return getPollingInterval(status);
      })();
      
      console.log(`useCampaignProgress - Refetch interval calculated: ${interval}ms for status: ${status || 'unknown'}`);
      return interval;
    },
    select: (data: CampaignProgressResponse) => data.data,
    refetchIntervalInBackground: true, // Enable background polling for real-time updates
    refetchOnWindowFocus: true, // Enable refetch on focus for better UX
  });

  // Stop polling when campaign is completed or failed
  useEffect(() => {
    if (query.data?.status === 'completed' || query.data?.status === 'failed') {
      console.log('useCampaignProgress - Stopping polling, campaign completed or failed');
      setShouldPoll(false);
    }
  }, [query.data?.status]);

  return query;
};

// Get campaign configuration by ID
export const useCampaignConfig = (campaignId: string) => {
  return useQuery({
    queryKey: [...campaignKeys.detail(campaignId), 'config'],
    queryFn: () => campaignCalls.getCampaignById(campaignId),
    enabled: !!campaignId,
    staleTime: 300000, // 5 minutes
  });
};

export const useUserConnectedAccounts = () => {
  return useQuery({
    queryKey: [...campaignKeys.all, 'connected-accounts'],
    queryFn: () => campaignCalls.getUserConnectedAccounts(),
    enabled: true,
    staleTime: 300000, // 5 minutes
  });
};

// Get user available accounts for campaigns
export const useUserAvailableAccounts = () => {
  return useQuery({
    queryKey: [...campaignKeys.all, 'available-accounts'],
    queryFn: () => campaignCalls.getUserAvailableAccounts(),
    enabled: true,
    staleTime: 300000, // 5 minutes - accounts don't change frequently
    select: (data) => data.data,
  });
};

// Get campaign daily limit
export const useCampaignDailyLimit = (campaignId: string) => {
  return useQuery({
    queryKey: [...campaignKeys.detail(campaignId), 'daily-limit'],
    queryFn: () => campaignCalls.getCampaignDailyLimit(campaignId),
    enabled: !!campaignId,
    staleTime: 300000, // 5 minutes - daily limits don't change frequently
    select: (data: CampaignDailyLimitResponse) => data.data,
  });
};

// Get campaign channels progress with intelligent polling
export const useCampaignChannelsProgress = (campaignId: string | null, enabled: boolean = true) => {
  const [shouldPoll, setShouldPoll] = useState(true);
  
  // Get campaign status to determine if we should poll
  const { data: campaignData } = useQuery({
    queryKey: [...campaignKeys.detail(campaignId || ''), 'status'],
    queryFn: () => campaignCalls.getCampaignById(campaignId!),
    enabled: !!campaignId && enabled,
    staleTime: 30000, // 30 seconds
  });
  
  // Determine polling interval based on campaign status and API response
  const getPollingInterval = (campaignStatus: string | undefined, isActive: boolean, canPoll: boolean) => {
    // Don't poll if campaign is not running
    if (campaignStatus !== 'running') {
      return false;
    }
    
    // Don't poll if API says we can't poll
    if (!canPoll) {
      return false;
    }
    
    // Only poll if campaign is active and running
    if (isActive && campaignStatus === 'running') {
      return 8000; // 8 seconds for active running campaigns
    }
    
    return false; // Don't poll for non-running campaigns
  };

  const query = useQuery({
    queryKey: [...campaignKeys.detail(campaignId || ''), 'channels-progress'],
    queryFn: () => {
      console.log(`useCampaignChannelsProgress - Making API call for campaign: ${campaignId}`);
      return campaignCalls.getCampaignChannelsProgress(campaignId!);
    },
    enabled: !!campaignId && enabled && shouldPoll,
    refetchInterval: (query) => {
      const raw = query.state.data as CampaignChannelsProgressResponse | undefined;
      const campaignStatus = campaignData?.data?.status;
      const isActive = raw?.data?.isActive ?? false;
      const canPoll = raw?.data?.canPoll ?? true;
      const interval = getPollingInterval(campaignStatus, isActive, canPoll);
      
      console.log(`useCampaignChannelsProgress - Refetch interval: ${interval}ms for status: ${campaignStatus}, active: ${isActive}, canPoll: ${canPoll}`);
      return interval;
    },
    select: (data: CampaignChannelsProgressResponse) => data.data,
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: true,
  });

  // Stop polling when campaign is not running or cannot poll
  useEffect(() => {
    const campaignStatus = campaignData?.data?.status;
    const isActive = query.data?.isActive;
    const canPoll = query.data?.canPoll;
    
    if (campaignStatus !== 'running' || isActive === false || canPoll === false) {
      console.log('useCampaignChannelsProgress - Stopping polling, campaign not running or inactive');
      setShouldPoll(false);
    } else if (campaignStatus === 'running' && isActive && canPoll) {
      // Re-enable polling if campaign becomes running again
      setShouldPoll(true);
    }
  }, [campaignData?.data?.status, query.data?.isActive, query.data?.canPoll]);

  return query;
};

// Get campaign analytics query
export const useCampaignAnalytics = (campaignId: string | null, enabled: boolean = true) => {
  return useQuery({
    queryKey: [...campaignKeys.detail(campaignId || ''), 'analytics'],
    queryFn: () => campaignCalls.getCampaignAnalytics(campaignId!),
    enabled: !!campaignId && enabled,
    staleTime: 30000, // 30 seconds - analytics can change frequently
    select: (data: CampaignAnalyticsResponse) => data.data,
  });
};

// Get campaign analytics progress query with intelligent polling
export const useCampaignAnalyticsProgress = (
  campaignId: string | null, 
  params?: CampaignProgressQueryParams,
  enabled: boolean = true
) => {
  const [shouldPoll, setShouldPoll] = useState(true);
  
  // Determine polling interval based on progress
  const getPollingInterval = (overallProgress?: number) => {
    if (!overallProgress) return 10000; // 10 seconds when no progress data
    
    if (overallProgress >= 100) {
      return false; // Stop polling when complete
    }
    
    if (overallProgress > 80) {
      return 15000; // 15 seconds when nearly complete
    }
    
    if (overallProgress > 50) {
      return 10000; // 10 seconds for active progress
    }
    
    return 8000; // 8 seconds for early progress
  };

  const query = useQuery({
    queryKey: [...campaignKeys.detail(campaignId || ''), 'analytics-progress'],
    queryFn: () => campaignCalls.getCampaignAnalyticsProgress(campaignId!),
    enabled: !!campaignId && enabled && shouldPoll,
    refetchInterval: (query) => {
      const data = query.state.data as CampaignAnalyticsNodeProgressResponse | undefined;
      const overallProgress = data?.data?.overallProgress;
      const interval = getPollingInterval(overallProgress);
      
      console.log(`useCampaignAnalyticsProgress - Refetch interval: ${interval}ms for progress: ${overallProgress || 'unknown'}`);
      return interval;
    },
    select: (data: CampaignAnalyticsNodeProgressResponse) => data.data,
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: true,
  });

  // Stop polling when progress is complete
  useEffect(() => {
    const overallProgress = query.data?.overallProgress;
    if (overallProgress !== undefined && overallProgress >= 100) {
      console.log('useCampaignAnalyticsProgress - Stopping polling, progress complete');
      setShouldPoll(false);
    }
  }, [query.data?.overallProgress]);

  return query;
};

// NEW: Update sequence mutation hook
export const useUpdateSequence = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ campaignId, data }: { campaignId: string; data: { name: string; payload: { steps: any[]; config: { startTrigger: string; maxExecutionTime?: number | undefined; timezone?: string | undefined; allowWeekends?: boolean | undefined; allowedHours?: { start: string; end: string; } | undefined; }; } } }) => 
    campaignCalls.updateSequence(campaignId, data),
    onSuccess: (data, variables) => {
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: campaignKeys.detail(variables.campaignId) });
      queryClient.invalidateQueries({ queryKey: [...campaignKeys.all, 'sequences'] });
      
      toast.success('Sequence updated successfully!');
    },
    onError: (error) => {
      console.error('Error updating sequence:', error);
      toast.error('Failed to update sequence. Please try again.');
    },
  });
};

// NEW: Get campaign sequence query hook
export const useGetCampaignSequence = (campaignId: string | null) => {
  return useQuery({
    queryKey: [...campaignKeys.detail(campaignId || ''), 'sequence'],
    queryFn: () => campaignCalls.getCampaignSequence(campaignId!),
    enabled: !!campaignId,
    staleTime: 30000, // 30 seconds
    select: (data) => data.sequence,
  });
};

// NEW: Update user script mutation hook
export const useUpdateUserScript = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ scriptId, data }: { scriptId: string; data: { message: string; messageType: 'custom' | 'ai'; channel: 'email' | 'sms' | 'linkedin' } }) => 
      campaignCalls.updateUserScript(scriptId, data),
    onSuccess: (data, variables) => {
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: [...campaignKeys.all, 'scripts'] });
      
      toast.success('Script updated successfully!');
    },
    onError: (error) => {
      console.error('Error updating script:', error);
      toast.error('Failed to update script. Please try again.');
    },
  });
};

// Delete connected accounts mutation hook
export const useDeleteConnectedAccounts = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: DeleteConnectedAccountsRequest) => 
      campaignCalls.deleteConnectedAccounts(data),
    onSuccess: (response: any) => {
      console.log('Delete connected accounts response:', response);
      
      // Handle success case
      if (response.data?.success) {
        // Invalidate connected accounts queries to refetch updated data
        queryClient.invalidateQueries({ queryKey: [...campaignKeys.all, 'connected-accounts'] });
        queryClient.invalidateQueries({ queryKey: [...campaignKeys.all, 'available-accounts'] });
        
        // Show success message with details - add null checks
        const deletedAccounts = response.data.deletedAccounts || { email: [], sms: [], linkedin: [] };
        const deletedCount = (deletedAccounts.email?.length || 0) + 
                            (deletedAccounts.sms?.length || 0) + 
                            (deletedAccounts.linkedin?.length || 0);
        
        deletedCount > 0 ? toast.success(`${deletedCount} account(s) deleted successfully!`) : toast.success('Account deletion completed');
        
        // Show errors if any accounts couldn't be deleted
        const errors = response.data.errors || [];
        if (errors.length > 0) {
          errors.forEach((error: string) => {
            toast.error(error);
          });
        }
      }
    },
    onError: (error: any) => {
      // The API client already extracts the error message from the response
      // and shows it via toast, so we just need to log it here
      console.error('Delete connected accounts error:', error);
    },
  });
};

// Get lead list headers query
export const useLeadListHeaders = (campaignId: string | null) => {
  return useQuery({
    queryKey: [...campaignKeys.detail(campaignId || ''), 'lead-list-headers'],
    queryFn: () => campaignCalls.getLeadListHeaders(campaignId!),
    enabled: !!campaignId,
    staleTime: 300000, // 5 minutes - headers don't change frequently
    select: (data: LeadListHeadersResponse) => data.headers,
  });
};