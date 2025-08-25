import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getAvailableNumbers,
  leaseNumber,
  renewLease,
  releaseNumber,
  getUserLeasedNumbers,
  getLeaseDetails,
  checkNumberAvailability,
  getLeaseStatistics,
  type LeaseFilters,
  type LeaseNumberRequest,
  type RenewLeaseRequest,
  type ReleaseNumberRequest
} from './calls';

// Hook to get available numbers for lease
export const useAvailableNumbers = (filters?: LeaseFilters) => {
  return useQuery({
    queryKey: ['availableNumbers', filters],
    queryFn: () => getAvailableNumbers(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Hook to get user's leased numbers
export const useUserLeasedNumbers = () => {
  return useQuery({
    queryKey: ['userLeasedNumbers'],
    queryFn: getUserLeasedNumbers,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Hook to get lease details for a specific number
export const useLeaseDetails = (phoneNumber: string) => {
  return useQuery({
    queryKey: ['leaseDetails', phoneNumber],
    queryFn: () => getLeaseDetails(phoneNumber),
    enabled: !!phoneNumber,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Hook to check number availability
export const useNumberAvailability = (phoneNumber: string) => {
  return useQuery({
    queryKey: ['numberAvailability', phoneNumber],
    queryFn: () => checkNumberAvailability(phoneNumber),
    enabled: !!phoneNumber,
    staleTime: 1 * 60 * 1000, // 1 minute
  });
};

// Hook to get lease statistics
export const useLeaseStatistics = () => {
  return useQuery({
    queryKey: ['leaseStatistics'],
    queryFn: getLeaseStatistics,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
};

// Hook to lease a number
export const useLeaseNumber = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: leaseNumber,
    onSuccess: () => {
      // Invalidate and refetch relevant queries
      queryClient.invalidateQueries({ queryKey: ['availableNumbers'] });
      queryClient.invalidateQueries({ queryKey: ['userLeasedNumbers'] });
      queryClient.invalidateQueries({ queryKey: ['leaseStatistics'] });
    },
  });
};

// Hook to renew a lease
export const useRenewLease = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: renewLease,
    onSuccess: () => {
      // Invalidate and refetch relevant queries
      queryClient.invalidateQueries({ queryKey: ['userLeasedNumbers'] });
      queryClient.invalidateQueries({ queryKey: ['leaseStatistics'] });
    },
  });
};

// Hook to release a number
export const useReleaseNumber = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: releaseNumber,
    onSuccess: () => {
      // Invalidate and refetch relevant queries
      queryClient.invalidateQueries({ queryKey: ['availableNumbers'] });
      queryClient.invalidateQueries({ queryKey: ['userLeasedNumbers'] });
      queryClient.invalidateQueries({ queryKey: ['leaseStatistics'] });
    },
  });
};
