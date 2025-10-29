"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter, useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Loader2, Edit, ArrowLeft, MessageSquare } from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"
import { useBriefPackStore } from "@/src/stores/brief-pack-store"
import { usePromptChat } from "@/src/features/ai/hooks"
import SimulatorChat from "@/components/brief-pack/SimulatorChat"

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  error?: boolean;
}

export default function BriefPackSimulatorPage() {
  const router = useRouter()
  const params = useParams()
  const briefPackId = params.id as string

  // Store
  const {
    setCurrentStep,
  } = useBriefPackStore()

  // Chat API hook
  const { mutateAsync: chat, isPending: isChatLoading } = usePromptChat()

  // State
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [recordId, setRecordId] = useState<string | null>(null)
  const [channelType, setChannelType] = useState<'LinkedIn' | 'Email'>('LinkedIn')
  const [chatStarted, setChatStarted] = useState(false)

  // Get recordId from store
  useEffect(() => {
    const promptsStepData = useBriefPackStore.getState().steps.prompts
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
    router.push(`/campaigns/brief/${briefPackId}/prompts`)
  }

  const handleChannelTypeChange = (newChannelType: 'LinkedIn' | 'Email') => {
    // Reset chat if channel type changes after chat has started
    if (chatStarted) {
      setMessages([])
      setChatStarted(false)
      toast.info(`Channel type changed to ${newChannelType}. Please start a new chat.`)
    }
    setChannelType(newChannelType)
  }

  // Validate brief pack ID
  if (!briefPackId) {
    return (
      <div className="max-w-2xl mx-auto p-8">
        <div className="text-center space-y-4">
          <h1 className="text-xl font-semibold text-red-600">Invalid Brief Pack</h1>
          <p className="text-gray-600">No Brief Pack ID found. Please start from the beginning.</p>
          <Link href="/campaigns/brief" className="inline-block">
            <Button>Back to Brief Packs</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <div className="p-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center justify-start">
            <Link href="/campaigns/brief">
              <Button variant="ghost" size="sm" className="hover:bg-gray-100">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </Link>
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
              className="yellow-button"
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
      <div className="flex-1 overflow-hidden p-6">
        <SimulatorChat
          messages={messages}
          onSendMessage={handleSendMessage}
          isLoading={isChatLoading}
          disabled={!chatStarted}
          channelType={channelType}
          onChannelTypeChange={handleChannelTypeChange}
          className="h-full"
        />
      </div>
    </div>
  )
}
