import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { userSettingsCalls, type UpdateProfileRequest, type ChangePasswordRequest, type UserProfile } from './calls';

// Query keys
export const userSettingsKeys = {
  all: ['user-settings'] as const,
  profile: () => [...userSettingsKeys.all, 'profile'] as const,
};

// Get user profile query
export const useUserProfile = () => {
  return useQuery({
    queryKey: userSettingsKeys.profile(),
    queryFn: userSettingsCalls.getProfile,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};

// Update profile mutation
export const useUpdateProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: userSettingsCalls.updateProfile,
    onSuccess: (data) => {
      // Update the profile in cache
      queryClient.setQueryData(userSettingsKeys.profile(), data);
      
      // Update user data in localStorage if it exists
      if (typeof window !== 'undefined') {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
          const user = JSON.parse(storedUser);
          const updatedUser = { ...user, ...data.data.user };
          localStorage.setItem('user', JSON.stringify(updatedUser));
        }
      }
      
      // Show success message
      toast.success('Profile updated successfully!');
    },
    onError: (error: any) => {
      const errorMessage = error?.message || 'Failed to update profile';
      toast.error(errorMessage);
      console.error('Update profile error:', error);
    },
  });
};

// Change password mutation
export const useChangePassword = () => {
  return useMutation({
    mutationFn: userSettingsCalls.changePassword,
    onSuccess: () => {
      // Show success message
      toast.success('Password changed successfully!');
    },
    onError: (error: any) => {
      const errorMessage = error?.message || 'Failed to change password';
      toast.error(errorMessage);
      console.error('Change password error:', error);
    },
  });
}; 