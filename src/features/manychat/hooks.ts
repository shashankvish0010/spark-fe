import { useMutation, useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { createQueryKeys } from '../../lib/query-client';
import { 
  manychatCalls, 
  type ManyChatValidationRequest, 
  type ManyChatValidationResponse,
  type ManyChatFlowsResponse,
  type ManyChatTypeformRequest,
  type ManyChatTypeformResponse
} from './calls';

// Query keys factory
export const manychatKeys = createQueryKeys('manychat');

/**
 * Hook for validating ManyChat credentials
 */
export const useValidateManyChatCredentials = () => {
  return useMutation({
    mutationFn: async (request: ManyChatValidationRequest) => {
      return await manychatCalls.validateCredentials(request);
    },
    onSuccess: (data) => {
      console.log('ManyChat validation completed:', data);
    },
    onError: (error) => {
      console.error('ManyChat validation failed:', error);
    },
  });
};

/**
 * Hook for getting ManyChat page information
 */
export const useGetManyChatPageInfo = () => {
  return useMutation({
    mutationFn: async (apiKey: string) => {
      return await manychatCalls.getPageInfo(apiKey);
    },
    onSuccess: (data) => {
      console.log('ManyChat page info retrieved:', data);
    },
    onError: (error) => {
      console.error('ManyChat page info failed:', error);
    },
  });
};

/**
 * Hook for getting ManyChat flows
 */
export const useGetManyChatFlows = () => {
  return useMutation({
    mutationFn: async (apiKey: string) => {
      return await manychatCalls.getFlows(apiKey);
    },
    onSuccess: (data) => {
      console.log('ManyChat flows retrieved:', data);
    },
    onError: (error) => {
      console.error('ManyChat flows failed:', error);
    },
  });
}; 

/**
 * Hook to check user ManyChat status
 */
export const useCheckManyChatStatus = () => {
  return useMutation({
    mutationFn: (userId: string) => manychatCalls.checkUserStatus(userId),
    onError: (error) => {
      console.error('Error checking ManyChat status:', error);
    }
  });
};

export const useDisconnectManyChat = () => {
  return useMutation({
    mutationFn: (userId: string) => manychatCalls.disconnectManyChat(userId),
    onError: (error) => {
      console.error('Error disconnecting ManyChat:', error);
    }
  });
};

// Submit typeform data mutation
export const useSubmitManyChatTypeform = () => {
  return useMutation({
    mutationFn: manychatCalls.submitTypeform,
    onSuccess: (response: ManyChatTypeformResponse) => {
      if (response.success) {
        toast.success('Instagram AI agent created successfully!');
      } else {
        toast.error(response.message || 'Failed to create AI agent');
      }
    },
    onError: (error: any) => {
      console.error('ManyChat typeform submission error:', error);
      toast.error(error?.message || 'Failed to submit typeform data');
    },
  });
}; 