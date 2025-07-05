import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { authCalls, type LoginCredentials, type SignupCredentials, type User } from './calls';

// Query keys
export const authKeys = {
  all: ['auth'] as const,
  user: () => [...authKeys.all, 'user'] as const,
};

// Login mutation
export const useLogin = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: authCalls.login,
    onSuccess: (data) => {
      // Store token and user data
      localStorage.setItem('token', data.data.token);
      localStorage.setItem('user', JSON.stringify(data.data.user));
      
      // Update auth state
      queryClient.invalidateQueries({ queryKey: authKeys.user() });
      
      // Show success message
      toast.success('Login successful!');
      
      // Redirect to root
      router.push('/');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Login failed. Please try again.');
    },
  });
};

// Signup mutation
export const useSignup = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: authCalls.signup,
    onSuccess: (data) => {
      // Store token and user data
      localStorage.setItem('token', data.data.token);
      localStorage.setItem('user', JSON.stringify(data.data.user));
      
      // Update auth state
      queryClient.invalidateQueries({ queryKey: authKeys.user() });
      
      // Show success message
      toast.success('Account created successfully!');
      
      // Redirect to root
      router.push('/');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to create account. Please try again.');
    },
  });
};

// Logout mutation
export const useLogout = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: authCalls.logout,
    onSuccess: () => {
      // Clear auth data
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      // Clear cached queries
      queryClient.clear();
      
      // Show success message
      toast.success('Logged out successfully!');
      
      // Redirect to login
      router.push('/auth/login');
    },
    onError: () => {
      // Even if logout fails on server, clear local data
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      queryClient.clear();
      router.push('/auth/login');
    },
  });
};

// Get current user query
export const useCurrentUser = () => {
  return useQuery({
    queryKey: authKeys.user(),
    queryFn: authCalls.getCurrentUser,
    enabled: !!localStorage.getItem('token'),
    select: (data) => data.data,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Check if user is authenticated
export const useIsAuthenticated = () => {
  const { data: user, isLoading } = useCurrentUser();
  const token = localStorage.getItem('token');
  
  return {
    isAuthenticated: !!token && !!user,
    isLoading,
    user,
  };
};

// Helper function to get stored user data
export const getStoredUser = (): User | null => {
  if (typeof window === 'undefined') return null;
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
};

// Helper function to get stored token
export const getStoredToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
}; 