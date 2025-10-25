"use client"

import { useState, useEffect, useMemo } from "react"
import { useRouter, useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { ArrowLeft, ArrowRight, Loader2, CheckCircle, Play, Save, Target, MessageSquare, Zap, Reply } from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"
// Note: Using mock data for now - replace with actual API calls when backend is ready
import { useBriefPackStore } from "@/src/stores/brief-pack-store"
import { usePrompts } from "@/src/features/ai/hooks"
import { SimulatorChat, ICPSummaryPanel } from "@/components/brief-pack"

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
    markStepCompleted,
    isStepCompleted,
    setFormData: setStepFormData,
  } = useBriefPackStore()

  // Mock data for now - replace with actual API calls when backend is ready
  // Use useMemo to prevent infinite re-renders
  const briefPack = useMemo(() => ({ 
    id: briefPackId, 
    name: "Mock Brief Pack", 
    description: "Mock description",
    promptIds: { general: null, reply: null, message: null },
    icpSubmissionId: null,
    status: 'draft' as const,
    updatedAt: new Date().toISOString()
  }), [briefPackId])
  const isLoadingBriefPack = false

  // Get prompts for display
  const { data: generalPrompt } = usePrompts({ type: 'General' })
  const { data: replyPrompt } = usePrompts({ type: 'Reply' })
  const { data: messagePrompt } = usePrompts({ type: 'Message' })

  // State
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isApplyDialogOpen, setIsApplyDialogOpen] = useState(false)

  // Initialize step in store
  useEffect(() => {
    setCurrentStep('simulator')
  }, [setCurrentStep])

  const handleSendMessage = async (message: string) => {
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: message,
      timestamp: new Date().toISOString()
    }

    setMessages(prev => [...prev, userMessage])
    setIsLoading(true)

    try {
      // For now, use mock response since backend endpoint is pending
      // In the future, this would call the actual simulation endpoint
      const mockResponse = `This is a mock AI response based on your Brief Pack configuration. In a real implementation, this would use your ICP data and configured prompts to generate a personalized response to: "${message}"`
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1500))

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: mockResponse,
        timestamp: new Date().toISOString()
      }

      setMessages(prev => [...prev, assistantMessage])
    } catch (error) {
      console.error('Failed to simulate message:', error)
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "Sorry, there was an error generating the response. Please try again.",
        timestamp: new Date().toISOString(),
        error: true
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleApplyToCampaign = () => {
    // For now, just show a toast - future implementation will open campaign selection
    toast.info("Apply to Campaign feature coming soon!")
    setIsApplyDialogOpen(false)
  }

  const handleSaveAsTemplate = async () => {
    try {
      // Mock implementation - replace with actual API call when backend is ready
      console.log('Saving Brief Pack as template:', briefPackId)
      
      markStepCompleted('simulator', { completed: true })
      toast.success('Brief Pack saved as template!')
    } catch (error) {
      console.error('Failed to save Brief Pack:', error)
      toast.error('Failed to save Brief Pack')
    }
  }

  const handlePreviousStep = () => {
    router.push(`/campaigns/brief/${briefPackId}/prompts`)
  }

  // Validate brief pack ID
  if (!briefPackId) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <div className="text-center">
          <h1 className="text-xl font-semibold text-red-600">Invalid Brief Pack</h1>
          <p className="text-gray-600 mt-2">No Brief Pack ID found. Please start from the beginning.</p>
          <Link href="/campaigns/brief" className="mt-4 inline-block">
            <Button>Back to Brief Packs</Button>
          </Link>
        </div>
      </div>
    )
  }

  // Show loading while fetching brief pack
  if (isLoadingBriefPack) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (!briefPack) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <div className="text-center">
          <h1 className="text-xl font-semibold text-red-600">Brief Pack Not Found</h1>
          <p className="text-gray-600 mt-2">The requested Brief Pack could not be found.</p>
          <Link href="/campaigns/brief" className="mt-4 inline-block">
            <Button>Back to Brief Packs</Button>
          </Link>
        </div>
      </div>
    )
  }

  const promptTypes = [
    {
      key: 'general',
      label: 'General Instructions',
      icon: Zap,
      prompt: generalPrompt?.prompts?.find(p => p.id === briefPack.promptIds.general)
    },
    {
      key: 'reply',
      label: 'Reply Messages',
      icon: Reply,
      prompt: replyPrompt?.prompts?.find(p => p.id === briefPack.promptIds.reply)
    },
    {
      key: 'message',
      label: 'First Messages',
      icon: MessageSquare,
      prompt: messagePrompt?.prompts?.find(p => p.id === briefPack.promptIds.message)
    }
  ]

  return (
    <div className="w-full px-4">
      {/* Header */}
      <div className="mb-6">
        <Link href="/campaigns/brief" className="flex items-center text-sm text-gray-600 hover:text-gray-900 mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Brief Packs
        </Link>
        <p className="text-gray-600 mt-2">Step 3 of 3: Test your AI configuration in a real conversation</p>
      </div>

      {/* Progress */}
      <div className="mb-6">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>Step 3 of 3</span>
          <span>100%</span>
        </div>
        <Progress value={100} className="h-2 bg-gray-200" />
        <div className="flex justify-between mt-2 text-xs text-gray-500">
          <span className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-green-500"></div>
            ICP Form
          </span>
          <span className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-green-500"></div>
            Prompts
          </span>
          <span className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
            Simulator
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left Panel - ICP Summary & Prompts */}
        <div className="space-y-4">
          {/* ICP Summary */}
          <ICPSummaryPanel
            icpData={briefPack.icpSubmissionId ? { submittedAt: briefPack.updatedAt } : null}
            onEdit={() => router.push(`/campaigns/brief/${briefPackId}/icp`)}
          />

          {/* Active Prompts */}
          <Card>
            <CardHeader className="p-4">
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-yellow-600" />
                Active Prompts
              </CardTitle>
              <CardDescription>
                These prompts are currently being used for AI responses
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 space-y-4">
              {promptTypes.map((type) => (
                <div key={type.key} className="space-y-2">
                  <div className="flex items-center gap-2">
                    <type.icon className="h-4 w-4 text-gray-600" />
                    <span className="text-sm font-medium">{type.label}</span>
                    {type.prompt && (
                      <CheckCircle className="h-3 w-3 text-green-600" />
                    )}
                  </div>
                  {type.prompt ? (
                    <div className="text-xs text-gray-600 bg-gray-50 p-2 rounded border max-h-20 overflow-y-auto">
                      {type.prompt.prompt.substring(0, 100)}
                      {type.prompt.prompt.length > 100 && "..."}
                    </div>
                  ) : (
                    <div className="text-xs text-gray-400 italic">
                      No prompt configured
                    </div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Right Panel - Chat Simulator */}
        <div className="lg:col-span-2">
          <SimulatorChat
            messages={messages}
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
            className="h-[600px]"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-between pt-4">
        <Button 
          variant="outline"
          onClick={handlePreviousStep}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Previous
        </Button>
        
        <div className="flex gap-3">
          <Dialog open={isApplyDialogOpen} onOpenChange={setIsApplyDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Play className="mr-2 h-4 w-4" />
                Apply to Campaign
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Apply Brief Pack to Campaign</DialogTitle>
                <DialogDescription>
                  This feature will allow you to apply this Brief Pack to an existing campaign or create a new one.
                </DialogDescription>
              </DialogHeader>
              <div className="py-4">
                <p className="text-sm text-gray-600">
                  Coming soon! This will let you apply your Brief Pack configuration to campaigns.
                </p>
              </div>
              <div className="flex justify-end">
                <Button 
                  onClick={handleApplyToCampaign}
                  className="bg-yellow-500 hover:bg-yellow-600 text-white"
                >
                  Got it
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          <Button 
            onClick={handleSaveAsTemplate}
            className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700"
          >
            <Save className="mr-2 h-4 w-4" />
            Save as Template
          </Button>
        </div>
      </div>
    </div>
  )
}
