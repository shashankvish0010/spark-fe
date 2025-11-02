import React from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { linkedinCalls, LinkedInConnectResponse, UnviewedMessagesResponse, UpdateViewedMessageResponse, LinkedInChatsResponse, ChatMessagesResponse, SendLinkedInMessageRequest, SendLinkedInMessageResponse, DisconnectLinkedInRequest, DisconnectLinkedInResponse, CheckRegistryRequest, CheckRegistryResponse, FetchLinkedInProfileResponse } from './calls'
import { toast } from 'sonner'

// Query keys for LinkedIn
export const linkedinKeys = {
  all: ['linkedin'] as const,
  connect: () => [...linkedinKeys.all, 'connect'] as const,
  checkRegistry: (email: string) => [...linkedinKeys.all, 'check-registry', email] as const,
  unviewedMessages: () => [...linkedinKeys.all, 'unviewed-messages'] as const,
  chats: () => [...linkedinKeys.all, 'chats'] as const,
  chatConversation: (chatId: string) => [...linkedinKeys.all, 'chat-conversation', chatId] as const,
}

// LinkedIn connection query (GET call that initiates redirect)
export const useLinkedInConnect = () => {
  const query = useQuery({
    queryKey: linkedinKeys.connect(),
    queryFn: linkedinCalls.connect,
    enabled: false, // Don't run automatically, only when manually triggered
    retry: false, // Don't retry on failure
    refetchOnWindowFocus: false, // Don't refetch on window focus
  })

  const triggerConnect = () => {
    query.refetch().then((result) => {
      if (result.data) {
        handleConnectResponse(result.data)
      }
    }).catch((error) => {
      console.error('LinkedIn connection error:', error)
      toast.error('Failed to initiate LinkedIn connection. Please try again.')
    })
  }

  const handleConnectResponse = (data: LinkedInConnectResponse) => {
    if (data.success && data.redirectUrl) {
      // Success case - redirect to LinkedIn auth page
      toast.success('Redirecting to LinkedIn authentication...')
      window.location.href = data.redirectUrl
    } else if (data.redirectUrl) {
      // Error case with redirect URL - redirect to error page
      const errorMessage = data.message || data.error || 'LinkedIn connection failed'
      toast.error(errorMessage)
      window.location.href = data.redirectUrl
    } else {
      // Error case without redirect URL - show error message
      const errorMessage = data.message || data.error || 'LinkedIn connection failed'
      toast.error(errorMessage)
    }
  }

  return {
    ...query,
    triggerConnect,
    isConnecting: query.isFetching,
  }
}

// LinkedIn unviewed messages query
export const useUnviewedLinkedInMessages = () => {
  return useQuery({
    queryKey: linkedinKeys.unviewedMessages(),
    queryFn: linkedinCalls.getUnviewedMessages,
    refetchInterval: 30_000, // 30 seconds polling
    staleTime: 30_000, // 30 seconds
    refetchOnWindowFocus: true,
  })
}

// Mark LinkedIn message as viewed mutation
export const useMarkLinkedInMessageViewed = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: (id: string) => linkedinCalls.updateViewedMessage(id),
    onSuccess: () => {
      // Invalidate unviewed messages query to refresh the count
      queryClient.invalidateQueries({ queryKey: linkedinKeys.unviewedMessages() })
      queryClient.invalidateQueries({ queryKey: linkedinKeys.all })
    },
    onError: (error: any) => {
      console.error('Failed to mark LinkedIn message as viewed:', error)
      toast.error('Failed to mark message as viewed')
    },
  })
}

// LinkedIn chats query
export const useLinkedInChats = () => {
  return useQuery({
    queryKey: linkedinKeys.chats(),
    queryFn: linkedinCalls.getLinkedInChats,
    refetchInterval: 60_000, // 1 minute polling
    staleTime: 30_000, // 30 seconds
    refetchOnWindowFocus: true,
  })
}

