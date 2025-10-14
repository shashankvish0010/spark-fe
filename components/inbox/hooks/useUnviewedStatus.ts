import { useCallback } from 'react';
import type { 
  Conversation, 
  UnviewedEmail,
  UnviewedSMS,
  UnviewedLinkedIn,
  UnviewedStatusResponse
} from '../types';
import { 
  isEmailConversation, 
  isSMSConversation, 
  isLinkedInConversation 
} from '../types';
import { hasUnviewedMessages } from '../utils';
import { 
  useMarkEmailViewed
} from '@/src/features/outreach/hooks';
import { 
  useMarkSMSAsViewed as useSMSMarkViewed
} from '@/src/features/sms/hooks';
import { 
  useMarkLinkedInMessageViewed as useLinkedInMarkViewed
} from '@/src/features/linkedin/hooks';

interface UseUnviewedStatusProps {
  conversation: Conversation;
  unviewedEmails: UnviewedEmail[];
  unviewedSMS: UnviewedSMS[];
  unviewedLinkedIn: UnviewedLinkedIn[];
}

export const useUnviewedStatus = ({
  conversation,
  unviewedEmails,
  unviewedSMS,
  unviewedLinkedIn,
}: UseUnviewedStatusProps): UnviewedStatusResponse => {
  // Get mutation hooks for marking as viewed
  const markEmailViewed = useMarkEmailViewed();
  const markSMSViewed = useSMSMarkViewed();
  const markLinkedInViewed = useLinkedInMarkViewed();

  // Check if conversation has unviewed messages
  const hasUnviewed = hasUnviewedMessages(
    conversation,
    unviewedEmails,
    unviewedSMS,
    unviewedLinkedIn
  );

  // Mark conversation as viewed
  const markAsViewed = useCallback(async () => {
    try {
      if (isEmailConversation(conversation)) {
        // Find the unviewed email for this conversation
        const unviewedEmail = unviewedEmails.find(
          email => email.leadEmail === conversation.leadEmail && 
                   email.campaignId === conversation.campaignId
        );
        
        if (unviewedEmail) {
          await markEmailViewed.mutateAsync({
            campaignId: unviewedEmail.campaignId,
            leadEmail: unviewedEmail.leadEmail,
            stepId: unviewedEmail.stepId,
            messageId: unviewedEmail.messageId,
          });
        }
      } else if (isSMSConversation(conversation)) {
        // Find the unviewed SMS for this conversation
        const unviewedSMSItem = unviewedSMS.find(
          sms => sms.leadPhone === conversation.leadPhone && 
                 sms.campaignId === conversation.campaignId
        );
        
        if (unviewedSMSItem) {
          await markSMSViewed.mutateAsync({
            campaignId: unviewedSMSItem.campaignId,
            leadPhone: unviewedSMSItem.leadPhone,
            stepId: unviewedSMSItem.stepId,
            messageId: unviewedSMSItem.messageId,
          });
        }
      } else if (isLinkedInConversation(conversation)) {
        // Find the unviewed LinkedIn message for this conversation
        const unviewedLinkedInItem = unviewedLinkedIn.find(
          linkedin => linkedin.chat_id === conversation.chatId
        );
        
        if (unviewedLinkedInItem) {
          await markLinkedInViewed.mutateAsync(unviewedLinkedInItem.id);
        }
      }
    } catch (error) {
      console.error('Failed to mark conversation as viewed:', error);
      throw error;
    }
  }, [
    conversation,
    unviewedEmails,
    unviewedSMS,
    unviewedLinkedIn,
    markEmailViewed,
    markSMSViewed,
    markLinkedInViewed,
  ]);

  return {
    hasUnviewed,
    markAsViewed,
  };
};
