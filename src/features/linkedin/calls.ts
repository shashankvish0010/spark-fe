import { API_ENDPOINTS, apiClient } from '@/src/lib/api'

// LinkedIn connection response interface
export interface LinkedInConnectResponse {
  success: boolean
  error?: string
  message?: string
  redirectUrl?: string
  details?: string
}

// LinkedIn unviewed messages types
export interface LinkedinLeadsChatMapping {
  id: string
  user_provider_id: string
  chat_id: string
  account_id: string
  campaignId: string
  viewed: boolean
  campaign: Campaign
  linkedinAccount: LinkedInAccounts
  createdAt: Date
  updatedAt: Date
}

export interface Campaign {
  id: string
  name: string
  // Add other campaign properties as needed
}

export interface LinkedInAccounts {
  id: string
  // Add other LinkedIn account properties as needed
}

export interface UnviewedMessagesResponse {
  success: boolean
  messages: LinkedinLeadsChatMapping[]
  count: number
  message?: string
}

export interface UpdateViewedMessageRequest {
  id: string
}

export interface UpdateViewedMessageResponse {
  success: boolean
  message: string
  error?: string
}

// LinkedIn chats types
export interface LinkedInChat {
  firstname: string
  lastname: string
  chatId: string
}

export interface LinkedInChatsResponse {
  success: boolean
  chats: LinkedInChat[]
  count: number
  message?: string
}

// LinkedIn API calls
export const linkedinCalls = {
  // Initiate LinkedIn connection flow
  connect: async (): Promise<LinkedInConnectResponse> => {
    const response = await apiClient.get(API_ENDPOINTS.LINKEDIN.CONNECT)
    return response.data
  },

  // Get unviewed LinkedIn messages
  getUnviewedMessages: async (): Promise<UnviewedMessagesResponse> => {
    const response = await apiClient.get(API_ENDPOINTS.LINKEDIN.UNVIEWED_MESSAGES)
    return response.data
  },

  // Mark LinkedIn message as viewed
  updateViewedMessage: async (id: string): Promise<UpdateViewedMessageResponse> => {
    const response = await apiClient.put(API_ENDPOINTS.LINKEDIN.UPDATE_VIEWED_MESSAGES, { id })
    return response.data
  },

  // Get all LinkedIn chats
  getLinkedInChats: async (): Promise<LinkedInChatsResponse> => {
    const response = await apiClient.get(API_ENDPOINTS.LINKEDIN.CHATS)
    return response.data
  },
}