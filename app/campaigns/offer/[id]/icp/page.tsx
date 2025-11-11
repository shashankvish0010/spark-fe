"use client"

import { useState, useEffect, useMemo } from "react"
import { useRouter, useParams, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { FileText, CheckCircle2, Edit3, Sparkles, Users } from "lucide-react"
import { toast } from "sonner"
import { motion } from "framer-motion"
import { TypeformEmbed } from "@/components/TypeformEmbed"
import { useOfferStore } from "@/src/stores/offer-store"
import { useIcpSubmissions } from "@/src/features/icp/hooks"
import { OfferStepLayout } from "@/components/offer/OfferStepLayout"
import { ModernCard } from "@/components/offer/ModernCard"
import { StepNavigation } from "@/components/offer/StepNavigation"

export default function OfferICPPage() {
  const router = useRouter()
  const params = useParams()
  const searchParams = useSearchParams()
  const offerId = params.id as string

  // Store
  const {
    setCurrentStep,
    markStepCompleted,
    isStepCompleted,
    isEditMode,
  } = useOfferStore()

  // Mock data for now - replace with actual API calls when backend is ready
  const offer = useMemo(() => ({ 
    id: offerId, 
    name: "Mock Offer", 
    description: "Mock description",
    submissionId: null,
    icpSubmissionId: null
  }), [offerId])

  // Fetch ICP submissions for this offer when in edit mode
  const { data: icpSubmissionsData, isLoading: isLoadingIcpSubmissions } = useIcpSubmissions(
    isEditMode ? offerId : undefined
  )
  const icpSubmissions = Array.isArray(icpSubmissionsData) ? icpSubmissionsData : []

  const [isTypeformOpen, setIsTypeformOpen] = useState(false)
  const [isFormCompleted, setIsFormCompleted] = useState(false)
  const [formResponse, setFormResponse] = useState<any>(null)
  const [submissionId, setSubmissionId] = useState<string | null>(null)

  // Initialize step in store
  useEffect(() => {
    setCurrentStep('icp')
  }, [setCurrentStep])

  // Load saved data if step is completed or in edit mode
  useEffect(() => {
    if (isStepCompleted('icp') || isEditMode) {
      const stepData = useOfferStore.getState().steps.icp
      if (stepData.responseData?.submissionId) {
        setIsFormCompleted(true)
        setSubmissionId(stepData.responseData.submissionId)
        if (stepData.responseData.formResponse) {
          setFormResponse(stepData.responseData.formResponse)
        }
      } else if (isEditMode && icpSubmissions.length > 0 && !isLoadingIcpSubmissions) {
        const submission = icpSubmissions[0]
        setIsFormCompleted(true)
        setSubmissionId(submission.id)
        
        const formResponseData = {
          submissionId: submission.id,
          timestamp: submission.submittedAt || submission.createdAt,
          responses: submission.responses || []
        }
        setFormResponse(formResponseData)
        
        markStepCompleted('icp', {
          submissionId: submission.id,
          formResponse: formResponseData
        })
      }
    }
  }, [isStepCompleted, isEditMode, icpSubmissions, isLoadingIcpSubmissions, markStepCompleted])

  const handleStartICPForm = () => {
    setIsTypeformOpen(true)
  }

  const handleTypeformComplete = async (response: any) => {
    console.log('✅ Typeform completed with response:', response)
    
    setFormResponse(response)
    setIsFormCompleted(true)
    
    const submissionIdValue = response.submissionId || response.id || response.data?.id
    
    if (submissionIdValue) {
      setSubmissionId(submissionIdValue)
    }

    const replyPrompt = response.replyPrompt || response.data?.replyPrompt
    const messagePrompt = response.messagePrompt || response.data?.messagePrompt
    const fullResponse = response.data || response
    
    console.log('✅ Storing ICP data with prompts:', {
      submissionId: submissionIdValue,
      hasReplyPrompt: !!replyPrompt,
      hasMessagePrompt: !!messagePrompt
    })
    
    markStepCompleted('icp', { 
      submissionId: submissionIdValue || fullResponse.id, 
      formResponse: fullResponse,
      replyPrompt: replyPrompt,
      messagePrompt: messagePrompt,
      fullResponse: fullResponse
    })
    
    toast.success('ICP information saved successfully!')
  }

  const handleTypeformClose = () => {
    setIsTypeformOpen(false)
  }

  const handleNextStep = () => {
    if (!isFormCompleted) {
      toast.error('Please complete the ICP form before proceeding')
      return
    }

    const campaignId = searchParams.get('campaignId')
    const fromUploadLead = searchParams.get('fromUploadLead')
    
    let navUrl = `/campaigns/offer/${offerId}/prompts`
    if (campaignId && fromUploadLead) {
      navUrl += `?campaignId=${campaignId}&fromUploadLead=true`
    }

    router.push(navUrl)
  }

  const handleEditForm = () => {
    setIsTypeformOpen(true)
  }

  const handlePreviousStep = () => {
    router.push('/campaigns/offer')
  }

  // Check if campaign mode is enabled
  const campaignId = searchParams.get('campaignId')
  const fromUploadLead = searchParams.get('fromUploadLead')
  const isCampaignMode = !!(campaignId && fromUploadLead)

  // Validate offer ID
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
      status: 'current' as const
    },
    { 
      id: 'prompts', 
      label: 'AI Prompts', 
      icon: Sparkles,
      status: 'upcoming' as const
    },
    { 
      id: 'simulator', 
      label: 'Test & Simulate', 
      icon: FileText,
      status: 'upcoming' as const
    },
  ]

  return (
    <>
      <OfferStepLayout
        steps={steps}
        currentStep={0}
        title="Define Your Ideal Customer"
        description="Help us understand your target audience to create personalized, high-converting outreach campaigns"
        backHref="/campaigns/offer"
        backLabel="Back to Offers"
        disableBack={isCampaignMode}
      >
        <ModernCard gradient className="overflow-hidden">
          {isFormCompleted ? (
            <div className="p-8">
              {/* Success State */}
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="text-center space-y-5"
              >
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 shadow-md">
                  <CheckCircle2 className="h-8 w-8 text-white" />
                </div>
                
                <div className="space-y-2">
                  <h2 className="text-2xl font-bold bg-gradient-to-r from-green-700 to-emerald-600 bg-clip-text text-transparent">
                    {isEditMode ? "ICP Already Submitted" : "Great! Form Completed"}
                  </h2>
                  <p className="text-base text-gray-600 max-w-2xl mx-auto">
                    {isEditMode 
                      ? "This offer already has ICP information. You can review or update it anytime."
                      : "Your ideal customer profile has been saved. We'll use this to craft the perfect outreach strategy."
                    }
                  </p>
                  {formResponse && (
                    <p className="text-sm text-gray-500">
                      Last updated: {new Date(formResponse.timestamp).toLocaleDateString('en-US', { 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-4 max-w-3xl mx-auto">
                  {[
                    { label: "Target Audience", value: "Defined", icon: Users },
                    { label: "Pain Points", value: "Identified", icon: Sparkles },
                    { label: "Messaging", value: "Ready", icon: FileText },
                  ].map((item, index) => (
                    <motion.div
                      key={item.label}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 + index * 0.1 }}
                      className="p-3 rounded-lg bg-gradient-to-br from-white to-gray-50 border border-gray-200"
                    >
                      <item.icon className="h-5 w-5 text-green-600 mb-2" />
                      <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">{item.label}</p>
                      <p className="text-base font-semibold text-gray-900 mt-0.5">{item.value}</p>
                    </motion.div>
                  ))}
                </div>

                <Button
                  onClick={handleEditForm}
                  variant="outline"
                  className="h-10 px-6 rounded-lg border-2 hover:border-primary/30 hover:bg-primary/5 transition-all font-medium"
                >
                  <Edit3 className="h-4 w-4 mr-2" />
                  {isEditMode ? "Edit ICP Form" : "Update Responses"}
                </Button>
              </motion.div>
            </div>
          ) : (
            <div className="p-8">
              {/* Start Form State */}
              <div className="text-center space-y-6 max-w-2xl mx-auto">
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.5 }}
                  className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary shadow-md"
                >
                  <Users className="h-8 w-8 text-white" />
                </motion.div>

                <div className="space-y-3">
                  <h2 className="text-2xl font-bold text-gray-900">
                    Let's Get to Know Your Ideal Customer
                  </h2>
                  <p className="text-base text-gray-600 leading-relaxed">
                    Answer a few questions about your target audience. This helps us create 
                    personalized AI prompts that resonate with your prospects and drive conversions.
                  </p>
                </div>

                {/* Feature List */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-left pt-2">
                  {[
                    { title: "Personalized Outreach", desc: "Messages tailored to your audience" },
                    { title: "Higher Engagement", desc: "Content that resonates and converts" },
                    { title: "AI-Powered Insights", desc: "Smart recommendations based on your ICP" },
                    { title: "Quick Setup", desc: "Takes just 5 minutes to complete" },
                  ].map((feature, index) => (
                    <motion.div
                      key={feature.title}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2 + index * 0.1 }}
                      className="flex gap-3 p-3 rounded-lg bg-gradient-to-br from-white to-gray-50 border border-gray-200"
                    >
                      <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                        <CheckCircle2 className="h-4 w-4 text-white" />
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-gray-900">{feature.title}</h4>
                        <p className="text-xs text-gray-600 mt-0.5">{feature.desc}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <Button
                  onClick={handleStartICPForm}
                  className="w-full max-w-md h-11 rounded-lg shadow-md hover:shadow-lg transition-all font-medium"
                >
                  <FileText className="h-4 w-4 mr-2" />
                  Start ICP Form
                </Button>
              </div>
            </div>
          )}
        </ModernCard>

        <StepNavigation
          onPrevious={handlePreviousStep}
          onNext={handleNextStep}
          disablePrevious={isCampaignMode}
          disableNext={!isFormCompleted}
          previousLabel="Back to Offers"
        />
      </OfferStepLayout>

      {/* Typeform Embed */}
      <TypeformEmbed
        formUrl={`https://form.typeform.com/to/qNPl4rek?offerId=${offerId}`}
        campaignId={offerId}
        onFormComplete={handleTypeformComplete}
        onFormClose={handleTypeformClose}
        isOpen={isTypeformOpen}
        onOpenChange={setIsTypeformOpen}
        existingResponses={formResponse?.responses}
        submissionId={submissionId || undefined}
      />
    </>
  )
}
