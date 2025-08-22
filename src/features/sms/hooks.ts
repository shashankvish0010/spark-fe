import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { smsCalls, UnviewedSMS, SMSThread, SMSMessage, MarkSMSViewedRequest } from './calls';

// Query keys
export const smsKeys = {
  all: ['sms'] as const,
  unviewed: (campaignId?: string) => [...smsKeys.all, 'unviewed', campaignId] as const,
  threads: (campaignId?: string) => [...smsKeys.all, 'threads', campaignId] as const,
  threadHistory: (threadId: string) => [...smsKeys.all, 'thread', threadId, 'history'] as const,
  credentials: (campaignId: string) => [...smsKeys.all, 'credentials', campaignId] as const
};

// Hooks
export const useUnviewedSMS = (campaignId: string = 'all') => {
  return useQuery({
    queryKey: smsKeys.unviewed(campaignId),
    queryFn: () => smsCalls.getUnviewedSMS(campaignId),
    staleTime: 30000, // 30 seconds
    refetchInterval: 30000 // Refetch every 30 seconds
  });
};

export const useCampaignThreads = (campaignId: string) => {
  return useQuery({
    queryKey: smsKeys.threads(campaignId),
    queryFn: () => smsCalls.getCampaignThreads(campaignId),
    staleTime: 60000, // 1 minute
    enabled: !!campaignId
  });
};

export const useThreadHistory = (threadId: string) => {
  return useQuery({
    queryKey: smsKeys.threadHistory(threadId),
    queryFn: () => smsCalls.getThreadHistory(threadId),
    staleTime: 60000, // 1 minute
    enabled: !!threadId
  });
};

export const useMarkSMSAsViewed = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: MarkSMSViewedRequest) => smsCalls.markSMSAsViewed(data),
    onSuccess: () => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: smsKeys.unviewed() });
      queryClient.invalidateQueries({ queryKey: smsKeys.threads() });
    }
  });
};

export const useSMSCredentials = (campaignId: string) => {
  return useQuery({
    queryKey: smsKeys.credentials(campaignId),
    queryFn: () => smsCalls.getSMSCredentials(campaignId),
    staleTime: 300000, // 5 minutes
    enabled: !!campaignId
  });
};

export const useInitializeSMSCredentials = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (campaignId: string) => smsCalls.initializeSMSCredentials(campaignId),
    onSuccess: (_, campaignId) => {
      // Invalidate credentials query
      queryClient.invalidateQueries({ queryKey: smsKeys.credentials(campaignId) });
    }
  });
}; 

// Hook to get all SMS threads (similar to email useThreads)
export const useSMSThreads = (limit: number = 200) => {
  return useQuery({
    queryKey: ['sms', 'threads', limit],
    queryFn: () => smsCalls.getAllSMSThreads(limit),
    refetchInterval: 120_000, // 2 minutes
    staleTime: 60000, // 1 minute
  });
};

// Hook to send SMS reply
export const useSendSMSReply = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: {
      campaignId: string;
      leadPhone: string;
      stepId: string;
      messageBody: string;
      fromPhone: string;
      toPhone: string;
    }) => smsCalls.sendSMSReply(data),
    onSuccess: () => {
      // Invalidate relevant queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['sms', 'threads'] });
      queryClient.invalidateQueries({ queryKey: ['sms', 'unviewed'] });
    },
    onError: (error: any) => {
      console.error('Failed to send SMS reply:', error);
    }
  });
};

// Hook to send SMS using the simple SMS send endpoint
export const useSendSMS = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: {
      phoneNumber: string;
      message: string;
      senderNumber?: string;
    }) => smsCalls.sendSMS(data),
    onSuccess: () => {
      // Invalidate relevant queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['sms', 'threads'] });
      queryClient.invalidateQueries({ queryKey: ['sms', 'unviewed'] });
    },
    onError: (error: any) => {
      console.error('Failed to send SMS:', error);
    }
  });
};

// Hook to update SMS thread conversation history
export const useUpdateSMSThreadHistory = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: {
      campaignId: string;
      leadPhone: string;
      stepId: string;
      message: {
        id: string;
        direction: 'inbound' | 'outbound';
        body: string;
        from: string;
        to: string;
        timestamp: string;
        status: string;
        messageSid: string;
      };
    }) => smsCalls.updateSMSThreadHistory(data),
    onSuccess: () => {
      // Invalidate relevant queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['sms', 'threads'] });
      queryClient.invalidateQueries({ queryKey: ['sms', 'unviewed'] });
    },
    onError: (error: any) => {
      console.error('Failed to update SMS thread history:', error);
    }
  });
};

// Hook to get SMS thread conversation history from SMSThread table
export const useSMSThreadConversationHistory = (threadId: string) => {
  return useQuery({
    queryKey: ['smsThreadConversationHistory', threadId],
    queryFn: () => smsCalls.getThreadConversationHistory(threadId),
    enabled: !!threadId,
    staleTime: 30000, // 30 seconds
  });
}; 