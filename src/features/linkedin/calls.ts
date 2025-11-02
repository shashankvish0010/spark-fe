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

// LinkedIn chat conversation types
export interface LinkedinMessageReaction {
  value: string
  is_sender: boolean
  sender_id: string
}

export interface LinkedinMessage {
  id: string
  text: string | null
  timestamp: string
  is_sender: number
  deleted: number
  hidden: number
  is_event: number
  subject: string | null
  sender_id: string
  chat_id: string
  reactions: LinkedinMessageReaction[]
  [key: string]: any // Allow for additional LinkedIn API fields
}

export interface LinkedinMessageList {
  object: string
  items: LinkedinMessage[]
  cursor: string | null
}

export interface ChatMessagesResponse {
  success: boolean
  messages?: {
    success: boolean
    messages: LinkedinMessageList
  }
  error?: string
}

// LinkedIn send message types
export interface SendLinkedInMessageRequest {
  chat_id: string
  message: string
}

export interface SendLinkedInMessageResponse {
  success: boolean
  message?: string
  data?: {
    object: string
    message_id: string | null
  }
  error?: string
}

// LinkedIn check registry types
export interface CheckRegistryRequest {
  email: string
}

export interface CheckRegistryResponse {
  success: boolean
  message: string
}

// LinkedIn disconnect types
export interface DisconnectLinkedInRequest {
  accountId: string
  email: string
}

export interface DisconnectLinkedInResponse {
  success: boolean
  message: string
  error?: string
}

// LinkedIn fetch profile types
export interface LinkedInProfile {
  first_name: string
  last_name: string
  public_profile_url: string
  profile_picture_url?: string
  premium: boolean
  email?: string
  [key: string]: any // Allow for additional LinkedIn API fields
}

export interface FetchLinkedInProfileResponse {
  success: boolean
  message: string
  account: {
    id: string
    userId: string
    accountId: string
    firstName?: string
    lastName?: string
    profileUrl: string
    profilePictureUrl?: string
    premium: boolean
    isActive: boolean
    createdAt: string
    updatedAt: string
  }
  profile?: LinkedInProfile
  error?: string
  details?: string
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

  // Get LinkedIn chat conversation messages
  getChatConversation: async (chatId: string): Promise<ChatMessagesResponse> => {
    const response = await apiClient.get(API_ENDPOINTS.LINKEDIN.CHAT_CONVERSATION(chatId))
    return response.data
  },

  // Send LinkedIn message
  sendMessage: async (data: SendLinkedInMessageRequest): Promise<SendLinkedInMessageResponse> => {
    const response = await apiClient.post(API_ENDPOINTS.LINKEDIN.SEND_MESSAGE, data)
    return response.data
  },

  // Check LinkedIn registry
  checkRegistry: async (data: CheckRegistryRequest): Promise<CheckRegistryResponse> => {
    const response = await apiClient.post(API_ENDPOINTS.LINKEDIN.CHECK_REGISTRY, data)
    return response.data
  },

  // Disconnect LinkedIn account
  disconnectLinkedIn: async (data: DisconnectLinkedInRequest): Promise<DisconnectLinkedInResponse> => {
    const response = await apiClient.delete(API_ENDPOINTS.LINKEDIN.DISCONNECT, { data })
    return response.data
  },

  // Fetch LinkedIn profile
  fetchProfile: async (accountId: string): Promise<FetchLinkedInProfileResponse> => {
    const response = await apiClient.get(API_ENDPOINTS.LINKEDIN.FETCH_PROFILE(accountId))
    return response.data
  },
}