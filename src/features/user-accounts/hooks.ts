import { useQuery } from '@tanstack/react-query';
import { userAccountsCalls } from './calls';

// Query keys for user accounts
export const userAccountsKeys = {
  all: ['user-accounts'] as const,
  connected: () => [...userAccountsKeys.all, 'connected'] as const,
  connectedByUserId: (userId: string) => [...userAccountsKeys.all, 'connected-by-user-id', userId] as const,
};

// Get user connected accounts query
export const useUserConnectedAccounts = () => {
  return useQuery({
    queryKey: userAccountsKeys.connected(),
    queryFn: () => userAccountsCalls.getConnectedAccounts(),
    enabled: true,
    staleTime: 300000, // 5 minutes
  });
};

// Get user connected accounts by user ID with full details
export const useConnectedAccountsByUserId = (userId: string) => {
  return useQuery({
    queryKey: userAccountsKeys.connectedByUserId(userId),
    queryFn: () => userAccountsCalls.getConnectedAccountsByUserId(userId),
    enabled: !!userId,
    staleTime: 300000, // 5 minutes
  });
};