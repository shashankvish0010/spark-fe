import { useMutation } from '@tanstack/react-query';
import { createQueryKeys } from '../../lib/query-client';
import { 
  manychatCalls,
  ManyChatValidationRequest,
  ManyChatValidationResponse,
  ManyChatFlowsResponse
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