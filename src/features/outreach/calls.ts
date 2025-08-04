import { apiClient, API_ENDPOINTS } from '@/lib/api';

// Types and Interfaces
export interface ManualEmailReplyRequest {
  campaignId: string;
  leadEmail: string;
  stepId: string;
  messageId: string;
  subject: string;
  body: string;
  replyTo: string;
}

export interface ManualEmailReplyResponse {
  success: boolean;
  message: string;
  messageId: string;
  metadata: {
    leadEmail: string;
    campaignId: string;
    stepId: string;
    manualReply: boolean;
    timestamp: string;
  };
}

export interface UnviewedEmail {
  id: string;
  campaignId: string;
  leadEmail: string;
  stepId: string;
  messageId: string;
  subject: string;
  body: string;
  senderName?: string;
  senderEmail: string;
  timestamp: string;
  isViewed: boolean;
  repliedTo: boolean;
}

export interface UnviewedEmailsResponse {
  success: boolean;
  data: UnviewedEmail[];
  count: number;
}

export interface ThreadMessage {
  id: string;
  campaignId: string;
  leadEmail: string;
  stepId: string;
  messageId: string;
  direction: 'sent' | 'received';
  channel: 'email';
  subject: string;
  body: string;
  timestamp: string;
  metadata: {
    aiGenerated?: boolean;
    senderName?: string;
    senderEmail?: string;
    originalReplyId?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface ThreadHistoryResponse {
  success: boolean;
  data: ThreadMessage[];
  count: number;
}

export interface ThreadStats {
  totalThreads: number;
  activeThreads: number;
  repliedThreads: number;
  unviewedEmails: number;
  averageResponseTime: number;
  campaignStats?: {
    [campaignId: string]: {
      totalThreads: number;
      activeThreads: number;
      repliedThreads: number;
      unviewedEmails: number;
    };
  };
}

export interface ThreadStatsResponse {
  success: boolean;
  data: ThreadStats;
}

export interface MarkEmailViewedRequest {
  repliedTo: boolean;
}

export interface MarkEmailViewedResponse {
  success: boolean;
  message: string;
  metadata: {
    emailId: string;
    campaignId: string;
    leadEmail: string;
    stepId: string;
    isViewed: boolean;
    repliedTo: boolean;
    timestamp: string;
  };
}

export interface EmailReplyWebhookPayload {
  campaignId: string;
  leadEmail: string;
  stepId: string;
  messageId: string;
  subject: string;
  body: string;
  senderName?: string;
  senderEmail: string;
  timestamp: string;
}

export interface EmailReplyResponse {
  success: boolean;
  message: string;
  aiResponseEnabled: boolean;
  metadata: {
    senderEmail: string;
    senderName?: string;
    originalSubject: string;
    campaignId: string;
    stepId: string;
    threadStored: boolean;
    timestamp: string;
  };
}

// API Calls
export const outreachCalls = {
  // Manual Email Reply
  sendManualReply: async (data: ManualEmailReplyRequest): Promise<ManualEmailReplyResponse> => {
    const response = await apiClient.post(API_ENDPOINTS.OUTREACH.MANUAL_REPLY, data);
    return response.data;
  },

  // Get Unviewed Emails
  getUnviewedEmails: async (campaignId: string): Promise<UnviewedEmailsResponse> => {
    const response = await apiClient.get(API_ENDPOINTS.OUTREACH.UNVIEWED_EMAILS(campaignId));
    return response.data;
  },

  // Get Thread History
  getThreadHistory: async (campaignId: string, leadEmail: string, stepId: string): Promise<ThreadHistoryResponse> => {
    const response = await apiClient.get(API_ENDPOINTS.OUTREACH.THREAD_HISTORY(campaignId, leadEmail, stepId));
    return response.data;
  },

  // Get Thread Statistics
  getThreadStats: async (campaignId?: string): Promise<ThreadStatsResponse> => {
    const endpoint = campaignId 
      ? API_ENDPOINTS.OUTREACH.THREAD_STATS(campaignId)
      : API_ENDPOINTS.OUTREACH.THREAD_STATS();
    const response = await apiClient.get(endpoint);
    return response.data;
  },

  // Mark Email as Viewed
  markEmailViewed: async (
    campaignId: string, 
    leadEmail: string, 
    stepId: string, 
    messageId: string, 
    data: MarkEmailViewedRequest
  ): Promise<MarkEmailViewedResponse> => {
    const response = await apiClient.put(
      API_ENDPOINTS.OUTREACH.MARK_VIEWED(campaignId, leadEmail, stepId, messageId), 
      data
    );
    return response.data;
  },

  // Process Email Reply (Webhook)
  processEmailReply: async (data: EmailReplyWebhookPayload): Promise<EmailReplyResponse> => {
    const response = await apiClient.post(API_ENDPOINTS.OUTREACH.EMAIL_REPLY, data);
    return response.data;
  },
}; 