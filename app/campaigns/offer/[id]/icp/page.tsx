"use client"

import { useState, useEffect, useMemo } from "react"
import { useRouter, useParams, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { ArrowLeft, ArrowRight, Loader2, CheckCircle, ExternalLink } from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"
import { TypeformEmbed } from "@/components/TypeformEmbed"
import { useOfferStore } from "@/src/stores/offer-store"
import { useIcpSubmissions } from "@/src/features/icp/hooks"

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
    setFormData: setStepFormData,
    markStepChanged,
    isEditMode,
  } = useOfferStore()

  // Mock data for now - replace with actual API calls when backend is ready
  // Use useMemo to prevent infinite re-renders
  const offer = useMemo(() => ({ 
    id: offerId, 
    name: "Mock Offer", 
    description: "Mock description",
    submissionId: null,
    icpSubmissionId: null
  }), [offerId])
  const isLoadingOffer = false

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
        // If in edit mode and we have ICP submissions from API but not in store, load the first one
        const submission = icpSubmissions[0]
        setIsFormCompleted(true)
        setSubmissionId(submission.id)
        
        // Convert submission to form response format
        const formResponseData = {
          submissionId: submission.id,
          timestamp: submission.submittedAt || submission.createdAt,
          responses: submission.responses || []
        }
        setFormResponse(formResponseData)
        
        // Save to store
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
    
    // Extract submission ID - CustomForm passes submissionId directly, or it might be in response.id or response.data?.id
    const submissionIdValue = response.submissionId || response.id || response.data?.id
    
    if (submissionIdValue) {
      setSubmissionId(submissionIdValue)
    }

    // CustomForm already extracts prompts from API response and passes them directly
    // So we can use response.generalPrompt, response.replyPrompt, response.messagePrompt
    // Also handle nested structure: response.data.generalPrompt if needed
    const generalPrompt = response.generalPrompt || response.data?.generalPrompt
    const replyPrompt = response.replyPrompt || response.data?.replyPrompt
    const messagePrompt = response.messagePrompt || response.data?.messagePrompt
    
    // Get full response data (for storing all the ICP submission details)
    const fullResponse = response.data || response
    
    console.log('✅ Storing ICP data with prompts:', {
      submissionId: submissionIdValue,
      hasGeneralPrompt: !!generalPrompt,
      hasReplyPrompt: !!replyPrompt,
      hasMessagePrompt: !!messagePrompt
    })
    
    markStepCompleted('icp', { 
      submissionId: submissionIdValue || fullResponse.id, 
      formResponse: fullResponse,
      // Include generated prompts - these come directly from CustomForm callback
      generalPrompt: generalPrompt,
      replyPrompt: replyPrompt,
      messagePrompt: messagePrompt,
      // Include full response for reference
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

    // Preserve query parameters when navigating to prompts step
    const campaignId = searchParams.get('campaignId')
    const fromUploadLead = searchParams.get('fromUploadLead')
    
    let navUrl = `/campaigns/offer/${offerId}/prompts`
    if (campaignId && fromUploadLead) {
      navUrl += `?campaignId=${campaignId}&fromUploadLead=true`
    }

    // Navigate to prompts step (step is already marked as completed in handleTypeformComplete)
    router.push(navUrl)
  }

  const handleEditForm = () => {
    setIsTypeformOpen(true)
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

  // Show loading while fetching offer
  if (isLoadingOffer) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (!offer) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <div className="text-center">
          <h1 className="text-xl font-semibold text-red-600">Offer Not Found</h1>
          <p className="text-gray-600 mt-2">The requested Offer could not be found.</p>
          <Link href="/campaigns/offer" className="mt-4 inline-block">
            <Button>Back to Offers</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full px-4">
      {/* Header */}
      <div className="mb-6">
        <Link href="/campaigns/offer" className="flex items-center text-sm text-gray-600 hover:text-gray-900 mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Offers
        </Link>
      </div>

      {/* Progress */}
      <div className="mb-6">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span className="text-gray-600 font-medium text-md mt-2">Step 1 of 3 : Tell us about your ideal customer profile</span>
          <span>33%</span>
        </div>
        <Progress value={33} className="h-2 bg-gray-200" />
        <div className="flex justify-between mt-2 text-xs text-gray-500">
          <span className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
            ICP Form
          </span>
          <span className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-gray-300"></div>
            Prompts
          </span>
          <span className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-gray-300"></div>
            Simulator
          </span>
        </div>
      </div>

      {/* Content */}
      <Card>
        <CardHeader className="p-4">
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-yellow-600" />
            Ideal Customer Profile (ICP)
          </CardTitle>
          <CardDescription>
            Help us understand your target audience to optimize your campaign messaging and targeting.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-4 space-y-4">
          {isFormCompleted ? (
            <div className="text-center space-y-4">
              <CheckCircle className="h-12 w-12 text-green-600 mx-auto" />
              <div>
                <h3 className="text-lg font-medium text-green-900">
                  {isEditMode ? "Previously Submitted" : "Form Completed!"}
                </h3>
                <p className="text-sm text-gray-600">
                  {isEditMode 
                    ? "This offer already has ICP information. You can edit it below."
                    : "Thank you for providing your ICP information."
                  }
                </p>
                {formResponse && (
                  <p className="text-xs text-gray-500 mt-2">
                    Submitted on: {new Date(formResponse.timestamp).toLocaleDateString()}
                  </p>
                )}
              </div>
              <div className="flex gap-3">
                <Button 
                  onClick={handleEditForm}
                  variant="outline"
                  className="flex-1"
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  {isEditMode ? "Edit ICP Form" : "Edit Responses"}
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="text-center space-y-2">
                <p className="text-xl text-gray-600">
                  Tell us about your ideal customer profile to help us optimize your campaign messaging and targeting.
                </p>
                <p className="text-base text-gray-500">
                  This information will help us create more personalized outreach sequences.
                </p>
              </div>
              
              <Button 
                onClick={handleStartICPForm}
                size="lg"
                className="w-full yellow-button"
              >
                <ExternalLink className="h-4 w-4 mr-2" />
                Start ICP Form
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between pt-4">
        <Button 
          variant="outline"
          onClick={() => router.push('/campaigns/offer')}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Offers
        </Button>
        
        <Button 
          onClick={handleNextStep}
          disabled={!isFormCompleted}
          className="min-w-[120px] bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white shadow-sm disabled:opacity-50"
        >
          Next Step
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>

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
    </div>
  )
}

