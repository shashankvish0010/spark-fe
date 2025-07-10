import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { 
  userAccountsCalls,
  type SetConnectedAccountsRequest,
  type ConnectedAccounts,
  type GetConnectedAccountsResponse,
  type SetConnectedAccountsResponse
} from './calls';

// Query keys
export const userAccountsKeys = {
  all: ['userAccounts'] as const,
  connectedAccounts: () => [...userAccountsKeys.all, 'connectedAccounts'] as const,
};

// Get connected accounts query
export const useConnectedAccounts = () => {
  return useQuery({
    queryKey: userAccountsKeys.connectedAccounts(),
    queryFn: userAccountsCalls.getConnectedAccounts,
    select: (data: GetConnectedAccountsResponse) => data.data.connectedAccounts,
  });
};

// Set connected accounts mutation
export const useSetConnectedAccounts = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: userAccountsCalls.setConnectedAccounts,
    onSuccess: (response: SetConnectedAccountsResponse) => {
      // Update the connected accounts in cache
      queryClient.setQueryData(
        userAccountsKeys.connectedAccounts(),
        { data: { connectedAccounts: response.data } }
      );
      
      // Show success message
      toast.success('Connected accounts updated successfully!');
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to update connected accounts');
    },
  });
}; 