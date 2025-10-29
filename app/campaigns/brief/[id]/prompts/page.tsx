"use client"

import { useState, useEffect, useMemo } from "react"
import { useRouter, useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowLeft, ArrowRight, Loader2, CheckCircle, Save, MessageSquare, Reply, Zap } from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"
// Note: Using mock data for now - replace with actual API calls when backend is ready
import { useCreatePrompt, useUpdatePrompt, usePrompts } from "@/src/features/ai/hooks"
import { useSyncOfferPrompts } from "@/src/features/ai/hooks"
import { useBriefPackStore } from "@/src/stores/brief-pack-store"
import { PromptEditor } from "@/components/brief-pack"

export default function BriefPackPromptsPage() {
  const router = useRouter()
  const params = useParams()
  const briefPackId = params.id as string

  // Store
  const {
    setCurrentStep,
    markStepCompleted,
    isStepCompleted,
    setFormData: setStepFormData,
    markStepChanged,
    setBriefPackDetails,
    isEditMode,
  } = useBriefPackStore()

  // Mock data for now - replace with actual API calls when backend is ready
  // Use useMemo to prevent infinite re-renders
  const briefPack = useMemo(() => ({ 
    id: briefPackId, 
    name: "Mock Brief Pack", 
    description: "Mock description",
    promptIds: { general: null, reply: null, message: null },
    icpSubmissionId: null
  }), [briefPackId])
  const isLoadingBriefPack = false
  const createPromptMutation = useCreatePrompt()
  const updatePromptMutation = useUpdatePrompt()
  const syncOfferPromptsMutation = useSyncOfferPrompts()

  // Prompts state
  const [prompts, setPrompts] = useState({
    general: "",
    reply: "",
    message: ""
  })
  const [savedPromptIds, setSavedPromptIds] = useState({
    general: briefPack?.promptIds.general || null,
    reply: briefPack?.promptIds.reply || null,
    message: briefPack?.promptIds.message || null
  })
  const [savingStates, setSavingStates] = useState({
    general: false,
    reply: false,
    message: false
  })
  const [savedStates, setSavedStates] = useState({
    general: false,
    reply: false,
    message: false
  })

  // Name modal state
  const [isNameModalOpen, setIsNameModalOpen] = useState(false)
  const [briefPackName, setBriefPackName] = useState("")
  const [isSyncing, setIsSyncing] = useState(false)

  // Initialize step in store
  useEffect(() => {
    setCurrentStep('prompts')
  }, [setCurrentStep])

  // Load existing prompts if available from store
  useEffect(() => {
    const promptsStepData = useBriefPackStore.getState().steps.prompts
    const icpStepData = useBriefPackStore.getState().steps.icp
    
    // Priority 1: Check if prompts are already saved in prompts step data
    if (promptsStepData.responseData) {
      // Load saved prompt IDs
      if (promptsStepData.responseData.promptIds) {
        setSavedPromptIds(promptsStepData.responseData.promptIds)
      }
      // Load saved prompt text content
      if (promptsStepData.responseData.prompts) {
        setPrompts(promptsStepData.responseData.prompts)
        // Mark prompts as saved if they exist
        if (promptsStepData.responseData.promptIds) {
          setSavedStates({
            general: !!promptsStepData.responseData.promptIds.general,
            reply: !!promptsStepData.responseData.promptIds.reply,
            message: !!promptsStepData.responseData.promptIds.message
          })
        }
        return // Exit early if prompts are already loaded
      }
    }
    
    // Priority 2: Check ICP step data for prompts from form submission
    // Check both responseData.formResponse and formData for compatibility
    const icpFormResponse = icpStepData?.responseData?.formResponse || icpStepData?.formData?.formResponse || icpStepData?.formData
    
    if (icpFormResponse) {
      // Extract prompts from ICP form response
      const icpGeneralPrompt = icpFormResponse.generalPrompt
      const icpReplyPrompt = icpFormResponse.replyPrompt
      const icpMessagePrompt = icpFormResponse.messagePrompt
      
      const hasIcpPrompts = icpGeneralPrompt || icpReplyPrompt || icpMessagePrompt
      
      if (hasIcpPrompts) {
        console.log('📝 Loading prompts from ICP form submission:', {
          hasGeneralPrompt: !!icpGeneralPrompt,
          hasReplyPrompt: !!icpReplyPrompt,
          hasMessagePrompt: !!icpMessagePrompt,
          generalPromptLength: icpGeneralPrompt?.length || 0,
          replyPromptLength: icpReplyPrompt?.length || 0,
          messagePromptLength: icpMessagePrompt?.length || 0
        })
        
        // Map ICP prompts to prompt state (only if not already set)
        setPrompts(prev => ({
          general: prev.general || icpGeneralPrompt || "",
          reply: prev.reply || icpReplyPrompt || "",
          message: prev.message || icpMessagePrompt || ""
        }))
      }
    }
  }, [])

  // Load existing prompts in edit mode
  useEffect(() => {
    if (isEditMode) {
      const promptsStepData = useBriefPackStore.getState().steps.prompts
      const icpStepData = useBriefPackStore.getState().steps.icp
      
      if (promptsStepData.responseData?.promptIds && Array.isArray(promptsStepData.responseData.promptIds)) {
        // Map existing prompt IDs to the three prompt types
        const existingPromptIds = promptsStepData.responseData.promptIds
        const newSavedPromptIds = {
          general: existingPromptIds[0] || null,
          reply: existingPromptIds[1] || null,
          message: existingPromptIds[2] || null
        }
        setSavedPromptIds(newSavedPromptIds)
        
        // Mark prompts as saved if they exist
        setSavedStates({
          general: !!newSavedPromptIds.general,
          reply: !!newSavedPromptIds.reply,
          message: !!newSavedPromptIds.message
        })
      }
      
      // If prompts text is not loaded from prompts step, try loading from ICP step
      if (!promptsStepData.responseData?.prompts) {
        const icpFormResponse = icpStepData?.responseData?.formResponse || icpStepData?.formData?.formResponse || icpStepData?.formData
        
        if (icpFormResponse) {
          const icpGeneralPrompt = icpFormResponse.generalPrompt
          const icpReplyPrompt = icpFormResponse.replyPrompt
          const icpMessagePrompt = icpFormResponse.messagePrompt
          
          const hasIcpPrompts = icpGeneralPrompt || icpReplyPrompt || icpMessagePrompt
          
          if (hasIcpPrompts) {
            console.log('📝 Loading prompts from ICP form submission (edit mode):', {
              hasGeneralPrompt: !!icpGeneralPrompt,
              hasReplyPrompt: !!icpReplyPrompt,
              hasMessagePrompt: !!icpMessagePrompt
            })
            
            // Map ICP prompts to prompt state
            setPrompts(prev => ({
              general: prev.general || icpGeneralPrompt || "",
              reply: prev.reply || icpReplyPrompt || "",
              message: prev.message || icpMessagePrompt || ""
            }))
          }
        }
      }
    }
  }, [isEditMode])

  const handleSavePrompt = async (type: 'general' | 'reply' | 'message') => {
    const promptText = prompts[type]
    if (!promptText.trim()) {
      toast.error("Please enter a prompt before saving")
      return
    }

    setSavingStates(prev => ({ ...prev, [type]: true }))

    try {
      const promptData = {
        prompt: promptText,
        type: type === 'general' ? 'General' : type === 'reply' ? 'Reply' : 'Message' as 'General' | 'Reply' | 'Message'
      }

      let response
      if (savedPromptIds[type]) {
        // Update existing prompt
        response = await updatePromptMutation.mutateAsync({
          id: savedPromptIds[type]!,
          data: promptData
        })
      } else {
        // Create new prompt
        response = await createPromptMutation.mutateAsync(promptData)
      }

      // Update saved prompt ID
      const newSavedPromptIds = {
        ...savedPromptIds,
        [type]: response.data.id
      }
      setSavedPromptIds(newSavedPromptIds)

      // Save prompt data to store
      const currentPrompts = { ...prompts }
      setStepFormData('prompts', {
        promptIds: newSavedPromptIds,
        prompts: currentPrompts
      })

      // Mock implementation - replace with actual API call when backend is ready
      console.log('Updating brief pack with prompt ID:', response.data.id)

      setSavedStates(prev => ({ ...prev, [type]: true }))
      toast.success(`${type.charAt(0).toUpperCase() + type.slice(1)} prompt saved successfully!`)
    } catch (error) {
      console.error(`Failed to save ${type} prompt:`, error)
      toast.error(`Failed to save ${type} prompt`)
    } finally {
      setSavingStates(prev => ({ ...prev, [type]: false }))
    }
  }

  const handleNextStep = async () => {
    // Check if all prompts are saved
    const allPromptsSaved = Object.values(savedPromptIds).every(id => id !== null)
    
    if (!allPromptsSaved) {
      toast.error("Please save all prompts before proceeding")
      return
    }

    // Open name modal
    setIsNameModalOpen(true)
  }

  const handleNameModalSave = async () => {
    if (!briefPackName.trim()) {
      toast.error("Please enter a name for your Brief Pack")
      return
    }

    setIsSyncing(true)
    try {
      // Get ICP submission ID from store
      const icpStepData = useBriefPackStore.getState().steps.icp
      const icpSubmissionId = icpStepData.responseData?.submissionId

      if (!icpSubmissionId) {
        toast.error("ICP submission not found. Please complete the ICP step first.")
        return
      }

      // Sync prompts with ICP submission
      const syncResponse = await syncOfferPromptsMutation.mutateAsync({
        icpSubmissionFormId: icpSubmissionId,
        userPromptsIds: Object.values(savedPromptIds).filter(id => id !== null) as string[],
        name: briefPackName
      })

      // Save name to store
      setBriefPackDetails(briefPackName, "")

      // Mark step as completed with full prompt data including recordId from sync response
      markStepCompleted('prompts', { 
        promptIds: savedPromptIds,
        prompts: prompts,
        recordId: syncResponse.data.id // Store recordId for use in simulator
      })
      
      // Close modal and navigate to simulator step
      setIsNameModalOpen(false)
      router.push(`/campaigns/brief/${briefPackId}/simulator`)
    } catch (error) {
      console.error('Failed to sync prompts:', error)
      toast.error('Failed to sync prompts')
    } finally {
      setIsSyncing(false)
    }
  }

  const handlePreviousStep = () => {
    router.push(`/campaigns/brief/${briefPackId}/icp`)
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
      key: 'general' as const,
      label: 'General Instructions',
      description: 'Define general agentic behavior and instructions for the AI system',
      placeholder: 'Enter general instructions for how the AI should behave and respond...',
      icon: Zap,
      variables: ['{{firstName}}', '{{lastName}}', '{{company}}', '{{title}}', '{{industry}}']
    },
    {
      key: 'reply' as const,
      label: 'Reply Messages',
      description: 'Configure how the AI should respond to incoming messages and replies',
      placeholder: 'Define how the AI should handle reply messages and responses...',
      icon: Reply,
      variables: ['{{firstName}}', '{{lastName}}', '{{company}}', '{{message}}', '{{context}}']
    },
    {
      key: 'message' as const,
      label: 'First Messages',
      description: 'Set guidelines for generating initial outreach messages and personalization',
      placeholder: 'Define how first messages should be generated and personalized...',
      icon: MessageSquare,
      variables: ['{{firstName}}', '{{lastName}}', '{{company}}', '{{title}}', '{{industry}}', '{{recentActivity}}']
    }
  ]

  return (
    <div className="w-full px-4">
      {/* Header */}
      <div className="mb-4">
        <Link href="/campaigns/brief" className="flex items-center text-sm text-gray-600 hover:text-gray-900 mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Brief Packs
        </Link>
      </div>

      {/* Progress */}
      <div className="mb-4">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span className="text-gray-600 font-medium text-md mt-2">Step 2 of 3 : Configure AI prompts for different scenarios</span>
          <span>67%</span>
        </div>
        <Progress value={67} className="h-2 bg-gray-200" />
        <div className="flex justify-between mt-2 text-xs text-gray-500">
          <span className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-green-500"></div>
            ICP Form
          </span>
          <span className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
            Prompts
          </span>
          <span className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-gray-300"></div>
            Simulator
          </span>
        </div>
      </div>

      {/* Content */}
      <Tabs defaultValue="general" className="w-full">
        <TabsList className="grid w-full grid-cols-3 bg-gray-100">
          {promptTypes.map((type) => (
            <TabsTrigger 
              key={type.key} 
              value={type.key} 
              className="flex items-center gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-yellow-500 data-[state=active]:to-yellow-600 data-[state=active]:text-white data-[state=active]:shadow-sm"
            >
              <type.icon className="h-4 w-4" />
              {type.label}
              {savedStates[type.key] && (
                <CheckCircle className="h-3 w-3 text-green-600" />
              )}
            </TabsTrigger>
          ))}
        </TabsList>

        {promptTypes.map((type) => (
          <TabsContent key={type.key} value={type.key} className="mt-4">
            <PromptEditor
              label={type.label}
              description={type.description}
              placeholder={type.placeholder}
              value={prompts[type.key]}
              onChange={(value) => setPrompts(prev => ({ ...prev, [type.key]: value }))}
              onSave={() => handleSavePrompt(type.key)}
              isLoading={savingStates[type.key]}
              isSaved={savedStates[type.key]}
              variables={type.variables}
            />
          </TabsContent>
        ))}
      </Tabs>

      {/* Navigation */}
      <div className="flex justify-between pt-4">
        <Button 
          variant="outline"
          onClick={handlePreviousStep}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Previous
        </Button>
        
        <Button 
          onClick={handleNextStep}
          disabled={!Object.values(savedPromptIds).every(id => id !== null)}
          className="min-w-[120px] bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white shadow-sm disabled:opacity-50"
        >
          Next Step
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>

      {/* Name Modal */}
      <Dialog open={isNameModalOpen} onOpenChange={setIsNameModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Name Your Brief Pack</DialogTitle>
            <DialogDescription>
              Give your Brief Pack a name before proceeding to the simulator.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="briefPackName">Name *</Label>
              <Input
                id="briefPackName"
                placeholder="Enter Brief Pack name"
                value={briefPackName}
                onChange={(e) => setBriefPackName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !isSyncing) {
                    handleNameModalSave()
                  }
                }}
              />
            </div>
            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setIsNameModalOpen(false)}
                disabled={isSyncing}
              >
                Cancel
              </Button>
              <Button
                onClick={handleNameModalSave}
                disabled={isSyncing || !briefPackName.trim()}
                className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white shadow-sm disabled:opacity-50"
              >
                {isSyncing ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Syncing...
                  </>
                ) : (
                  'Save & Continue'
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
