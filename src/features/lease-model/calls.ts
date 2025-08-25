import { apiClient } from '@/lib/api';


export interface LeaseModelNumber {
  id: string;
  phoneNumber: string;
  country: string;
  state?: string;
  city?: string;
  areaCode?: string;
  monthlyPrice: number;
  setupFee?: number;
  status: 'available' | 'leased' | 'reserved' | 'maintenance';
  userId?: string;
  leasedAt?: Date;
  expiresAt?: Date;
  lastRenewalAt?: Date;
  isTollFree: boolean;
  supportsSMS: boolean;
  supportsVoice: boolean;
  capabilities?: string;
  notes?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface LeaseFilters {
  country?: string;
  state?: string;
  city?: string;
  maxPrice?: number;
  isTollFree?: boolean;
  supportsSMS?: boolean;
  supportsVoice?: boolean;
}

export interface LeaseNumberRequest {
  phoneNumber: string;
  leaseDuration?: number;
}

export interface RenewLeaseRequest {
  phoneNumber: string;
  additionalDays?: number;
}

export interface ReleaseNumberRequest {
  phoneNumber: string;
}

export interface LeaseStatistics {
  totalNumbers: number;
  availableNumbers: number;
  leasedNumbers: number;
  reservedNumbers: number;
  maintenanceNumbers: number;
  totalRevenue: number;
}

// Get available numbers for lease
export const getAvailableNumbers = async (filters?: LeaseFilters): Promise<LeaseModelNumber[]> => {
  const params = new URLSearchParams();
  
  if (filters?.country) params.append('country', filters.country);

  const response = await apiClient.get(`/api/v1/lease-model/available?${params.toString()}`);
  return response.data.data;
};

// Lease a phone number
export const leaseNumber = async (data: LeaseNumberRequest): Promise<{
  success: boolean;
  data?: {
    leaseId: string;
    smsAccountId: string;
    message: string;
  };
  error?: string;
}> => {
  const response = await apiClient.post('/api/v1/lease-model/lease', data);
  return response.data;
};

// Renew a lease
export const renewLease = async (data: RenewLeaseRequest): Promise<{
  success: boolean;
  data?: {
    newExpiryDate: Date;
    message: string;
  };
  error?: string;
}> => {
  const response = await apiClient.post('/api/v1/lease-model/renew', data);
  return response.data;
};

// Release a leased number
export const releaseNumber = async (data: ReleaseNumberRequest): Promise<{
  success: boolean;
  data?: {
    message: string;
  };
  error?: string;
}> => {
  const response = await apiClient.post('/api/v1/lease-model/release', data);
  return response.data;
};

// Get user's leased numbers
export const getUserLeasedNumbers = async (): Promise<LeaseModelNumber[]> => {
  const response = await apiClient.get('/api/v1/lease-model/user/leased');
  return response.data.data;
};

// Get lease details for a specific number
export const getLeaseDetails = async (phoneNumber: string): Promise<LeaseModelNumber | null> => {
  const response = await apiClient.get(`/api/v1/lease-model/details/${phoneNumber}`);
  return response.data.data;
};

// Check number availability
export const checkNumberAvailability = async (phoneNumber: string): Promise<{
  phoneNumber: string;
  isAvailable: boolean;
}> => {
  const response = await apiClient.get(`/api/v1/lease-model/check/${phoneNumber}`);
  return response.data.data;
};

// Get lease statistics
export const getLeaseStatistics = async (): Promise<LeaseStatistics> => {
  const response = await apiClient.get('/api/v1/lease-model/statistics');
  return response.data.data;
};
