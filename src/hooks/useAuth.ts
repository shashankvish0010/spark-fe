import { useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

interface User {
  id: string;
  name: string;
  email: string;
}

interface AuthResponse {
  message: string;
  data: {
    user: User;
    token: string;
  };
}

interface LoginCredentials {
  email: string;
  password: string;
}

interface SignupCredentials {
  name: string;
  email: string;
  password: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

// Add auth token to all requests
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Login mutation
export const useLogin = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation<AuthResponse, Error, LoginCredentials>({
    mutationFn: async (credentials) => {
      const response = await axios.post(`${API_URL}/auth/login`, credentials);
      return response.data;
    },
    onSuccess: (data) => {
      // Store token and user data
      localStorage.setItem('token', data.data.token);
      localStorage.setItem('user', JSON.stringify(data.data.user));
      
      // Update auth state
      queryClient.invalidateQueries({ queryKey: ['user'] });
      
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

  return useMutation<AuthResponse, Error, SignupCredentials>({
    mutationFn: async (credentials) => {
      const response = await axios.post(`${API_URL}/auth/signup`, credentials);
      return response.data;
    },
    onSuccess: (data) => {
      // Store token and user data
      localStorage.setItem('token', data.data.token);
      localStorage.setItem('user', JSON.stringify(data.data.user));
      
      // Update auth state
      queryClient.invalidateQueries({ queryKey: ['user'] });
      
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

// Logout function
export const useLogout = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  return () => {
    // Clear auth data
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    
    // Clear cached queries
    queryClient.clear();
    
    // Show success message
    toast.success('Logged out successfully!');
    
    // Redirect to login
    router.push('/auth/login');
  };
};

// Get current user
export const useCurrentUser = () => {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
};

// Check if user is authenticated
export const useIsAuthenticated = () => {
  const token = localStorage.getItem('token');
  return !!token;
}; 