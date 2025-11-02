"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter, useParams, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Loader2, Edit, ArrowLeft, MessageSquare, Save } from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"
import { useOfferStore } from "@/src/stores/offer-store"
import { usePromptChat, briefKeys } from "@/src/features/ai/hooks"
import { useQueryClient } from "@tanstack/react-query"
import { invalidateQueries } from "@/lib/query-client"
import SimulatorChat from "@/components/offer/SimulatorChat"
import { MapVariablesModal } from "@/components/modals/MapVariablesModal"

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  error?: boolean;
}

export default function OfferSimulatorPage() {
  const router = useRouter()
  const params = useParams()
  const searchParams = useSearchParams()
  const offerId = params.id as string
  const queryClient = useQueryClient()

  // Store
  const {
    name: offerName,
    setCurrentStep,
    markStepCompleted,
  } = useOfferStore()

  // Chat API hook
  const { mutateAsync: chat, isPending: isChatLoading } = usePromptChat()

  // State
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [recordId, setRecordId] = useState<string | null>(null)
  const [channelType] = useState<'LinkedIn' | 'Email'>('LinkedIn')
  const [chatStarted, setChatStarted] = useState(false)
  const [isMapVariablesModalOpen, setIsMapVariablesModalOpen] = useState(false)
  const [variables, setVariables] = useState<string[]>([])
  const [mappedVariables, setMappedVariables] = useState<Record<string, string> | undefined>()

  // Get recordId and variables from store
  useEffect(() => {
    const promptsStepData = useOfferStore.getState().steps.prompts
    const storedRecordId = promptsStepData.responseData?.recordId as string | undefined
    if (storedRecordId) {
      setRecordId(storedRecordId)
    }
    const storedVariables = promptsStepData.responseData?.variables as Record<string, string[]> | undefined;
    if (storedVariables) {
      const allVariables = Object.values(storedVariables).flat();
      const uniqueVariables = [...new Set(allVariables)];
      setVariables(uniqueVariables);
    }
  }, [])

  // Initialize step in store
  useEffect(() => {
    setCurrentStep('simulator')
  }, [setCurrentStep])

  // Map chat history from API to ChatMessage format
  const mapChatHistoryToMessages = useCallback((chatHistory: { role: 'assistant' | 'user'; message: string }[]): ChatMessage[] => {
    return chatHistory.map((entry, index) => ({
      id: `${Date.now()}-${index}`,
      role: entry.role,
      content: entry.message,
      timestamp: new Date().toISOString()
    }))
  }, [])

  const handleStartChat = useCallback(async (mappedVariables?: Record<string, string>) => {
    if (!recordId) {
      toast.error('Record ID not found. Please complete the prompts step first.')
      return
    }
    setMappedVariables(mappedVariables)

    try {
      const response = await chat({
        recordId,
        body: { 
          channelType,
          variablesToMap: mappedVariables
        }
      })

      const chatMessages = mapChatHistoryToMessages(response.data.chatHistory)
      setMessages(chatMessages)
      setChatStarted(true)
      toast.success('Chat started successfully!')
    } catch (error: any) {
      console.error('Failed to start chat:', error)
      const errorMessage: ChatMessage = {
        id: Date.now().toString(),
        role: 'assistant',
        content: error?.message || 'Sorry, there was an error starting the conversation. Please try again.',
        timestamp: new Date().toISOString(),
        error: true
      }
      setMessages([errorMessage])
      toast.error(error?.message || 'Failed to start chat')
    }
  }, [recordId, channelType, chat, mapChatHistoryToMessages])

  const handleSendMessage = async (message: string) => {
    if (!recordId || isChatLoading) return

    try {
      // Continue chat with user response
      const response = await chat({
        recordId,
        body: {
          channelType,
          userResponse: message,
          variablesToMap: mappedVariables
        }
      })

      // Map the full chat history to messages (server returns complete history)
      const chatMessages = mapChatHistoryToMessages(response.data.chatHistory)
      setMessages(chatMessages)
    } catch (error: any) {
      console.error('Failed to send message:', error)
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: error?.message || "Sorry, there was an error generating the response. Please try again.",
        timestamp: new Date().toISOString(),
        error: true
      }
      setMessages(prev => [...prev, errorMessage])
      toast.error(error?.message || 'Failed to send message')
    }
  }

  const handleInitiateChat = () => {
    if (variables.length > 0) {
      setIsMapVariablesModalOpen(true);
    } else {
      handleStartChat();
    }
  };

  const handleEditPrompts = () => {
    // Preserve query parameters when navigating to prompts
    const campaignId = searchParams.get('campaignId')
    const fromUploadLead = searchParams.get('fromUploadLead')
    
    let navUrl = `/campaigns/offer/${offerId}/prompts`
    if (campaignId && fromUploadLead) {
      navUrl += `?campaignId=${campaignId}&fromUploadLead=true`
    }
    
    router.push(navUrl)
  }

  const handleSaveToCampaign = () => {
    const campaignId = searchParams.get('campaignId')
    const fromUploadLead = searchParams.get('fromUploadLead')
    
    if (!campaignId || !fromUploadLead) {
      toast.error('Campaign ID not found. Cannot save to campaign.')
      return
    }

    // Mark simulator step as completed
    markStepCompleted('simulator', {
      offerId: offerId,
      saved: true
    })

    // Invalidate briefs/offers query to refetch the list with the new offer
    invalidateQueries(queryClient, briefKeys.lists())
    
    // Redirect back to uploadLead step with offerId
    router.push(`/campaigns/create/uploadLead/${campaignId}?offerId=${offerId}`)
    toast.success('Offer saved to campaign successfully!')
  }

  // Validate offer ID
  if (!offerId) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <div className="text-center">
          <h1 className="text-xl font-semibold text-red-600">Invalid Offer</h1>
          <p className="text-gray-600 mt-2">No Offer ID found. Please start from the beginning.</p>
          <Link href="/campaigns/offer" className="mt-4 inline-block">
            <Button>Back to Offers</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b shadow-sm px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/campaigns/offer">
              <Button variant="ghost" size="sm" className="hover:bg-gray-100">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">{offerName || 'Offer Simulator'}</h1>
              <p className="text-sm text-gray-500">Test your AI configuration in a real conversation</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button
              onClick={handleEditPrompts}
              variant="outline"
              size="sm"
              className="hover:bg-gray-50"
            >
              <Edit className="h-4 w-4 mr-2" />
              Edit Prompts
            </Button>
            {searchParams.get('fromUploadLead') && searchParams.get('campaignId') && (
              <Button
                onClick={handleSaveToCampaign}
                variant="outline"
                size="sm"
                className="hover:bg-gray-50 border-green-500 text-green-700 hover:bg-green-50"
              >
                <Save className="h-4 w-4 mr-2" />
                Save to Campaign
              </Button>
            )}
            <Button
              onClick={handleInitiateChat}
              disabled={!recordId || isChatLoading || chatStarted}
              className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white shadow-sm"
            >
              {isChatLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Starting...
                </>
              ) : (
                <>
                  <MessageSquare className="h-4 w-4 mr-2" />
                  {chatStarted ? 'Chat Started' : 'Start Chat'}
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Chat Area - Full Screen */}
      <div className="flex-1 overflow-hidden m-6 mt-4">
        <SimulatorChat
          messages={messages}
          onSendMessage={handleSendMessage}
          isLoading={isChatLoading}
          disabled={!chatStarted}
          className="h-full"
        />
      </div>
      <MapVariablesModal
        isOpen={isMapVariablesModalOpen}
        variables={variables}
        onClose={() => setIsMapVariablesModalOpen(false)}
        onSave={(mappedVariables) => {
          handleStartChat(mappedVariables)
        }}
      />
    </div>
  )
}
