import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { outreachCalls, type ManualReplyRequest, type UnviewedEmail, type EmailConversation, type ThreadMessage, type ThreadStats } from './calls';

export const outreachKeys = {
  all: ['outreach'] as const,
  unviewedEmails: (campaignId: string) => [...outreachKeys.all, 'unviewed-emails', campaignId] as const,
  threadHistory: (campaignId: string, leadEmail: string, stepId: string) =>
    [...outreachKeys.all, 'thread-history', campaignId, leadEmail, stepId] as const,
  threadStats: (campaignId?: string) =>
    [...outreachKeys.all, 'thread-stats', campaignId || 'global'] as const,
  threads: (limit?: number) => [...outreachKeys.all, 'threads', limit || 200] as const,
};

export const useUnviewedEmails = (campaignId: string) => {
  return useQuery({
    queryKey: outreachKeys.unviewedEmails(campaignId),
    queryFn: () => outreachCalls.getUnviewedEmails(campaignId),
    refetchInterval: 60_000,
  });
};

export const useThreads = (limit: number = 200) => {
  return useQuery({
    queryKey: outreachKeys.threads(limit),
    queryFn: () => outreachCalls.getThreads(limit),
    refetchInterval: 120_000,
    select: (data: { data: EmailConversation[] }) => data, // keep shape used by components
  });
};

export const useThreadHistory = (campaignId: string, leadEmail: string, stepId: string, limit: number = 50) => {
  return useQuery({
    queryKey: outreachKeys.threadHistory(campaignId, leadEmail, stepId),
    queryFn: () => outreachCalls.getThreadHistory(campaignId, leadEmail, stepId, limit),
    enabled: Boolean(campaignId && leadEmail && stepId),
  });
};

export const useThreadStats = (campaignId?: string) => {
  return useQuery({
    queryKey: outreachKeys.threadStats(campaignId),
    queryFn: () => outreachCalls.getThreadStats(campaignId),
    refetchInterval: 300_000,
  });
};

export const useManualEmailReply = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: ManualReplyRequest) => {
      // Ensure fromEmail is the owned/agent email if not explicitly provided
      if (!payload.fromEmail) {
        try {
          const threadsQueries = queryClient.getQueriesData<{ data: EmailConversation[] }>({
            queryKey: ['outreach', 'threads'],
          });

          let agentFromEmail: string | undefined;
          for (const [, queryData] of threadsQueries) {
            const conversations = queryData?.data || [];
            const match = conversations.find(
              (c) =>
                c.campaignId === payload.campaignId &&
                c.leadEmail === payload.leadEmail &&
                c.stepId === payload.stepId
            );
            if (match?.participants?.agent?.email) {
              agentFromEmail = match.participants.agent.email;
              break;
            }
          }

          const resolvedPayload: ManualReplyRequest = {
            ...payload,
            fromEmail: payload.fromEmail ?? agentFromEmail,
          };

          return outreachCalls.manualReply(resolvedPayload);
        } catch (_) {
          // Fallback to original payload if cache lookup fails
          return outreachCalls.manualReply(payload);
        }
      }

      return outreachCalls.manualReply(payload);
    },
    onSuccess: () => {
      toast.success('Reply sent');
      queryClient.invalidateQueries({ queryKey: outreachKeys.all });
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to send reply');
    },
  });
};

export const useMarkEmailViewed = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      campaignId,
      leadEmail,
      stepId,
      messageId,
      data,
    }: {
      campaignId: string;
      leadEmail: string;
      stepId: string;
      messageId: string;
      data?: { repliedTo?: boolean };
    }) => outreachCalls.markEmailViewed(campaignId, leadEmail, stepId, messageId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: outreachKeys.all });
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to mark as viewed');
    },
  });
};

export const useEmailActions = () => {
  const markViewed = useMarkEmailViewed();
  const manualReply = useManualEmailReply();

  return {
    markEmailViewed: async (
      campaignId: string,
      leadEmail: string,
      stepId: string,
      messageId: string,
      repliedTo: boolean = false
    ) => {
      await markViewed.mutateAsync({ campaignId, leadEmail, stepId, messageId, data: { repliedTo } });
    },
    manualReply: async (payload: ManualReplyRequest) => {
      await manualReply.mutateAsync(payload);
    },
    isLoading: markViewed.isPending || manualReply.isPending,
  };
};


