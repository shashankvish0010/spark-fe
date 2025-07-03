import { QueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

// Query client configuration
export const createQueryClient = () => {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Stale time - how long data is considered fresh
        staleTime: 5 * 60 * 1000, // 5 minutes
        // Cache time - how long data stays in cache
        gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
        // Retry configuration
        retry: (failureCount, error: any) => {
          // Don't retry on 4xx errors (client errors)
          if (error?.response?.status >= 400 && error?.response?.status < 500) {
            return false;
          }
          // Retry up to 3 times for other errors
          return failureCount < 3;
        },
        retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
        // Refetch on window focus
        refetchOnWindowFocus: false,
        // Refetch on reconnect
        refetchOnReconnect: true,
        // Refetch on mount
        refetchOnMount: true,
      },
      mutations: {
        // Retry mutations
        retry: 1,
        retryDelay: 1000,
        // Network mode
        networkMode: 'online',
      },
    },
  });
};

// Global error handler for queries
export const handleQueryError = (error: unknown) => {
  if (error instanceof Error) {
    // Don't show toast for authentication errors (handled by interceptor)
    if (error.message === 'Authentication required') {
      return;
    }
    
    // Don't show toast for network errors (handled by interceptor)
    if (error.message === 'Network error' || error.message === 'Request timeout') {
      return;
    }
    
    toast.error(error.message);
  }
};

// Query key factory for better type safety
export const createQueryKeys = <T extends Record<string, any>>(prefix: string) => {
  return {
    all: [prefix] as const,
    lists: () => [...createQueryKeys(prefix).all, 'list'] as const,
    list: (filters: Record<string, any>) => [...createQueryKeys(prefix).lists(), filters] as const,
    details: () => [...createQueryKeys(prefix).all, 'detail'] as const,
    detail: (id: string) => [...createQueryKeys(prefix).details(), id] as const,
    infinite: () => [...createQueryKeys(prefix).all, 'infinite'] as const,
    infiniteList: (filters: Record<string, any>) => [...createQueryKeys(prefix).infinite(), filters] as const,
    metrics: (id: string) => [...createQueryKeys(prefix).all, 'metrics', id] as const,
  };
};

// Optimistic update helpers
export const optimisticUpdate = <T>(
  queryClient: any,
  queryKey: readonly unknown[],
  updater: (oldData: T | undefined) => T
) => {
  return queryClient.setQueryData(queryKey, updater);
};

// Invalidation helpers
export const invalidateQueries = (
  queryClient: any,
  queryKey: readonly unknown[],
  options?: { exact?: boolean }
) => {
  return queryClient.invalidateQueries({ queryKey, ...options });
};

// Cache manipulation helpers
export const removeQueries = (
  queryClient: any,
  queryKey: readonly unknown[],
  options?: { exact?: boolean }
) => {
  return queryClient.removeQueries({ queryKey, ...options });
};

// Prefetch helpers
export const prefetchQuery = async <T>(
  queryClient: any,
  queryKey: readonly unknown[],
  queryFn: () => Promise<T>,
  options?: { staleTime?: number }
) => {
  return queryClient.prefetchQuery({
    queryKey,
    queryFn,
    staleTime: options?.staleTime || 5 * 60 * 1000,
  });
}; 