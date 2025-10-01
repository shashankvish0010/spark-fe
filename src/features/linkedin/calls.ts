import { API_ENDPOINTS, apiClient } from '@/src/lib/api'

// LinkedIn connection response interface
export interface LinkedInConnectResponse {
  success: boolean
  error?: string
  message?: string
  redirectUrl?: string
  details?: string
}

// LinkedIn API calls
export const linkedinCalls = {
  // Initiate LinkedIn connection flow
  connect: async (): Promise<LinkedInConnectResponse> => {
    const response = await apiClient.get(API_ENDPOINTS.LINKEDIN.CONNECT)
    return response.data
  },
}