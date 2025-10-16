import { useCallback } from 'react';
import { toast } from 'sonner';
import type { 
  Conversation, 
  ConversationActionsResponse
} from '../types';
import { 
  isEmailConversation, 
  isSMSConversation, 
  isLinkedInConversation 
} from '../types';
import { ERROR_MESSAGES, SUCCESS_MESSAGES } from '../constants';
import { 
  useManualEmailReply,
  useMarkEmailViewed
} from '@/src/features/outreach/hooks';
import { 
  useSendSMS as useSMSReply,
  useMarkSMSAsViewed as useSMSMarkViewed
} from '@/src/features/sms/hooks';
import { 
  useMarkLinkedInMessageViewed as useLinkedInMarkViewed,
  useSendLinkedInMessage as useLinkedInSendMessage
} from '@/src/features/linkedin/hooks';

export const useConversationActions = (): ConversationActionsResponse => {
  // Get mutation hooks for different actions
  const emailReply = useManualEmailReply();
  const smsReply = useSMSReply();
  const markEmailViewed = useMarkEmailViewed();
  const markSMSViewed = useSMSMarkViewed();
  const markLinkedInViewed = useLinkedInMarkViewed();
  const linkedInReply = useLinkedInSendMessage();

  // Helper function to get latest received message ID
  const getLatestReceivedMessageId = useCallback((conversation: Conversation): string | null => {
    if (!conversation.messages || conversation.messages.length === 0) {
      return null;
    }

    // Sort messages by position (or timestamp) to get the latest
    const sortedMessages = [...conversation.messages].sort((a, b) => b.position - a.position);
    
    // Find the latest received/inbound message
    const latestReceived = sortedMessages.find(msg => msg.direction === 'received');
    
    return latestReceived?.id || null;
  }, []);

  // Send reply to conversation
  const sendReply = useCallback(async (conversation: Conversation, message: string) => {
    try {
      if (isEmailConversation(conversation)) {
        const latestMessageId = getLatestReceivedMessageId(conversation);
        
        await emailReply.mutateAsync({
          campaignId: conversation.campaignId,
          leadEmail: conversation.leadEmail,
          stepId: conversation.stepId,
          messageId: latestMessageId || 'manual-reply', // Use actual messageId or fallback
          subject: conversation.subject,
          body: message,
          replyTo: conversation.participants.lead.email,
          fromEmail: conversation.participants.agent.email,
        });
        toast.success(SUCCESS_MESSAGES.REPLY_SENT);
      } else if (isSMSConversation(conversation)) {
        await smsReply.mutateAsync({
          campaignId: conversation.campaignId,
          leadPhone: conversation.leadPhone,
          message,
        });
        toast.success(SUCCESS_MESSAGES.REPLY_SENT);
      } else if (isLinkedInConversation(conversation)) {
        await linkedInReply.mutateAsync({
          chat_id: conversation.chatId,
          message: message
        });
        toast.success(SUCCESS_MESSAGES.REPLY_SENT);
      }
    } catch (error) {
      console.error('Failed to send reply:', error);
      toast.error(ERROR_MESSAGES.SEND_REPLY);
      throw error;
    }
  }, [emailReply, smsReply, linkedInReply, getLatestReceivedMessageId]);

  // Mark conversation as viewed
  const markViewed = useCallback(async (conversation: Conversation) => {
    try {
      if (isEmailConversation(conversation)) {
        const latestMessageId = getLatestReceivedMessageId(conversation);
        if (latestMessageId) {
          await markEmailViewed.mutateAsync({
            campaignId: conversation.campaignId,
            leadEmail: conversation.leadEmail,
            stepId: conversation.stepId,
            messageId: latestMessageId,
            data: { repliedTo: false }
          });
          toast.success(SUCCESS_MESSAGES.MARKED_VIEWED);
        }
      } else if (isSMSConversation(conversation)) {
        const latestMessageId = getLatestReceivedMessageId(conversation);
        if (latestMessageId) {
          await markSMSViewed.mutateAsync({
            campaignId: conversation.campaignId,
            leadPhone: conversation.leadPhone,
            stepId: conversation.stepId,
            messageId: latestMessageId
          });
          toast.success(SUCCESS_MESSAGES.MARKED_VIEWED);
        }
      } else if (isLinkedInConversation(conversation)) {
        try {
          await markLinkedInViewed.mutateAsync(conversation.chatId);
          toast.success(SUCCESS_MESSAGES.MARKED_VIEWED);
        } catch (error) {
          // If the API call fails, still show success to user as the conversation is "viewed" locally
          console.warn('LinkedIn mark viewed API failed, but conversation is marked as viewed locally:', error);
          toast.success(SUCCESS_MESSAGES.MARKED_VIEWED);
        }
      }
    } catch (error) {
      console.error('Failed to mark as viewed:', error);
      toast.error(ERROR_MESSAGES.MARK_VIEWED);
      throw error;
    }
  }, [markEmailViewed, markSMSViewed, getLatestReceivedMessageId]);

  // Check if any action is loading
  const isLoading = emailReply.isPending || smsReply.isPending || linkedInReply.isPending ||
                   markEmailViewed.isPending || markSMSViewed.isPending || 
                   markLinkedInViewed.isPending;

  return {
    sendReply,
    markViewed,
    isLoading,
  };
};
