import { apiClient } from '@/lib/api';
import { AxiosResponse } from 'axios';

export interface UnviewedSMS {
  id: string;
  campaignId: string;
  leadPhone: string;
  stepId: string;
  threadId: string;
  messageId: string;
  messageBody: string;
  fromPhone: string;
  toPhone: string;
  timestamp: string;
  createdAt: string;
  updatedAt: string;
}

export interface SMSThread {
  id: string;
  campaignId: string;
  leadPhone: string;
  stepId: string;
  threadId: string;
  lastActivity: string;
  messageCount: number;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface SMSMessage {
  id: string;
  campaignId: string;
  leadPhone: string;
  stepId: string;
  threadId: string;
  messageId: string;
  messageBody: string;
  fromPhone: string;
  toPhone: string;
  timestamp: string;
  createdAt: string;
  updatedAt: string;
}

export interface MarkSMSViewedRequest {
  campaignId: string;
  leadPhone: string;
  stepId: string;
  messageId: string;
  repliedTo?: boolean;
}

export const smsCalls = {
  // Get unviewed SMS for a campaign or all campaigns
  getUnviewedSMS: (campaignId: string = 'all') =>
    apiClient.get(`/api/v1/sms/unviewed/${campaignId}`),

  // Mark SMS as viewed
  markSMSAsViewed: (data: MarkSMSViewedRequest) =>
    apiClient.post('/api/v1/sms/mark-viewed', data),

  // Get SMS thread history
  getThreadHistory: (threadId: string) =>
    apiClient.get(`/api/v1/sms/thread/${threadId}/history`),

  // Get all SMS threads for a campaign
  getCampaignThreads: (campaignId: string) =>
    apiClient.get(`/api/v1/sms/campaign/${campaignId}/threads`),

  // Get all SMS threads (similar to email getThreads)
  getAllSMSThreads: (limit: number = 200) =>
    apiClient.get(`/api/v1/sms/threads?limit=${limit}`),

  // Get SMS credentials for a campaign
  getSMSCredentials: (campaignId: string) =>
    apiClient.get(`/api/v1/sms/credentials/campaign/${campaignId}`),

  // Initialize SMS credentials
  initializeSMSCredentials: (campaignId: string) =>
    apiClient.post('/api/v1/sms/credentials/initialize', { campaignId }),

  // Get SMS thread conversation history from SMSThread table
  getThreadConversationHistory: (threadId: string) =>
    apiClient.get(`/api/v1/sms/threads/${threadId}/conversation`),

  // Send SMS reply
  sendSMSReply: (data: {
    campaignId: string;
    leadPhone: string;
    stepId: string;
    messageBody: string;
    fromPhone: string;
    toPhone: string;
  }) => apiClient.post('/api/v1/sms/send-reply', data),

  // Send SMS using the simple SMS send endpoint
  sendSMS: (data: {
    phoneNumber: string;
    message: string;
    senderNumber?: string;
  }) => apiClient.post('/api/v1/sms/send', data),

  // Update SMS thread conversation history with new message
  updateSMSThreadHistory: (data: {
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
  }) => apiClient.post('/api/v1/sms/threads/update-conversation', data)
}; 