// LinkedIn chat conversation query
export const useLinkedInChatConversation = (chatId: string | null) => {
  const query = useQuery({
    queryKey: linkedinKeys.chatConversation(chatId || ''),
    queryFn: () => linkedinCalls.getChatConversation(chatId!),
    enabled: !!chatId, // Only run when chatId is provided
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
  })

  // Handle errors with useEffect
  React.useEffect(() => {
    if (query.error) {
      console.error('LinkedIn chat conversation error:', query.error)
      toast.error('Failed to load LinkedIn conversation. Please try again.')
    }
  }, [query.error])

  return query
}

// Send LinkedIn message mutation
export const useSendLinkedInMessage = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: (data: SendLinkedInMessageRequest) => linkedinCalls.sendMessage(data),
    onSuccess: (data) => {
      // Invalidate relevant queries to refresh data
      queryClient.invalidateQueries({ queryKey: linkedinKeys.chats() })
      queryClient.invalidateQueries({ queryKey: linkedinKeys.all })
      
      // Show success message
      toast.success('Message sent successfully')
    },
    onError: (error: any) => {
      console.error('Failed to send LinkedIn message:', error)
      const errorMessage = error?.response?.data?.error || error?.message || 'Failed to send message'
      toast.error(errorMessage)
    },
  })
}

// Check LinkedIn registry mutation
export const useCheckLinkedInRegistry = () => {
  return useMutation({
    mutationFn: (email: string) => linkedinCalls.checkRegistry({ email }),
    onError: (error: any) => {
      console.error('Failed to check LinkedIn registry:', error)
      const errorMessage = error?.response?.data?.message || 'Failed to verify email'
      toast.error(errorMessage)
    }
  })
}

// Disconnect LinkedIn account mutation
export const useDisconnectLinkedIn = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: (data: DisconnectLinkedInRequest) => linkedinCalls.disconnectLinkedIn(data),
    retry: false, // Don't retry on failure
    onSuccess: (data: DisconnectLinkedInResponse) => {
      // Invalidate connected accounts queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['campaigns', 'connected-accounts'] })
      queryClient.invalidateQueries({ queryKey: ['campaigns', 'available-accounts'] })
      
      // Show success message
      toast.success(data.message || 'LinkedIn account disconnected successfully')
    },
    onError: (error: any) => {
      console.error('Failed to disconnect LinkedIn account:', error)
      
      // Extract error message from various sources with priority order
      const errorMessage = 
        error?.message ||                              // From API interceptor
        error?.response?.error ||                      // Direct error field
        error?.response?.message ||                    // Message field
        error?.response?.data?.error ||               // Nested error
        error?.response?.data?.message ||             // Nested message
        'Failed to disconnect LinkedIn account'       // Fallback
      
      toast.error(errorMessage)
    },
  })
}

// Fetch LinkedIn profile mutation
export const useFetchLinkedInProfile = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: (accountId: string) => linkedinCalls.fetchProfile(accountId),
    retry: false, // Don't retry on failure
    onSuccess: (data: FetchLinkedInProfileResponse) => {
      // Invalidate connected accounts queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['campaigns', 'connected-accounts'] })
      queryClient.invalidateQueries({ queryKey: ['campaigns', 'available-accounts'] })
      
      // Show success message
      toast.success(data.message || 'LinkedIn profile fetched successfully')
    },
    onError: (error: any) => {
      console.error('Failed to fetch LinkedIn profile:', error)
      
      // Extract error message from various sources with priority order
      const errorMessage = 
        error?.message ||                              // From API interceptor
        error?.response?.error ||                      // Direct error field
        error?.response?.message ||                    // Message field
        error?.response?.data?.error ||               // Nested error
        error?.response?.data?.message ||             // Nested message
        error?.response?.data?.details ||             // Details field
        'Failed to fetch LinkedIn profile'            // Fallback
      
      toast.error(errorMessage)
    },
  })
}