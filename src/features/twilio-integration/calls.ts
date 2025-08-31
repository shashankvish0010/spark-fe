import { apiClient } from '@/src/lib/api';

export interface TwilioNumberData {
  phoneNumber: string;
  accountSid: string;
  authToken: string;
  accountName?: string;
}

export interface WebhookURLs {
  smsUrl?: string;
  voiceUrl?: string;
  statusCallbackUrl?: string;
}

export interface SMSData {
  smsAccountId: string;
  to: string;
  message: string;
}

// Add your own Twilio number
export const addOwnTwilioNumber = async (data: TwilioNumberData) => {
  const response = await apiClient.post('/api/v1/twilio/add-number', data);
  return response.data;
};

// Send SMS using appropriate Twilio client
export const sendSMS = async (data: SMSData) => {
  const response = await apiClient.post('/api/v1/twilio/send-sms', data);
  return response.data;
};

// Get Twilio number capabilities
export const getNumberCapabilities = async (smsAccountId: string) => {
  const response = await apiClient.get(`/api/v1/twilio/number/${smsAccountId}/capabilities`);
  return response.data;
};

// Update webhook URLs for Twilio number
export const updateWebhookURLs = async (smsAccountId: string, webhookUrls: WebhookURLs) => {
  const response = await apiClient.put(`/api/v1/twilio/number/${smsAccountId}/webhooks`, webhookUrls);
  return response.data;
};

// Get all Twilio numbers for a user
export const getUserTwilioNumbers = async () => {
  const response = await apiClient.get('/api/v1/twilio/user-numbers');
  return response.data;
};

// Remove Twilio number
export const removeTwilioNumber = async (smsAccountId: string) => {
  const response = await apiClient.delete(`/api/v1/twilio/number/${smsAccountId}`);
  return response.data;
};

// Test Twilio credentials
export const testCredentials = async (accountSid: string, authToken: string) => {
  const response = await apiClient.post('/api/v1/twilio/test-credentials', { accountSid, authToken });
  return response.data;
};
