import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  campaignSettingsCalls,
  type CampaignGeneralSettings,
  type CampaignChannelsSettings,
  type CampaignTimingSettings,
  type CampaignAdvancedSettings,
  type CampaignEditStatusResponse,
  type CampaignEditStatusErrorResponse,
} from './calls';

// Query keys
export const campaignSettingsKeys = {
  all: ['campaign-settings'] as const,
  byCampaign: (campaignId: string) => [...campaignSettingsKeys.all, campaignId] as const,
  general: (campaignId: string) => [...campaignSettingsKeys.byCampaign(campaignId), 'general'] as const,
  channels: (campaignId: string) => [...campaignSettingsKeys.byCampaign(campaignId), 'channels'] as const,
  timing: (campaignId: string) => [...campaignSettingsKeys.byCampaign(campaignId), 'timing'] as const,
  advanced: (campaignId: string) => [...campaignSettingsKeys.byCampaign(campaignId), 'advanced'] as const,
  editStatus: (campaignId: string) => [...campaignSettingsKeys.byCampaign(campaignId), 'edit-status'] as const,
};

// Update General Settings Hook
export const useUpdateCampaignGeneral = (campaignId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (settings: CampaignGeneralSettings) =>
      campaignSettingsCalls.updateGeneral(campaignId, settings),
    onSuccess: (data) => {
      // Invalidate related queries
      queryClient.invalidateQueries({
        queryKey: campaignSettingsKeys.general(campaignId),
      });
      queryClient.invalidateQueries({
        queryKey: campaignSettingsKeys.byCampaign(campaignId),
      });
      
      // Show success message
      toast.success(data.message || 'General settings updated successfully');
    },
    onError: (error: any) => {
      const errorMessage = error?.message || 'Failed to update general settings';
      toast.error(errorMessage);
      console.error('Update general settings error:', error);
    },
  });
};

// Update Campaign Channels Hook
export const useUpdateCampaignChannels = (campaignId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (settings: CampaignChannelsSettings) =>
      campaignSettingsCalls.updateChannels(campaignId, settings),
    onSuccess: (data) => {
      // Invalidate related queries
      queryClient.invalidateQueries({
        queryKey: campaignSettingsKeys.channels(campaignId),
      });
      queryClient.invalidateQueries({
        queryKey: campaignSettingsKeys.byCampaign(campaignId),
      });
      
      // Show success message
      toast.success(data.message || 'Campaign channels updated successfully');
    },
    onError: (error: any) => {
      const errorMessage = error?.message || 'Failed to update campaign channels';
      toast.error(errorMessage);
      console.error('Update campaign channels error:', error);
    },
  });
};

// Update Campaign Timing Hook
export const useUpdateCampaignTiming = (campaignId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (settings: CampaignTimingSettings) =>
      campaignSettingsCalls.updateTiming(campaignId, settings),
    onSuccess: (data) => {
      // Invalidate related queries
      queryClient.invalidateQueries({
        queryKey: campaignSettingsKeys.timing(campaignId),
      });
      queryClient.invalidateQueries({
        queryKey: campaignSettingsKeys.byCampaign(campaignId),
      });
      
      // Show success message
      toast.success(data.message || 'Campaign timing updated successfully');
    },
    onError: (error: any) => {
      const errorMessage = error?.message || 'Failed to update campaign timing';
      toast.error(errorMessage);
      console.error('Update campaign timing error:', error);
    },
  });
};

// Update Advanced Settings Hook
export const useUpdateCampaignAdvanced = (campaignId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (settings: CampaignAdvancedSettings) =>
      campaignSettingsCalls.updateAdvanced(campaignId, settings),
    onSuccess: (data) => {
      // Invalidate related queries
      queryClient.invalidateQueries({
        queryKey: campaignSettingsKeys.advanced(campaignId),
      });
      queryClient.invalidateQueries({
        queryKey: campaignSettingsKeys.byCampaign(campaignId),
      });
      
      // Show success message
      toast.success(data.message || 'Advanced settings updated successfully');
    },
    onError: (error: any) => {
      const errorMessage = error?.message || 'Failed to update advanced settings';
      toast.error(errorMessage);
      console.error('Update advanced settings error:', error);
    },
  });
};

// Batch Update Hook (for updating multiple settings at once)
export const useBatchUpdateCampaignSettings = (campaignId: string) => {
  const queryClient = useQueryClient();

  const updateGeneral = useUpdateCampaignGeneral(campaignId);
  const updateChannels = useUpdateCampaignChannels(campaignId);
  const updateTiming = useUpdateCampaignTiming(campaignId);
  const updateAdvanced = useUpdateCampaignAdvanced(campaignId);

  const batchUpdate = async (updates: {
    general?: CampaignGeneralSettings;
    channels?: CampaignChannelsSettings;
    timing?: CampaignTimingSettings;
    advanced?: CampaignAdvancedSettings;
  }) => {
    const promises: Promise<any>[] = [];

    if (updates.general) {
      promises.push(updateGeneral.mutateAsync(updates.general));
    }
    if (updates.channels) {
      promises.push(updateChannels.mutateAsync(updates.channels));
    }
    if (updates.timing) {
      promises.push(updateTiming.mutateAsync(updates.timing));
    }
    if (updates.advanced) {
      promises.push(updateAdvanced.mutateAsync(updates.advanced));
    }

    try {
      await Promise.all(promises);
      toast.success('All campaign settings updated successfully');
    } catch (error) {
      toast.error('Some settings failed to update');
      throw error;
    }
  };

  return {
    batchUpdate,
    isLoading: updateGeneral.isPending || updateChannels.isPending || updateTiming.isPending || updateAdvanced.isPending,
    isError: updateGeneral.isError || updateChannels.isError || updateTiming.isError || updateAdvanced.isError,
  };
};

// Check Campaign Edit Status Hook
export const useCampaignEditStatus = (campaignId: string) => {
  return useQuery({
    queryKey: campaignSettingsKeys.editStatus(campaignId),
    queryFn: () => campaignSettingsCalls.checkEditStatus(campaignId),
    enabled: !!campaignId,
    staleTime: 30000, // 30 seconds - edit status can change frequently
    retry: 1, // Only retry once on failure
    select: (data: CampaignEditStatusResponse | CampaignEditStatusErrorResponse) => ({
      canEdit: data.success,
      message: data.success ? data.message : (data as CampaignEditStatusErrorResponse).error,
    }),
  });
};
