import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { enrichmentCalls, type EnrichmentRequest, type EnrichmentResponse, type EnrichmentStatusResponse, type EnrichmentJob, type EmailEnrichmentRequest, type EmailEnrichmentResponse } from './calls';

// Query keys
export const enrichmentKeys = {
  all: ['enrichment'] as const,
  jobs: () => [...enrichmentKeys.all, 'jobs'] as const,
  job: (id: string) => [...enrichmentKeys.all, 'job', id] as const,
  lists: () => [...enrichmentKeys.all, 'lists'] as const,
  emailJobs: () => [...enrichmentKeys.all, 'emailJobs'] as const,
};

// Start enrichment mutation
export const useStartEnrichment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: enrichmentCalls.startEnrichment,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: enrichmentKeys.jobs() });
      queryClient.setQueryData(enrichmentKeys.job(data.jobId), { success: true, job: data });
    },
  });
};

// Get enrichment status query
export const useEnrichmentStatus = (jobId: string | null) => {
  return useQuery({
    queryKey: enrichmentKeys.job(jobId || ''),
    queryFn: () => enrichmentCalls.getEnrichmentStatus(jobId!),
    enabled: !!jobId,
    refetchInterval: (query) => {
      const status = query.state.data?.job?.status;
      if (status === 'processing' || status === 'pending') {
        return 2000;
      }
      return false;
    },
  });
};

// Get user enrichment jobs query
export const useUserEnrichmentJobs = () => {
  return useQuery({
    queryKey: enrichmentKeys.jobs(),
    queryFn: enrichmentCalls.getUserEnrichmentJobs,
  });
};

// Download enriched CSV mutation
export const useDownloadEnrichedCSV = () => {
  return useMutation({
    mutationFn: enrichmentCalls.downloadEnrichedCSV,
  });
};

// Import Sales Navigator leads mutation
export const useImportSalesNavigator = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: enrichmentCalls.importSalesNavigator,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: enrichmentKeys.jobs() });
      queryClient.invalidateQueries({ queryKey: enrichmentKeys.lists() });
      queryClient.setQueryData(enrichmentKeys.job(data.jobId), { success: true, job: data });
    },
  });
};

// Get user lists query
export const useUserLists = () => {
  return useQuery({
    queryKey: enrichmentKeys.lists(),
    queryFn: enrichmentCalls.getUserLists,
  });
};

// Get list details query
export const useListDetails = (listId: string | null) => {
  return useQuery({
    queryKey: [...enrichmentKeys.all, 'list', listId || ''],
    queryFn: () => enrichmentCalls.getListDetails(listId!),
    enabled: !!listId,
  });
};

// Delete list mutation
export const useDeleteList = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: enrichmentCalls.deleteList,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: enrichmentKeys.lists() });
    },
  });
};

// Combined enrichment state hook
export const useEnrichmentState = () => {
  const queryClient = useQueryClient();
  const startEnrichmentMutation = useStartEnrichment();
  const [currentJobId, setCurrentJobId] = useState<string | null>(null);
  
  const { data: currentJob, isLoading: isStatusLoading } = useEnrichmentStatus(currentJobId);

  const isEnriching = currentJob?.job?.status === 'processing';
  const isCompleted = currentJob?.job?.status === 'completed';
  const isFailed = currentJob?.job?.status === 'failed';
  const isProcessing = isEnriching;

  const handleStartEnrichment = async (data: EnrichmentRequest) => {
    const result = await startEnrichmentMutation.mutateAsync(data);
    setCurrentJobId(result.jobId);
    return result;
  };

  const resetEnrichment = () => {
    queryClient.removeQueries({ queryKey: enrichmentKeys.all });
    startEnrichmentMutation.reset();
    setCurrentJobId(null);
  };

  return {
    currentJob: currentJob?.job,
    isEnriching,
    isCompleted,
    isFailed,
    isProcessing,
    isStatusLoading,
    handleStartEnrichment,
    resetEnrichment,
    startEnrichment: startEnrichmentMutation,
  };
};

// Email enrichment hooks
export const useStartEmailEnrichment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: enrichmentCalls.startEmailEnrichment,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: enrichmentKeys.emailJobs() });
      // Also invalidate list details to refresh the UI with email data
      queryClient.invalidateQueries({ queryKey: enrichmentKeys.all });
    },
  });
};

export const useEmailEnrichmentStatus = (jobId: string | null) => {
  return useQuery({
    queryKey: enrichmentKeys.job(jobId || ''),
    queryFn: () => enrichmentCalls.getEmailEnrichmentStatus(jobId!),
    enabled: !!jobId,
    refetchInterval: 2000, // Refetch every 2 seconds while processing
  });
};

export const useUserEmailEnrichmentJobs = () => {
  return useQuery({
    queryKey: enrichmentKeys.emailJobs(),
    queryFn: enrichmentCalls.getUserEmailEnrichmentJobs,
  });
};

// Get daily usage stats
export const useDailyUsage = () => {
  return useQuery({
    queryKey: [...enrichmentKeys.all, 'dailyUsage'],
    queryFn: enrichmentCalls.getDailyUsage,
    refetchInterval: 30000, // Refetch every 30 seconds to keep quota updated
  });
};

// Upload CSV file
export const useUploadCSV = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ file, listName }: { file: File; listName?: string }) => 
      enrichmentCalls.uploadCSV(file, listName),
    onSuccess: () => {
      // Invalidate and refetch lists after successful upload
      queryClient.invalidateQueries({ queryKey: enrichmentKeys.all });
    },
  });
};