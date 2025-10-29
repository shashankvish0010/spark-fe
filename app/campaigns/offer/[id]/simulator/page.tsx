"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter, useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Loader2, Edit, ArrowLeft, MessageSquare } from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"
import { useOfferStore } from "@/src/stores/offer-store"
import { usePromptChat } from "@/src/features/ai/hooks"
import SimulatorChat from "@/components/offer/SimulatorChat"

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
  const offerId = params.id as string

  // Store
  const {
    name: offerName,
    setCurrentStep,
  } = useOfferStore()

  // Chat API hook
  const { mutateAsync: chat, isPending: isChatLoading } = usePromptChat()

  // State
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [recordId, setRecordId] = useState<string | null>(null)
  const [channelType] = useState<'LinkedIn' | 'Email'>('LinkedIn')
  const [chatStarted, setChatStarted] = useState(false)

  // Get recordId from store
  useEffect(() => {
    const promptsStepData = useOfferStore.getState().steps.prompts
    const storedRecordId = promptsStepData.responseData?.recordId as string | undefined
    if (storedRecordId) {
      setRecordId(storedRecordId)
    }
  }, [])

  // Initialize step in store
  useEffect(() => {
    setCurrentStep('simulator')
  }, [setCurrentStep])

  // Map chat history from API to ChatMessage format
  const mapChatHistoryToMessages = useCallback((chatHistory: { role: 'system' | 'user'; message: string }[]): ChatMessage[] => {
    return chatHistory.map((entry, index) => ({
      id: `${Date.now()}-${index}`,
      role: entry.role === 'system' ? 'assistant' : 'user',
      content: entry.message,
      timestamp: new Date().toISOString()
    }))
  }, [])

  const handleStartChat = useCallback(async () => {
    if (!recordId) {
      toast.error('Record ID not found. Please complete the prompts step first.')
      return
    }

    try {
      const response = await chat({
        recordId,
        body: { channelType }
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
          userResponse: message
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

  const handleEditPrompts = () => {
    router.push(`/campaigns/offer/${offerId}/prompts`)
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
            <Button
              onClick={handleStartChat}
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
    </div>
  )
}
