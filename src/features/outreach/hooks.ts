import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { 
  outreachCalls, 
  type ManualEmailReplyRequest,
  type MarkEmailViewedRequest,
  type EmailReplyWebhookPayload,
  type UnviewedEmail,
  type ThreadMessage,
  type ThreadStats
} from './calls';

// Query keys
export const outreachKeys = {
  all: ['outreach'] as const,
  unviewedEmails: (campaignId: string) => [...outreachKeys.all, 'unviewed-emails', campaignId] as const,
  threadHistory: (campaignId: string, leadEmail: string, stepId: string) => 
    [...outreachKeys.all, 'thread-history', campaignId, leadEmail, stepId] as const,
  threadStats: (campaignId?: string) => 
    [...outreachKeys.all, 'thread-stats', campaignId || 'global'] as const,
};

// Manual Email Reply Mutation
export const useManualEmailReply = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: outreachCalls.sendManualReply,
    onSuccess: (data) => {
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: outreachKeys.all });
      
      // Show success message
      toast.success(data.message || 'Email reply sent successfully!');
    },
    onError: (error: any) => {
      const errorMessage = error?.message || 'Failed to send email reply. Please try again.';
      toast.error(errorMessage);
      console.error('Manual email reply error:', error);
    },
  });
};

// Get Unviewed Emails Query
export const useUnviewedEmails = (campaignId: string) => {
  return useQuery({
    queryKey: outreachKeys.unviewedEmails(campaignId),
    queryFn: () => outreachCalls.getUnviewedEmails(campaignId),
    enabled: !!campaignId,
    staleTime: 30000, // 30 seconds
    refetchInterval: 60000, // Refetch every minute
  });
};

// Get Thread History Query
export const useThreadHistory = (campaignId: string, leadEmail: string, stepId: string) => {
  return useQuery({
    queryKey: outreachKeys.threadHistory(campaignId, leadEmail, stepId),
    queryFn: () => outreachCalls.getThreadHistory(campaignId, leadEmail, stepId),
    enabled: !!(campaignId && leadEmail && stepId),
    staleTime: 60000, // 1 minute
  });
};

// Get Thread Statistics Query
export const useThreadStats = (campaignId?: string) => {
  return useQuery({
    queryKey: outreachKeys.threadStats(campaignId),
    queryFn: () => outreachCalls.getThreadStats(campaignId),
    staleTime: 300000, // 5 minutes
    refetchInterval: 300000, // Refetch every 5 minutes
  });
};

// Mark Email as Viewed Mutation
export const useMarkEmailViewed = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ 
      campaignId, 
      leadEmail, 
      stepId, 
      messageId, 
      data 
    }: {
      campaignId: string;
      leadEmail: string;
      stepId: string;
      messageId: string;
      data: MarkEmailViewedRequest;
    }) => outreachCalls.markEmailViewed(campaignId, leadEmail, stepId, messageId, data),
    onSuccess: (data) => {
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: outreachKeys.all });
      
      // Show success message
      toast.success(data.message || 'Email marked as viewed!');
    },
    onError: (error: any) => {
      const errorMessage = error?.message || 'Failed to mark email as viewed. Please try again.';
      toast.error(errorMessage);
      console.error('Mark email viewed error:', error);
    },
  });
};

// Process Email Reply Mutation (for webhook handling)
export const useProcessEmailReply = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: outreachCalls.processEmailReply,
    onSuccess: (data) => {
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: outreachKeys.all });
      
      // Show success message only if AI response was generated
      if (data.aiResponseEnabled) {
        toast.success('AI response generated and sent!');
      } else {
        toast.success('Email reply received and stored!');
      }
    },
    onError: (error: any) => {
      const errorMessage = error?.message || 'Failed to process email reply. Please try again.';
      toast.error(errorMessage);
      console.error('Process email reply error:', error);
    },
  });
};

// Optimistic updates helper
export const useOptimisticEmailUpdate = () => {
  const queryClient = useQueryClient();

  const updateUnviewedEmails = (campaignId: string, emailId: string, updates: Partial<UnviewedEmail>) => {
    queryClient.setQueryData(
      outreachKeys.unviewedEmails(campaignId),
      (oldData: any) => {
        if (!oldData?.data) return oldData;
        
        return {
          ...oldData,
          data: oldData.data.map((email: UnviewedEmail) =>
            email.id === emailId ? { ...email, ...updates } : email
          ),
        };
      }
    );
  };

  const addToThreadHistory = (
    campaignId: string, 
    leadEmail: string, 
    stepId: string, 
    newMessage: ThreadMessage
  ) => {
    queryClient.setQueryData(
      outreachKeys.threadHistory(campaignId, leadEmail, stepId),
      (oldData: any) => {
        if (!oldData?.data) return oldData;
        
        return {
          ...oldData,
          data: [...oldData.data, newMessage],
          count: oldData.count + 1,
        };
      }
    );
  };

  return {
    updateUnviewedEmails,
    addToThreadHistory,
  };
};

// Utility hooks for common operations
export const useEmailActions = () => {
  const markEmailViewed = useMarkEmailViewed();
  const manualReply = useManualEmailReply();
  const { updateUnviewedEmails } = useOptimisticEmailUpdate();

  const handleMarkAsViewed = async (
    campaignId: string,
    leadEmail: string,
    stepId: string,
    messageId: string,
    repliedTo: boolean = false
  ) => {
    // Optimistic update
    updateUnviewedEmails(campaignId, messageId, { isViewed: true, repliedTo });
    
    // Actual API call
    await markEmailViewed.mutateAsync({
      campaignId,
      leadEmail,
      stepId,
      messageId,
      data: { repliedTo }
    });
  };

  const handleManualReply = async (data: ManualEmailReplyRequest) => {
    await manualReply.mutateAsync(data);
  };

  return {
    markEmailViewed: handleMarkAsViewed,
    manualReply: handleManualReply,
    isLoading: markEmailViewed.isPending || manualReply.isPending,
  };
}; 