"use client"

import { useState, useEffect, useMemo } from "react"
import { useRouter, useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { ArrowLeft, ArrowRight, Loader2, CheckCircle, ExternalLink } from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"
import { TypeformEmbed } from "@/components/TypeformEmbed"
// Note: Using mock data for now - replace with actual API calls when backend is ready
import { useBriefPackStore } from "@/src/stores/brief-pack-store"

export default function BriefPackICPPage() {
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
    isEditMode,
  } = useBriefPackStore()

  // Mock data for now - replace with actual API calls when backend is ready
  // Use useMemo to prevent infinite re-renders
  const briefPack = useMemo(() => ({ 
    id: briefPackId, 
    name: "Mock Brief Pack", 
    description: "Mock description",
    submissionId: null,
    icpSubmissionId: null
  }), [briefPackId])
  const isLoadingBriefPack = false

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
      const stepData = useBriefPackStore.getState().steps.icp
      if (stepData.responseData?.submissionId) {
        setIsFormCompleted(true)
        setSubmissionId(stepData.responseData.submissionId)
        if (stepData.responseData.formResponse) {
          setFormResponse(stepData.responseData.formResponse)
        }
      }
    }
  }, [isStepCompleted, isEditMode])

  const handleStartICPForm = () => {
    setIsTypeformOpen(true)
  }

  const handleTypeformComplete = async (response: any) => {
    console.log('✅ Typeform completed with response:', response)
    
    setFormResponse(response)
    setIsFormCompleted(true)
    
    // Extract submission ID from the response
    if (response.submissionId) {
      setSubmissionId(response.submissionId)
    }

    // Mock implementation - replace with actual API call when backend is ready
    console.log('Updating brief pack with ICP submission ID:', response.submissionId)

    // Save to store with full response data
    markStepCompleted('icp', { 
      submissionId: response.submissionId, 
      formResponse: response 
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

    // Navigate to prompts step (step is already marked as completed in handleTypeformComplete)
    router.push(`/campaigns/brief/${briefPackId}/prompts`)
  }

  const handleEditForm = () => {
    setIsTypeformOpen(true)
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

  return (
    <div className="w-full px-4">
      {/* Header */}
      <div className="mb-6">
        <Link href="/campaigns/brief" className="flex items-center text-sm text-gray-600 hover:text-gray-900 mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Brief Packs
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
                    ? "This brief pack already has ICP information. You can edit it below."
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
          onClick={() => router.push('/campaigns/brief')}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Brief Packs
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
        formUrl={`https://form.typeform.com/to/qNPl4rek?briefPackId=${briefPackId}`}
        campaignId={briefPackId}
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
