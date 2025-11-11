"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter, useParams, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Loader2, Edit3, MessageSquare, Save, Sparkles, Users, FileText, Play } from "lucide-react"
import { toast } from "sonner"
import { motion } from "framer-motion"
import { useOfferStore } from "@/src/stores/offer-store"
import { usePromptChat, briefKeys, usePrompt } from "@/src/features/ai/hooks"
import { useQueryClient } from "@tanstack/react-query"
import { invalidateQueries } from "@/lib/query-client"
import SimulatorChat from "@/components/offer/SimulatorChat"
import { MapVariablesModal } from "@/components/modals/MapVariablesModal"
import { OfferStepLayout } from "@/components/offer/OfferStepLayout"
import { ModernCard } from "@/components/offer/ModernCard"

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
  const [replyPromptId, setReplyPromptId] = useState<string | null>(null)
  const [messagePromptId, setMessagePromptId] = useState<string | null>(null)
  const [channelType] = useState<'LinkedIn' | 'Email'>('LinkedIn')
  const [chatStarted, setChatStarted] = useState(false)
  const [isMapVariablesModalOpen, setIsMapVariablesModalOpen] = useState(false)
  const [variables, setVariables] = useState<string[]>([])
  const [mappedVariables, setMappedVariables] = useState<Record<string, string> | undefined>()

  // Get recordId and prompt IDs from store
  useEffect(() => {
    const promptsStepData = useOfferStore.getState().steps.prompts
    const storedRecordId = promptsStepData.responseData?.recordId as string | undefined
    const promptIds = promptsStepData.responseData?.promptIds as { reply: string | null, message: string | null } | undefined
    
    if (storedRecordId) {
      setRecordId(storedRecordId)
    }
    
    if (promptIds) {
      setReplyPromptId(promptIds.reply)
      setMessagePromptId(promptIds.message)
    }
  }, [])
  
  // Fetch individual prompts by ID
  const { data: replyPromptData } = usePrompt(replyPromptId || '')
  const { data: messagePromptData } = usePrompt(messagePromptId || '')
  
  // Extract and combine variables from both prompts
  useEffect(() => {
    const allVariables: string[] = []
    
    // Extract variables from reply prompt
    if (replyPromptData?.variables && Array.isArray(replyPromptData.variables)) {
      console.log('🔍 Reply prompt variables:', replyPromptData.variables);
      allVariables.push(...replyPromptData.variables)
    }
    
    // Extract variables from message prompt
    if (messagePromptData?.variables && Array.isArray(messagePromptData.variables)) {
      console.log('🔍 Message prompt variables:', messagePromptData.variables);
      allVariables.push(...messagePromptData.variables)
    }
    
    // Get unique variables
    if (allVariables.length > 0) {
      const uniqueVariables = [...new Set(allVariables)]
      console.log('✅ Combined unique variables from both prompts:', uniqueVariables);
      setVariables(uniqueVariables)
    } else {
      console.log('⚠️ No variables found in prompts');
    }
  }, [replyPromptData, messagePromptData])

  // Initialize step in store
  useEffect(() => {
    setCurrentStep('simulator')
  }, [setCurrentStep])

  // Map chat history from API to ChatMessage format
  const mapChatHistoryToMessages = useCallback((chatHistory: { role: 'system' | 'user'; message: string }[]): ChatMessage[] => {
    return chatHistory.map((entry, index) => ({
      id: `${Date.now()}-${index}`,
      role: entry.role === 'system' ? 'assistant' : entry.role,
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
      const response = await chat({
        recordId,
        body: {
          channelType,
          userResponse: message,
          variablesToMap: mappedVariables
        }
      })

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
    console.log('🚀 Start Chat clicked. Variables:', variables);
    console.log('📊 Variables count:', variables.length);
    if (variables.length > 0) {
      console.log('✅ Opening MapVariablesModal');
      setIsMapVariablesModalOpen(true);
    } else {
      console.log('⚠️ No variables found, starting chat directly');
      handleStartChat();
    }
  };

  const handleEditPrompts = () => {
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

    markStepCompleted('simulator', {
      offerId: offerId,
      saved: true
    })

    invalidateQueries(queryClient, briefKeys.lists())
    
    router.push(`/campaigns/create/uploadLead/${campaignId}?offerId=${offerId}`)
    toast.success('Offer saved to campaign successfully!')
  }

  if (!offerId) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <h1 className="text-xl font-semibold text-red-600">Invalid Offer</h1>
          <p className="text-gray-600 mt-2">No Offer ID found. Please start from the beginning.</p>
        </div>
      </div>
    )
  }

  const steps = [
    { 
      id: 'icp', 
      label: 'ICP Form', 
      icon: Users,
      status: 'completed' as const
    },
    { 
      id: 'prompts', 
      label: 'AI Prompts', 
      icon: Sparkles,
      status: 'completed' as const
    },
    { 
      id: 'simulator', 
      label: 'Test & Simulate', 
      icon: FileText,
      status: 'current' as const
    },
  ]

  return (
    <>
      <OfferStepLayout
        steps={steps}
        currentStep={2}
        title={offerName || 'Test Your AI Configuration'}
        description="See your AI in action! Test how it responds to different scenarios before going live"
        backHref={`/campaigns/offer/${offerId}/prompts`}
        backLabel="Back to Prompts"
      >
        {/* Action Buttons */}
        <div className="flex flex-wrap gap-2 mb-6">
          <Button
            onClick={handleEditPrompts}
            variant="outline"
            className="h-10 px-4 rounded-lg border-2 hover:border-gray-400 transition-all font-medium"
          >
            <Edit3 className="h-4 w-4 mr-2" />
            Edit Prompts
          </Button>
          
          {searchParams.get('fromUploadLead') && searchParams.get('campaignId') && (
            <Button
              onClick={handleSaveToCampaign}
              variant="outline"
              className="h-10 px-4 rounded-lg border-2 border-green-200 text-green-700 hover:border-green-300 hover:bg-green-50 transition-all font-medium"
            >
              <Save className="h-4 w-4 mr-2" />
              Save to Campaign
            </Button>
          )}
          
          <Button
            onClick={handleInitiateChat}
            disabled={!recordId || isChatLoading || chatStarted}
            className="h-10 px-4 rounded-lg shadow-md hover:shadow-lg transition-all ml-auto font-medium"
          >
            {isChatLoading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Starting...
              </>
            ) : chatStarted ? (
              <>
                <MessageSquare className="h-4 w-4 mr-2" />
                Chat Started
              </>
            ) : (
              <>
                <Play className="h-4 w-4 mr-2" />
                Start Conversation
                {variables.length > 0 && (
                  <span className="ml-2 px-2 py-0.5 text-xs bg-white/20 rounded-full">
                    {variables.length} var{variables.length !== 1 ? 's' : ''}
                  </span>
                )}
              </>
            )}
          </Button>
        </div>

        {/* Chat Simulator */}
        <ModernCard className="overflow-hidden" gradient>
          {!chatStarted ? (
            <div className="p-8 text-center space-y-5">
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary shadow-md"
              >
                <MessageSquare className="h-8 w-8 text-white" />
              </motion.div>
              
              <div className="space-y-2 max-w-2xl mx-auto">
                <h2 className="text-2xl font-bold text-gray-900">
                  Ready to Test Your AI?
                </h2>
                <p className="text-base text-gray-600 leading-relaxed">
                  Click "Start Conversation" to see how your AI responds. 
                  Test different scenarios and refine your prompts until you're satisfied.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 max-w-xl mx-auto pt-4">
                {[
                  { icon: Sparkles, label: "AI-Powered", desc: "Natural conversations" },
                  { icon: MessageSquare, label: "Real-time", desc: "Instant responses" },
                  { icon: FileText, label: "Customizable", desc: "Edit prompts anytime" },
                ].map((feature, index) => (
                  <motion.div
                    key={feature.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 + index * 0.1 }}
                    className="p-3 flex items-center justify-center gap-2 rounded-lg bg-gradient-to-br from-white to-gray-50 border border-gray-200"
                  >
                    <feature.icon className="h-6 w-6 text-primary mb-2" />
                    <div className="flex flex-col items-start">
                    <p className="text-sm font-semibold text-gray-900">{feature.label}</p>
                    <p className="text-xs text-gray-600 mt-0.5">{feature.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-[600px] flex flex-col">
              <SimulatorChat
                messages={messages}
                onSendMessage={handleSendMessage}
                isLoading={isChatLoading}
                disabled={!chatStarted}
                className="flex-1"
              />
            </div>
          )}
        </ModernCard>
      </OfferStepLayout>

      <MapVariablesModal
        isOpen={isMapVariablesModalOpen}
        variables={variables}
        onClose={() => setIsMapVariablesModalOpen(false)}
        onSave={(mappedVariables) => {
          handleStartChat(mappedVariables)
        }}
      />
    </>
  )
}
