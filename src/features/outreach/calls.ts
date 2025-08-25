import { apiClient, API_ENDPOINTS, ApiResponse } from '../../lib/api';
import { manualReplyClient } from '../../lib/api';

// Core types matching usage in inbox components
export interface ThreadMessage {
  id: string;
  direction: 'sent' | 'received';
  timestamp: string;
  subject: string;
  text: string;
  renderedHtml: string; // server may return html; align with component usage
  snippet: string;
  isReply: boolean;
  position: number;
}

export interface ConversationParticipant {
  email: string;
  name: string;
}

export interface ConversationParticipants {
  lead: ConversationParticipant;
  agent: ConversationParticipant;
}

export interface EmailConversation {
  conversationKey: string;
  campaignId: string;
  leadEmail: string;
  stepId: string;
  subject: string;
  lastMessageAt: string;
  messageCount: number;
  unreadCount: number;
  snippet: string;
  participants: ConversationParticipants;
  messages: ThreadMessage[];
  isRead: boolean;
  hasReplies: boolean;
  lastActivity: string;
}

export interface UnviewedEmail {
  id: string;
  campaignId: string;
  leadEmail: string;
  stepId: string;
  threadId: string;
  messageId: string;
  timestamp: string;
  createdAt: string;
  updatedAt: string;
}

export interface ThreadStats {
  totalThreads: number;
  activeThreads: number;
  totalMessages: number;
  unviewedEmails: number;
}

export interface ManualReplyRequest {
  campaignId: string;
  leadEmail: string;
  stepId: string;
  messageId: string;
  subject: string;
  body: string; // HTML or text
  replyTo?: string;
  fromEmail?: string;
}

export const outreachCalls = {
  getUnviewedEmails: async (campaignId: string): Promise<ApiResponse<UnviewedEmail[]>> => {
    const response = await apiClient.get(API_ENDPOINTS.OUTREACH.UNVIEWED_EMAILS(campaignId));
    return response.data;
  },

  getThreads: async (limit?: number): Promise<ApiResponse<EmailConversation[]>> => {
    const response = await apiClient.get(API_ENDPOINTS.OUTREACH.THREADS(limit));
    return response.data;
  },

  getThreadHistory: async (
    campaignId: string,
    leadEmail: string,
    stepId: string,
    limit?: number
  ): Promise<ApiResponse<ThreadMessage[]>> => {
    const response = await apiClient.get(
      API_ENDPOINTS.OUTREACH.THREAD_HISTORY(campaignId, leadEmail, stepId),
      { params: { limit } }
    );
    return response.data;
  },

  getThreadStats: async (campaignId?: string): Promise<ApiResponse<ThreadStats>> => {
    const response = await apiClient.get(API_ENDPOINTS.OUTREACH.THREAD_STATS(campaignId));
    return response.data;
  },

  markEmailViewed: async (
    campaignId: string,
    leadEmail: string,
    stepId: string,
    messageId: string,
    data?: { repliedTo?: boolean }
  ): Promise<ApiResponse<{ success: boolean }>> => {
    const response = await apiClient.put(
      API_ENDPOINTS.OUTREACH.MARK_VIEWED(campaignId, leadEmail, stepId, messageId),
      data || { repliedTo: false }
    );
    return response.data;
  },

  manualReply: async (payload: ManualReplyRequest): Promise<ApiResponse<any>> => {
    const response = await manualReplyClient.post(API_ENDPOINTS.OUTREACH.MANUAL_REPLY, payload);
    return response.data;
  },
};


