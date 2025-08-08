import { apiClient, API_ENDPOINTS } from '@/lib/api';

// Types and Interfaces
export interface UserProfile {
  id: string;
  name: string;
  email: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface UpdateProfileRequest {
  name?: string;
  email?: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface UserProfileResponse {
  message: string;
  data: {
    user: UserProfile;
  };
}

export interface UpdateProfileResponse {
  message: string;
  data: {
    user: UserProfile;
  };
}

export interface ChangePasswordResponse {
  message: string;
  data: {
    user: UserProfile;
  };
}

// API Calls
export const userSettingsCalls = {
  // Get user profile
  getProfile: async (): Promise<UserProfileResponse> => {
    const response = await apiClient.get(API_ENDPOINTS.USER_SETTINGS.PROFILE);
    return response.data;
  },

  // Update user profile
  updateProfile: async (data: UpdateProfileRequest): Promise<UpdateProfileResponse> => {
    const response = await apiClient.put(API_ENDPOINTS.USER_SETTINGS.PROFILE, data);
    return response.data;
  },

  // Change password
  changePassword: async (data: ChangePasswordRequest): Promise<ChangePasswordResponse> => {
    const response = await apiClient.put(API_ENDPOINTS.USER_SETTINGS.PASSWORD, data);
    return response.data;
  },
}; 