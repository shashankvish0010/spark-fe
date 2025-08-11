import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { whiteLabelCalls, WhiteLabelSettings, UpdateWhiteLabelRequest } from './calls';

export const whiteLabelKeys = {
  all: ['white-label'] as const,
  settings: () => [...whiteLabelKeys.all, 'settings'] as const,
};

export const useWhiteLabelSettings = () => {
  return useQuery({
    queryKey: whiteLabelKeys.settings(),
    queryFn: whiteLabelCalls.getSettings,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useUpdateWhiteLabelSettings = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateWhiteLabelRequest) => whiteLabelCalls.updateSettings(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: whiteLabelKeys.settings() });
    },
  });
};

export const useUploadLogo = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File) => whiteLabelCalls.uploadLogo(file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: whiteLabelKeys.settings() });
    },
  });
};

export const useDeleteLogo = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => whiteLabelCalls.deleteLogo(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: whiteLabelKeys.settings() });
    },
  });
};

// Utility hook for checking white label status
export const useWhiteLabelStatus = () => {
  const { data: whiteLabelData, isLoading } = useWhiteLabelSettings();
  
  return {
    isLoading,
    isEnabled: whiteLabelData?.data?.isActive || false,
    logoUrl: whiteLabelData?.data?.logoUrl,
    colorScheme: whiteLabelData?.data?.colorScheme,
    hasCustomLogo: !!(whiteLabelData?.data?.isActive && whiteLabelData?.data?.logoUrl)
  };
}; 