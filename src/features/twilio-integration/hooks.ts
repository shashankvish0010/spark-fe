import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  addOwnTwilioNumber,
  sendSMS,
  getNumberCapabilities,
  updateWebhookURLs,
  getUserTwilioNumbers,
  removeTwilioNumber,
  testCredentials,
  type TwilioNumberData,
  type WebhookURLs,
  type SMSData
} from './calls';

// Add your own Twilio number
export const useAddOwnTwilioNumber = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: addOwnTwilioNumber,
    onSuccess: (data) => {
      toast.success('Twilio number added successfully!');
      // Invalidate and refetch user's Twilio numbers
      queryClient.invalidateQueries({ queryKey: ['userTwilioNumbers'] });
      // Also invalidate SMS accounts since they're related
      queryClient.invalidateQueries({ queryKey: ['userSMSAccounts'] });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.error || 'Failed to add Twilio number');
    }
  });
};

// Send SMS
export const useSendSMS = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: sendSMS,
    onSuccess: (data) => {
      toast.success('SMS sent successfully!');
      // Invalidate SMS accounts to update last used timestamp
      queryClient.invalidateQueries({ queryKey: ['userSMSAccounts'] });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.error || 'Failed to send SMS');
    }
  });
};

// Get number capabilities
export const useNumberCapabilities = (smsAccountId: string) => {
  return useQuery({
    queryKey: ['numberCapabilities', smsAccountId],
    queryFn: () => getNumberCapabilities(smsAccountId),
    enabled: !!smsAccountId
  });
};

// Update webhook URLs
export const useUpdateWebhookURLs = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ smsAccountId, webhookUrls }: { smsAccountId: string; webhookUrls: WebhookURLs }) =>
      updateWebhookURLs(smsAccountId, webhookUrls),
    onSuccess: () => {
      toast.success('Webhook URLs updated successfully!');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.error || 'Failed to update webhook URLs');
    }
  });
};

// Get user's Twilio numbers
export const useUserTwilioNumbers = () => {
  return useQuery({
    queryKey: ['userTwilioNumbers'],
    queryFn: getUserTwilioNumbers,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Remove Twilio number
export const useRemoveTwilioNumber = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: removeTwilioNumber,
    onSuccess: () => {
      toast.success('Twilio number removed successfully!');
      // Invalidate and refetch user's Twilio numbers
      queryClient.invalidateQueries({ queryKey: ['userTwilioNumbers'] });
      // Also invalidate SMS accounts since they're related
      queryClient.invalidateQueries({ queryKey: ['userSMSAccounts'] });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.error || 'Failed to remove Twilio number');
    }
  });
};

// Test Twilio credentials
export const useTestCredentials = () => {
  return useMutation({
    mutationFn: ({ accountSid, authToken }: { accountSid: string; authToken: string }) =>
      testCredentials(accountSid, authToken),
    onSuccess: (data) => {
      toast.success('Twilio credentials are valid!');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.error || 'Invalid Twilio credentials');
    }
  });
};
