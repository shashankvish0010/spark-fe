"use client"

import { useState, useEffect, useMemo } from "react"
import { useRouter, useParams, useSearchParams } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Loader2, CheckCircle2, MessageSquare, Reply, Users, Sparkles, FileText } from "lucide-react"
import { toast } from "sonner"
import { useCreatePrompt, useUpdatePrompt, useGetPromptsForOffer } from "@/src/features/ai/hooks"
import { useSyncOfferPrompts } from "@/src/features/ai/hooks"
import { useOfferStore } from "@/src/stores/offer-store"
import ModernPromptEditor from "@/components/offer/ModernPromptEditor"
import { OfferStepLayout } from "@/components/offer/OfferStepLayout"
import { StepNavigation } from "@/components/offer/StepNavigation"
import { cn } from "@/lib/utils"

export default function OfferPromptsPage() {
  const router = useRouter()
  const params = useParams()
  const searchParams = useSearchParams()
  const offerId = params.id as string

  // Store
  const {
    setCurrentStep,
    markStepCompleted,
    isStepCompleted,
    setFormData: setStepFormData,
    setOfferDetails,
    isEditMode,
  } = useOfferStore()

  const offer = useMemo(() => ({ 
    id: offerId, 
    name: "Mock Offer", 
    description: "Mock description",
    promptIds: { reply: null, message: null },
  }), [offerId])
  
  const createPromptMutation = useCreatePrompt()
  const updatePromptMutation = useUpdatePrompt()
  const syncOfferPromptsMutation = useSyncOfferPrompts()

  const {
    data: promptsData,
    isLoading: isLoadingPrompts,
  } = useGetPromptsForOffer(offerId, {
    enabled: isEditMode,
  });

  // Prompts state
  const [activeTab, setActiveTab] = useState<'reply' | 'message'>('reply')
  const [prompts, setPrompts] = useState({
    reply: "",
    message: ""
  })
  const [promptVariables, setPromptVariables] = useState<{
    reply: string[];
    message: string[];
  }>({
    reply: [],
    message: []
  })
  const [savedPromptIds, setSavedPromptIds] = useState({
    reply: offer?.promptIds.reply || null,
    message: offer?.promptIds.message || null
  })
  const [savingStates, setSavingStates] = useState({
    reply: false,
    message: false
  })
  const [savedStates, setSavedStates] = useState({
    reply: false,
    message: false
  })

  // Name modal state
  const [isNameModalOpen, setIsNameModalOpen] = useState(false)
  const [offerName, setOfferName] = useState("")
  const [webSearch, setWebSearch] = useState(false)
  const [isSyncing, setIsSyncing] = useState(false)

  // Initialize step in store
  useEffect(() => {
    setCurrentStep('prompts')
  }, [setCurrentStep])

  // Load existing prompts if available from store
  useEffect(() => {
    if (isEditMode && Array.isArray(promptsData)) {
      const replyPrompt: any = promptsData.find((p: any) => p.type === 'Reply');
      const messagePrompt: any = promptsData.find((p: any) => p.type === 'Message');

      setPrompts({
        reply: replyPrompt?.prompt || "",
        message: messagePrompt?.prompt || "",
      });

      setPromptVariables({
        reply: replyPrompt?.variables || [],
        message: messagePrompt?.variables || [],
      });

      const newSavedPromptIds = {
        reply: replyPrompt?.id || null,
        message: messagePrompt?.id || null,
      };
      setSavedPromptIds(newSavedPromptIds);

      setSavedStates({
        reply: !!newSavedPromptIds.reply,
        message: !!newSavedPromptIds.message
      });

      const savedPrompts = {
        reply: replyPrompt?.prompt || "",
        message: messagePrompt?.prompt || "",
      };
      const savedVariables = {
        reply: replyPrompt?.variables || [],
        message: messagePrompt?.variables || [],
      };
      
      // Check if there's an existing recordId from a previous sync
      const existingRecordId = useOfferStore.getState().steps.prompts.responseData?.recordId
      
      setStepFormData('prompts', {
        promptIds: newSavedPromptIds,
        prompts: savedPrompts,
        variables: savedVariables,
        ...(existingRecordId ? { recordId: existingRecordId } : {})
      });

      if (newSavedPromptIds.reply && newSavedPromptIds.message) {
        markStepCompleted('prompts', {
          promptIds: newSavedPromptIds,
          prompts: savedPrompts,
          variables: savedVariables,
          ...(existingRecordId ? { recordId: existingRecordId } : {})
        });
      }
    } else {
      const promptsStepData = useOfferStore.getState().steps.prompts
      const icpStepData = useOfferStore.getState().steps.icp
      
      if (promptsStepData.responseData) {
        if (promptsStepData.responseData.promptIds) {
          setSavedPromptIds(promptsStepData.responseData.promptIds)
        }
        if (promptsStepData.responseData.prompts) {
          setPrompts(promptsStepData.responseData.prompts)
          if (promptsStepData.responseData.variables) {
            setPromptVariables(promptsStepData.responseData.variables)
          }
          if (promptsStepData.responseData.promptIds) {
            setSavedStates({
              reply: !!promptsStepData.responseData.promptIds.reply,
              message: !!promptsStepData.responseData.promptIds.message
            })
          }
          return
        }
      }
      
      if (icpStepData.responseData) {
        const icpResponseData = icpStepData.responseData
        
        if (icpResponseData.replyPrompt || icpResponseData.messagePrompt) {
          const generatedPrompts = {
            reply: icpResponseData.replyPrompt || "",
            message: icpResponseData.messagePrompt || "",
          }
          
          if (generatedPrompts.reply || generatedPrompts.message) {
            setPrompts(generatedPrompts)
            console.log('✅ Loaded generated prompts from ICP submission:', generatedPrompts)
          }
        }
      }
    }
  }, [isEditMode, promptsData, setStepFormData, markStepCompleted])

  const handleSavePrompt = async (type: 'reply' | 'message', promptText?: string, variables?: string[]) => {
    const text = promptText || prompts[type]
    const vars = variables !== undefined ? variables : promptVariables[type]
    
    if (!text.trim()) {
      toast.error("Please enter a prompt before saving")
      return
    }

    setSavingStates(prev => ({ ...prev, [type]: true }))

    try {
      const promptData = {
        prompt: text,
        type: type === 'reply' ? 'Reply' : 'Message' as 'Reply' | 'Message',
        variables: vars || []
      }

      let response
      if (savedPromptIds[type]) {
        response = await updatePromptMutation.mutateAsync({
          id: savedPromptIds[type]!,
          data: promptData
        })
      } else {
        response = await createPromptMutation.mutateAsync(promptData)
      }

      const newSavedPromptIds = {
        ...savedPromptIds,
        [type]: response.data.id
      }
      setSavedPromptIds(newSavedPromptIds)

      if (vars !== undefined) {
        setPromptVariables(prev => ({
          ...prev,
          [type]: vars
        }))
      }

      const currentPrompts = { ...prompts }
      if (text !== prompts[type]) {
        setPrompts(prev => ({ ...prev, [type]: text }))
        currentPrompts[type] = text
      }
      
      const updatedVariables = vars !== undefined ? vars : promptVariables[type]
      const currentVariables = {
        ...promptVariables,
        [type]: updatedVariables
      }
      
      setStepFormData('prompts', {
        promptIds: newSavedPromptIds,
        prompts: currentPrompts,
        variables: currentVariables
      })

      console.log('Updating offer with prompt ID:', response.data.id)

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
    const allPromptsSaved = Object.values(savedPromptIds).every(id => id !== null)
    
    if (!allPromptsSaved) {
      toast.error("Please save all prompts before proceeding")
      return
    }

    const offerStore = useOfferStore.getState()
    const promptsStepData = offerStore.steps.prompts
    const existingRecordId = promptsStepData.responseData?.recordId as string | undefined
    const existingOfferName = offerStore.name

    // If we're in edit mode AND recordId already exists, skip sync entirely
    if (isEditMode && existingRecordId) {
      console.log('✅ Edit mode with existing recordId - skipping sync, navigating directly to simulator')
      
      // Update store with current variables before navigating
      markStepCompleted('prompts', { 
        promptIds: savedPromptIds,
        prompts: prompts,
        variables: promptVariables,
        recordId: existingRecordId
      })
      
      const currentCampaignId = searchParams.get('campaignId')
      const currentFromUploadLead = searchParams.get('fromUploadLead')
      let navUrl = `/campaigns/offer/${offerId}/simulator`
      if (currentCampaignId && currentFromUploadLead) {
        navUrl += `?campaignId=${currentCampaignId}&fromUploadLead=true`
      }

      toast.success('Navigating to simulator...')
      router.push(navUrl)
      return
    }

    // If recordId exists (not in edit mode or first time creation), use it
    if (existingRecordId) {
      console.log('✅ Existing recordId found - skipping sync')
      
      markStepCompleted('prompts', { 
        promptIds: savedPromptIds,
        prompts: prompts,
        variables: promptVariables,
        recordId: existingRecordId
      })
      
      const currentCampaignId = searchParams.get('campaignId')
      const currentFromUploadLead = searchParams.get('fromUploadLead')
      let navUrl = `/campaigns/offer/${offerId}/simulator`
      if (currentCampaignId && currentFromUploadLead) {
        navUrl += `?campaignId=${currentCampaignId}&fromUploadLead=true`
      }

      router.push(navUrl)
      return
    }

    // If in edit mode with existing offer name but no recordId, we need to sync
    if (isEditMode && existingOfferName) {
      console.log('⚙️ Edit mode without recordId - syncing prompts with existing offer')
      const icpStepData = offerStore.steps.icp
      const icpSubmissionFormId = icpStepData.responseData?.submissionId || icpStepData.responseData?.fullResponse?.id

      if (!icpSubmissionFormId) {
        toast.error("ICP submission ID not found. Please complete the ICP form first.")
        return
      }

      setIsSyncing(true)
      try {
        const syncResponse = await syncOfferPromptsMutation.mutateAsync({
          userPromptsIds: Object.values(savedPromptIds).filter(id => id !== null) as string[],
          name: existingOfferName,
          icpSubmissionFormId: icpSubmissionFormId,
          offerId: offerStore.offerId || undefined,
          webSearch: webSearch,
        })

        markStepCompleted('prompts', { 
          promptIds: savedPromptIds,
          prompts: prompts,
          variables: promptVariables,
          recordId: syncResponse.data.id
        })
        
        const currentCampaignId = searchParams.get('campaignId')
        const currentFromUploadLead = searchParams.get('fromUploadLead')
        let navUrl = `/campaigns/offer/${offerId}/simulator`
        if (currentCampaignId && currentFromUploadLead) {
          navUrl += `?campaignId=${currentCampaignId}&fromUploadLead=true`
        }

        toast.success('Prompts synced successfully!')
        router.push(navUrl)
      } catch (error) {
        console.error('Failed to sync prompts:', error)
        toast.error('Failed to sync prompts')
      } finally {
        setIsSyncing(false)
      }
    } else {
      // New offer without name - open name modal
      console.log('📝 New offer - opening name modal')
      setIsNameModalOpen(true)
    }
  }

  const handleNameModalSave = async () => {
    if (!offerName.trim()) {
      toast.error("Please enter a name for your Offer")
      return
    }

    const icpStepData = useOfferStore.getState().steps.icp
    const icpSubmissionFormId = icpStepData.responseData?.submissionId || icpStepData.responseData?.fullResponse?.id

    if (!icpSubmissionFormId) {
      toast.error("ICP submission ID not found. Please complete the ICP form first.")
      return
    }

    setIsSyncing(true)
    try {
      const offerStore = useOfferStore.getState()
      
      const syncResponse = await syncOfferPromptsMutation.mutateAsync({
        userPromptsIds: Object.values(savedPromptIds).filter(id => id !== null) as string[],
        name: offerName,
        icpSubmissionFormId: icpSubmissionFormId,
        offerId: isEditMode && offerStore.offerId ? offerStore.offerId : undefined,
        webSearch: webSearch
      })

      setOfferDetails(offerName, "")

      markStepCompleted('prompts', { 
        promptIds: savedPromptIds,
        prompts: prompts,
        recordId: syncResponse.data.id
      })
      
      const campaignId = searchParams.get('campaignId')
      const fromUploadLead = searchParams.get('fromUploadLead')
      
      let navUrl = `/campaigns/offer/${offerId}/simulator`
      if (campaignId && fromUploadLead) {
        navUrl += `?campaignId=${campaignId}&fromUploadLead=true`
      }

      setIsNameModalOpen(false)
      setWebSearch(false) // Reset for next time
      router.push(navUrl)
    } catch (error) {
      console.error('Failed to sync prompts:', error)
      toast.error('Failed to sync prompts')
    } finally {
      setIsSyncing(false)
    }
  }

  const handlePreviousStep = () => {
    router.push(`/campaigns/offer/${offerId}/icp`)
  }

  const campaignId = searchParams.get('campaignId')
  const fromUploadLead = searchParams.get('fromUploadLead')
  const isCampaignMode = !!(campaignId && fromUploadLead)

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

  if (!offer) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <h1 className="text-xl font-semibold text-red-600">Offer Not Found</h1>
          <p className="text-gray-600 mt-2">The requested Offer could not be found.</p>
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
      status: 'current' as const
    },
    { 
      id: 'simulator', 
      label: 'Test & Simulate', 
      icon: FileText,
      status: 'upcoming' as const
    },
  ]

  const promptTypes = [
    {
      key: 'reply' as const,
      label: 'Reply Messages',
      description: 'Configure how the AI should respond to incoming messages and replies from prospects',
      placeholder: 'Define how the AI should handle reply messages and responses...',
      icon: Reply,
    },
    {
      key: 'message' as const,
      label: 'First Messages',
      description: 'Set guidelines for generating initial outreach messages and personalization',
      placeholder: 'Define how first messages should be generated and personalized...',
      icon: MessageSquare,
    }
  ]

  return (
    <>
      <OfferStepLayout
        steps={steps}
        currentStep={1}
        title="Configure AI Prompts"
        description="Define how your AI should craft messages and respond to your prospects"
        backHref={`/campaigns/offer/${offerId}/icp`}
        backLabel="Back to ICP"
      >
        {/* Tab Switcher */}
        <div className="mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {promptTypes.map((type) => {
              const Icon = type.icon
              const isActive = activeTab === type.key
              const isSaved = savedStates[type.key]

              return (
                <motion.button
                  key={type.key}
                  onClick={() => setActiveTab(type.key)}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  className={cn(
                    "relative p-4 rounded-lg border-2 text-left transition-all duration-200",
                    isActive 
                      ? "bg-primary/5 border-primary/30 shadow-md" 
                      : "bg-white border-gray-200 hover:border-primary/20 hover:shadow-sm"
                  )}
                >
                  <div className="flex items-start gap-3">
                    <div className={cn(
                      "flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center transition-all",
                      isActive 
                        ? "bg-primary" 
                        : "bg-gray-100"
                    )}>
                      <Icon className={cn("h-5 w-5", isActive ? "text-white" : "text-gray-600")} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <h3 className={cn(
                          "text-base font-semibold",
                          isActive ? "text-primary" : "text-gray-900"
                        )}>
                          {type.label}
                        </h3>
                        {isSaved && (
                          <CheckCircle2 className="h-4 w-4 text-green-600 flex-shrink-0" />
                        )}
                      </div>
                      <p className={cn(
                        "text-sm line-clamp-2",
                        isActive ? "text-primary/80" : "text-gray-600"
                      )}>
                        {type.description}
                      </p>
                    </div>
                  </div>
                  {isActive && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute inset-0 border-2 border-primary/40 rounded-lg pointer-events-none"
                      transition={{ type: "spring", bounce: 0.15, duration: 0.5 }}
                    />
                  )}
                </motion.button>
              )
            })}
          </div>
        </div>

        {/* Prompt Editor */}
        <AnimatePresence mode="wait">
          {promptTypes.map((type) => 
            activeTab === type.key && (
              <motion.div
                key={type.key}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <ModernPromptEditor
                  label={type.label}
                  description={type.description}
                  placeholder={type.placeholder}
                  value={prompts[type.key]}
                  onChange={(value) => setPrompts(prev => ({ ...prev, [type.key]: value }))}
                  onSave={async (value, variables) => {
                    await handleSavePrompt(type.key, value, variables)
                  }}
                  isLoading={savingStates[type.key]}
                  isSaved={savedStates[type.key]}
                  variables={promptVariables[type.key]}
                />
              </motion.div>
            )
          )}
        </AnimatePresence>

        <StepNavigation
          onPrevious={handlePreviousStep}
          onNext={handleNextStep}
          disableNext={!Object.values(savedPromptIds).every(id => id !== null)}
          loadingNext={isSyncing}
          previousLabel="Back to ICP"
        />
      </OfferStepLayout>

      {/* Name Modal */}
      <Dialog open={isNameModalOpen} onOpenChange={(open) => {
        setIsNameModalOpen(open)
        if (!open) {
          // Reset webSearch when modal closes without saving
          setWebSearch(false)
        }
      }}>
        <DialogContent className="sm:max-w-md rounded-lg">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Name Your Offer</DialogTitle>
            <DialogDescription className="text-sm">
              Give your Offer a memorable name before proceeding to test it.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label htmlFor="offerName" className="text-sm font-medium">
                Offer Name *
              </Label>
              <Input
                id="offerName"
                placeholder="e.g., Enterprise SaaS Outreach"
                value={offerName}
                onChange={(e) => setOfferName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !isSyncing) {
                    handleNameModalSave()
                  }
                }}
                className="h-10 rounded-lg border-2 focus:border-primary/40"
              />
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border border-gray-200 bg-gray-50">
              <div className="space-y-0.5">
                <Label htmlFor="webSearch" className="text-sm font-medium">
                  Enable Web Search
                </Label>
                <p className="text-xs text-gray-500">
                  Allow AI to search the web for additional context when generating responses
                </p>
              </div>
              <Switch
                id="webSearch"
                checked={webSearch}
                onCheckedChange={setWebSearch}
                disabled={isSyncing}
              />
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setIsNameModalOpen(false)}
                disabled={isSyncing}
                className="flex-1 h-10 rounded-lg border-2 font-medium"
              >
                Cancel
              </Button>
              <Button
                onClick={handleNameModalSave}
                disabled={isSyncing || !offerName.trim()}
                className="flex-1 h-10 rounded-lg shadow-md font-medium"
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
    </>
  )
}
