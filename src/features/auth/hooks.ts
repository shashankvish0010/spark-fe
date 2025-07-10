import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { authCalls, type LoginCredentials, type SignupCredentials, type User } from './calls';

// Query keys
export const authKeys = {
  all: ['auth'] as const,
  user: () => [...authKeys.all, 'user'] as const,
};

// Custom hook to safely access localStorage
const useLocalStorage = (key: string): string | null => {
  const [value, setValue] = useState<string | null>(null);
  
  useEffect(() => {
    setValue(localStorage.getItem(key));
  }, [key]);
  
  return value;
};

// Login mutation
export const useLogin = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: authCalls.login,
    onSuccess: (data) => {
      // Store token and user data
      if (typeof window !== 'undefined') {
        localStorage.setItem('token', data.data.token);
        localStorage.setItem('user', JSON.stringify(data.data.user));
      }
      
      // Update auth state
      queryClient.invalidateQueries({ queryKey: authKeys.user() });
      
      // Show success message
      toast.success('Login successful!');
      
      // Redirect to root
      router.push('/');
    },
    onError: (error: any) => {
      // The API interceptor now provides the error message directly
      const errorMessage = error?.message || 'Login failed. Please try again.';
      
      // Don't show toast for login errors - let the login page handle display
      // toast.error(errorMessage);
      
      console.error('Login error:', error);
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
      if (typeof window !== 'undefined') {
        localStorage.setItem('token', data.data.token);
        localStorage.setItem('user', JSON.stringify(data.data.user));
      }
      
      // Update auth state
      queryClient.invalidateQueries({ queryKey: authKeys.user() });
      
      // Show success message
      toast.success('Account created successfully!');
      
      // Redirect to root
      router.push('/');
    },
    onError: (error: any) => {
      // The API interceptor now provides the error message directly
      const errorMessage = error?.message || 'Failed to create account. Please try again.';
      
      // Don't show toast for signup errors - let the signup page handle display
      // toast.error(errorMessage);
      
      console.error('Signup error:', error);
    },
  });
};

// Logout function (client-side only since no server endpoint)
export const useLogout = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  const logout = () => {
    // Clear auth data
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    
    // Clear cached queries
    queryClient.clear();
    
    // Show success message
    toast.success('Logged out successfully!');
    
    // Redirect to login
    router.push('/auth/login');
  };

  return { logout };
};

// Get current user query - removed to avoid API call to non-existent endpoint
// Authentication state is now managed through localStorage only

// Check if user is authenticated
export const useIsAuthenticated = () => {
  const token = useLocalStorage('token');
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedUser = localStorage.getItem('user');
      setUser(storedUser ? JSON.parse(storedUser) : null);
      setIsLoading(false);
    }
  }, []);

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