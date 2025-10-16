import { useMemo } from 'react';
import { 
  useUnviewedEmails, 
  useThreads
} from '@/src/features/outreach/hooks';
import { 
  useUnviewedSMS as useSMSUnviewed,
  useSMSThreads as useSMSThreadsHook
} from '@/src/features/sms/hooks';
import { 
  useUnviewedLinkedInMessages as useLinkedInUnviewed,
  useLinkedInChats as useLinkedInChatsHook
} from '@/src/features/linkedin/hooks';
import type { 
  Conversation, 
  EmailConversation, 
  SMSConversation, 
  LinkedInConversation,
  CampaignId,
  InboxDataResponse
} from '../types';
import { 
  isEmailConversation, 
  isSMSConversation, 
  isLinkedInConversation 
} from '../types';
import { POLL_INTERVALS } from '../constants';
import { isArray } from 'util';

interface UseInboxDataProps {
  campaignId?: CampaignId;
}

export const useInboxData = ({ campaignId }: UseInboxDataProps): InboxDataResponse => {
  // Email data
  const { 
    data: unviewedEmails = [], 
    isLoading: isLoadingEmails, 
    error: emailError,
    refetch: refetchEmails 
  } = useUnviewedEmails(campaignId || 'all');
  
  const { 
    data: emailThreads = [], 
    isLoading: isLoadingEmailThreads, 
    error: emailThreadsError,
    refetch: refetchEmailThreads 
  } = useThreads(campaignId ? parseInt(campaignId) : undefined);

  // SMS data
  const { 
    data: unviewedSMS = [], 
    isLoading: isLoadingSMS, 
    error: smsError,
    refetch: refetchSMS 
  } = useSMSUnviewed();
  
  const { 
    data: smsThreads = [], 
    isLoading: isLoadingSMSThreads, 
    error: smsThreadsError,
    refetch: refetchSMSThreads 
  } = useSMSThreadsHook();

  // LinkedIn data
  const { 
    data: unviewedLinkedIn = [], 
    isLoading: isLoadingLinkedIn, 
    error: linkedinError,
    refetch: refetchLinkedIn 
  } = useLinkedInUnviewed();
  
  const { 
    data: linkedinChats = [], 
    isLoading: isLoadingLinkedInChats, 
    error: linkedinChatsError,
    refetch: refetchLinkedInChats 
  } = useLinkedInChatsHook();

  // Transform data into conversations
  const conversations = useMemo((): Conversation[] => {
    const allConversations: Conversation[] = [];

    // Transform email threads to conversations
    if (emailThreads && 'data' in emailThreads && emailThreads.data) {
      const emailConversations: EmailConversation[] = emailThreads.data.map((thread: any) => ({
        type: 'email' as const,
        conversationKey: thread.conversationKey,
        campaignId: thread.campaignId,
        leadEmail: thread.leadEmail,
        stepId: thread.stepId,
        subject: thread.subject,
        lastMessageAt: thread.lastMessageAt,
        messageCount: thread.messageCount,
        unreadCount: thread.unreadCount,
        snippet: thread.snippet,
        participants: thread.participants,
        messages: thread.messages,
        isRead: thread.isRead,
        hasReplies: thread.hasReplies,
        lastActivity: thread.lastActivity,
      }));
      allConversations.push(...emailConversations);
    }

    // Transform SMS threads to conversations
    if (smsThreads && 'data' in smsThreads && smsThreads.data && smsThreads.data.length > 0) {
      const smsConversations: SMSConversation[] = smsThreads.data.map((thread: any) => ({
        type: 'sms' as const,
        conversationKey: thread.conversationKey,
        campaignId: thread.campaignId,
        leadPhone: thread.leadPhone,
        stepId: thread.stepId,
        subject: thread.subject,
        lastMessageAt: thread.lastMessageAt,
        messageCount: thread.messageCount,
        unreadCount: thread.unreadCount,
        snippet: thread.snippet,
        participants: thread.participants,
        messages: thread.messages,
        isRead: thread.isRead,
        hasReplies: thread.hasReplies,
        lastActivity: thread.lastActivity,
        isSMS: true,
        fromPhone: thread.fromPhone,
        toPhone: thread.toPhone,
        conversation: thread.conversation,
      }));
      allConversations.push(...smsConversations);
    }

    // Transform LinkedIn chats to conversations
    if (linkedinChats && 'chats' in linkedinChats && linkedinChats.chats) {
      const linkedinConversations: LinkedInConversation[] = linkedinChats.chats.map((chat: any) => {
        // Check if this chat has unviewed messages
        const hasUnviewed = unviewedLinkedIn && 'messages' in unviewedLinkedIn && unviewedLinkedIn.messages.some((unviewed: any) => unviewed.chat_id === chat.chatId);
        
        return {
          type: 'linkedin' as const,
          conversationKey: `linkedin-${chat.chatId}` as any,
          firstname: chat.firstname,
          lastname: chat.lastname,
          chatId: chat.chatId,
          lastMessageAt: new Date().toISOString(), // Placeholder - would come from API
          messageCount: 0, // Placeholder - would come from API
          unreadCount: hasUnviewed ? 1 : 0, // Set to 1 if has unviewed messages, 0 otherwise
          snippet: `LinkedIn conversation with ${chat.firstname} ${chat.lastname}`,
          participants: {
            lead: {
              email: chat.chatId,
              name: `${chat.firstname} ${chat.lastname}`,
            },
            agent: {
              email: 'agent@company.com',
              name: 'Agent',
            },
          },
          messages: [], // Placeholder - would come from API
          isRead: !hasUnviewed, // Set to false if has unviewed messages
          hasReplies: false, // Placeholder - would come from API
          lastActivity: new Date().toISOString(), // Placeholder - would come from API
          isLinkedIn: true,
        };
      });
      allConversations.push(...linkedinConversations);
    }

    return allConversations;
  }, [emailThreads, smsThreads, linkedinChats, unviewedLinkedIn]);

  // Check if any data is loading
  const isLoading = isLoadingEmails || isLoadingEmailThreads || 
                   isLoadingSMS || isLoadingSMSThreads || 
                   isLoadingLinkedIn || isLoadingLinkedInChats;

  // Check for errors
  const error = emailError || emailThreadsError || 
               smsError || smsThreadsError || 
               linkedinError || linkedinChatsError;

  // Refetch all data
  const refetch = () => {
    refetchEmails();
    refetchEmailThreads();
    refetchSMS();
    refetchSMSThreads();
    refetchLinkedIn();
    refetchLinkedInChats();
  };

  return {
    conversations,
    isLoading,
    error: error as Error | null,
    refetch,
  };
};
