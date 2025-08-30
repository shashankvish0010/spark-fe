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
      console.log('📱 [HOOKS] SMS marked as viewed, invalidating queries...');
      
      // Invalidate all relevant queries
      queryClient.invalidateQueries({ queryKey: smsKeys.unviewed() });
      queryClient.invalidateQueries({ queryKey: smsKeys.threads() });
      queryClient.invalidateQueries({ queryKey: ['sms', 'unviewed'] });
      queryClient.invalidateQueries({ queryKey: ['sms', 'threads'] });
      
      // Force refetch of unviewed SMS to update notification count
      queryClient.refetchQueries({ queryKey: smsKeys.unviewed() });
      queryClient.refetchQueries({ queryKey: ['sms', 'unviewed'] });
      
      console.log('📱 [HOOKS] Queries invalidated and refetched');
    },
    onError: (error) => {
      console.error('❌ [HOOKS] Error marking SMS as viewed:', error);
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
      message: string;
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
      campaignId: string;
      leadPhone: string;
      message: string;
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

// Main SMS actions hook that encapsulates all SMS functionality
export const useSMSActions = () => {
  const sendSMS = useSendSMS();
  const updateSMSThreadHistory = useUpdateSMSThreadHistory();
  const markSMSAsViewed = useMarkSMSAsViewed();
  const queryClient = useQueryClient();

  return {
    /**
     * Send SMS reply with full functionality including:
     * - SMS sending
     * - Thread history update
     * - Cache invalidation
     * - Thread state updates
     */
    sendSMSReply: async (payload: {
      campaignId: string;
      leadPhone: string;
      message: string;
      twilioNumber?: string;
      selectedThread: {
        stepId: string;
        leadPhone: string;
        conversation?: {
          messages: Array<{
            id: string;
            direction: 'inbound' | 'outbound';
            body: string;
            from: string;
            to: string;
            timestamp: string;
            status?: string;
            messageSid?: string;
          }>;
          totalMessages: number;
          lastUpdated: string;
        };
        messages?: Array<{
          id: string;
          direction: 'sent' | 'received';
          timestamp: string;
          subject: string;
          text: string;
          renderedHtml: string;
          snippet: string;
          isReply: boolean;
          position: number;
        }>;
        messageCount?: number;
        lastMessageAt?: string;
        lastActivity?: string;
      };
      setSelectedThread?: (thread: any) => void;
      setReplyContent?: (content: string) => void;
      setReplyMode?: (mode: boolean) => void;
    }) => {
      const {
        campaignId,
        leadPhone,
        message,
        twilioNumber,
        selectedThread,
        setSelectedThread,
        setReplyContent,
        setReplyMode
      } = payload;

      try {
        console.log('📱 [SMS ACTIONS] Sending SMS reply:', {
          campaignId,
          leadPhone,
          messageLength: message.length,
          hasTwilioNumber: !!twilioNumber
        });

        // Send SMS using the SMS hook
        const result = await sendSMS.mutateAsync({
          campaignId,
          leadPhone,
          message
        });

        console.log('✅ [SMS ACTIONS] SMS sent successfully:', result);

        // Clear reply content if setter is provided
        if (setReplyContent) {
          setReplyContent('');
        }

        // Small delay to ensure backend processing is complete
        await new Promise(resolve => setTimeout(resolve, 500));

        // Update the SMS thread conversation history in the backend
        try {
          const newMessage = {
            id: `sent_${Date.now()}`,
            direction: 'outbound' as const,
            body: message,
            from: twilioNumber || 'You',
            to: leadPhone,
            timestamp: new Date().toISOString(),
            status: 'sent',
            messageSid: `sent_${Date.now()}`
          };

          await updateSMSThreadHistory.mutateAsync({
            campaignId,
            leadPhone,
            stepId: selectedThread.stepId,
            message: newMessage
          });

          console.log('✅ [SMS ACTIONS] SMS thread conversation history updated in backend');
        } catch (updateError) {
          console.error('⚠️ [SMS ACTIONS] Failed to update SMS thread history:', updateError);
          // Don't fail the entire operation if history update fails
        }

        // Force refresh of all SMS-related data
        try {
          // Invalidate the query cache to force fresh data
          queryClient.invalidateQueries({ queryKey: ['sms', 'threads'] });
          queryClient.invalidateQueries({ queryKey: ['sms', 'unviewed'] });
          queryClient.invalidateQueries({ queryKey: smsKeys.threads() });
          queryClient.invalidateQueries({ queryKey: smsKeys.unviewed() });

          console.log('✅ [SMS ACTIONS] SMS data cache invalidated and refreshed');
        } catch (refreshError) {
          console.error('⚠️ [SMS ACTIONS] Failed to refresh SMS data:', refreshError);
        }

        // Update the selected thread to show the sent message immediately
        if (selectedThread && selectedThread.conversation && setSelectedThread) {
          const newMessage = {
            id: `sent_${Date.now()}`,
            direction: 'outbound' as const,
            body: message,
            from: twilioNumber || 'You',
            to: leadPhone,
            timestamp: new Date().toISOString(),
            status: 'sent',
            messageSid: `sent_${Date.now()}`
          };

          // Create a properly typed updated thread
          const updatedThread = {
            ...selectedThread,
            conversation: {
              ...selectedThread.conversation,
              messages: [...selectedThread.conversation.messages, newMessage],
              totalMessages: selectedThread.conversation.totalMessages + 1,
              lastUpdated: new Date().toISOString()
            },
            // Update the main messages array as well for consistency
            messages: selectedThread.messages ? [...selectedThread.messages, {
              id: `sent_${Date.now()}`,
              direction: 'sent' as const,
              timestamp: new Date().toISOString(),
              subject: `SMS with ${selectedThread.leadPhone}`,
              text: message,
              renderedHtml: message,
              snippet: message,
              isReply: true,
              position: selectedThread.messages.length
            }] : [{
              id: `sent_${Date.now()}`,
              direction: 'sent' as const,
              timestamp: new Date().toISOString(),
              subject: `SMS with ${selectedThread.leadPhone}`,
              text: message,
              renderedHtml: message,
              snippet: message,
              isReply: true,
              position: 0
            }],
            messageCount: (selectedThread.messageCount || 0) + 1,
            lastMessageAt: new Date().toISOString(),
            lastActivity: new Date().toISOString()
          };

                      console.log('🔄 [SMS ACTIONS] Updating selected thread with new message:', {
              oldMessageCount: selectedThread.messages?.length || 0,
              newMessageCount: updatedThread.messages.length,
              newMessage: newMessage
            });

          setSelectedThread(updatedThread);
        }

        // Close reply mode if setter is provided
        if (setReplyMode) {
          setReplyMode(false);
        }

        return { success: true, result };
      } catch (error) {
        console.error('❌ [SMS ACTIONS] Failed to send SMS:', error);
        throw error;
      }
    },

    /**
     * Mark SMS as viewed/replied
     */
    markSMSAsViewed: async (data: MarkSMSViewedRequest) => {
      await markSMSAsViewed.mutateAsync(data);
    },

    /**
     * Get loading state for all SMS actions
     */
    isLoading: sendSMS.isPending || updateSMSThreadHistory.isPending || markSMSAsViewed.isPending,

    /**
     * Get individual loading states
     */
    isSending: sendSMS.isPending,
    isUpdatingHistory: updateSMSThreadHistory.isPending,
    isMarkingViewed: markSMSAsViewed.isPending
  };
}; 