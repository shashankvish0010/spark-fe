"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { ArrowLeft, ArrowRight, Loader2, CheckCircle, ExternalLink } from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"
import { TypeformEmbed } from "@/components/TypeformEmbed"
import { EnrichmentFiltersModal } from "@/components/EnrichmentFiltersModal"
import { DefaultCsvFieldsModal } from "@/components/DefaultCsvFieldsModal"
import { ClusteringConfirmationModal } from "@/components/ClusteringConfirmationModal"
import { useIcpSubmissions } from "@/features/icp"
import { CsvRecommendations } from "@/features/icp"
import { useCsvRequirementsStore, CsvRequirements, CsvField } from "@/src/stores/csv-requirements-store"
import { useClusteringStore } from "@/src/stores/clustering-store"
import { useUpdateCampaignConfig, useCampaign } from "@/features/campaigns"
import { useCampaignCreationStore } from "@/stores/campaign-creation-store"
import { useCampaignNavigation } from "@/hooks/use-campaign-navigation"

export default function ICPPage() {
  const router = useRouter()
  const params = useParams()
  
  const campaignId = params.campaignId as string
  
  // Campaign creation store and navigation
  const {
    setCurrentStep,
    markStepCompleted,
    isStepCompleted,
    getStepStatus,
    setFormData: setStepFormData,
    markStepChanged,
  } = useCampaignCreationStore()
  
  const { getProgressPercentage, navigateToNextStep, navigateToPreviousStep, shouldExecuteStepAction } = useCampaignNavigation()
  
  // ALL HOOKS MUST BE CALLED AT THE TOP - before any conditional logic
  const { data: existingSubmissions, isLoading: isLoadingSubmissions } = useIcpSubmissions(campaignId)
  const { data: campaign, isLoading: isLoadingCampaign } = useCampaign(campaignId)
  const updateCampaignConfigMutation = useUpdateCampaignConfig()

  
  // CSV Requirements Store
  const { setCsvRequirements } = useCsvRequirementsStore()
  
  // Clustering Store
  const { setClusteringEnabled, isClusteringEnabled, hasUserMadeDecision } = useClusteringStore()
  
  const [isTypeformOpen, setIsTypeformOpen] = useState(false)
  const [isFormCompleted, setIsFormCompleted] = useState(false)
  const [formResponse, setFormResponse] = useState<any>(null)
  
  const [isProcessing, setIsProcessing] = useState(false)
  const [showEnrichmentModal, setShowEnrichmentModal] = useState(false)
  const [showDefaultModal, setShowDefaultModal] = useState(false)
  const [showClusteringModal, setShowClusteringModal] = useState(false)
  const [csvRecommendations, setCsvRecommendations] = useState<CsvRecommendations | null>(null)
  const [submissionId, setSubmissionId] = useState<string | null>(null)
  
  // Initialize step in store
  useEffect(() => {
    setCurrentStep('icp')
  }, [setCurrentStep])

  // Only clear clustering state if this is a new campaign (no existing submissions)
  useEffect(() => {
    if (!existingSubmissions || existingSubmissions.length === 0) {
      // Clear any previous clustering decisions to ensure user makes a fresh choice
      useClusteringStore.getState().clearClusteringState()
      console.log('🔍 Cleared clustering state for new campaign')
    } else {
      console.log('🔍 Preserving clustering state for existing campaign')
    }
  }, [existingSubmissions])

  // Debug: Log clustering state when it changes
  useEffect(() => {
    console.log('🔍 Clustering state changed:', {
      hasUserDecision: hasUserMadeDecision(),
      isClusteringEnabled: isClusteringEnabled(),
      campaignClustering: campaign?.config?.clustering
    })
  }, [hasUserMadeDecision, isClusteringEnabled, campaign?.config?.clustering])

  // Load saved data if step is completed
  useEffect(() => {
    if (isStepCompleted('icp')) {
      if (existingSubmissions && existingSubmissions.length > 0) {
        // Load saved ICP data from store if available
        setIsFormCompleted(true)
        setFormResponse(existingSubmissions)
      } else {
        // Check if step was completed by skipping (clustering disabled)
        const stepData = getStepStatus('icp')
        if (stepData === 'completed') {
          // Step is completed but no submissions - likely skipped
          setIsFormCompleted(false)
          setFormResponse(null)
        }
      }
    }
  }, [isStepCompleted, existingSubmissions, getStepStatus])

  // Check if clustering is enabled for this campaign (from campaign config)
  const campaignClusteringEnabled = campaign?.config?.clustering === true



  // Handle clustering confirmation
  const handleClusteringConfirm = async () => {
    if (!campaignId) return
    
    try {
      await updateCampaignConfigMutation.mutateAsync({
        id: campaignId,
        data: { clustering: true }
      })
      
      // Set clustering state in Zustand store
      setClusteringEnabled(true)
      
      setShowClusteringModal(false)
      setIsTypeformOpen(true)
      
      toast.success('Lead categorization enabled! Please complete the ICP form for optimal results.')
    } catch (error) {
      console.error('Failed to enable clustering:', error)
      setShowClusteringModal(false)
      setIsTypeformOpen(true)
      
      toast.error('Failed to enable clustering. Please try again.')
    }
  }

  const handleClusteringDecline = () => {
    setShowClusteringModal(false)
    // Set clustering state to false in Zustand store
    setClusteringEnabled(false)
    // Don't open the typeform since clustering is disabled
    // User can either complete the form optionally or skip directly
    
    toast.info('Lead categorization disabled. ICP form is now optional - you can complete it for better targeting or skip to the next step.')
  }
  
  // Helper function to convert CSV field names to CsvField objects
  const convertToCsvFields = (fieldNames: string[], required: boolean): CsvField[] => {
    const fieldMappings: Record<string, { label: string; type: CsvField['type'] }> = {
      'first_name': { label: 'First Name', type: 'text' },
      'last_name': { label: 'Last Name', type: 'text' },
      'email': { label: 'Email', type: 'email' },
      'phone': { label: 'Phone', type: 'phone' },
      'company_name': { label: 'Company Name', type: 'text' },
      'job_title': { label: 'Job Title', type: 'text' },
      'industry': { label: 'Industry', type: 'text' },
      'company_size': { label: 'Company Size', type: 'text' },
      'revenue_range': { label: 'Revenue Range', type: 'text' },
      'seniority_level': { label: 'Seniority Level', type: 'text' },
      'decision_making_authority': { label: 'Decision Making Authority', type: 'text' },
      'location': { label: 'Location', type: 'text' },
      'linkedin_url': { label: 'LinkedIn URL', type: 'text' },
      'website': { label: 'Website', type: 'text' },
      'department': { label: 'Department', type: 'text' },
      'technology_stack': { label: 'Technology Stack', type: 'text' },
      'company_funding_stage': { label: 'Company Funding Stage', type: 'text' },
      'hiring_status': { label: 'Hiring Status', type: 'text' },
      'recent_company_events': { label: 'Recent Company Events', type: 'text' },
      'company_growth_stage': { label: 'Company Growth Stage', type: 'text' },
      'expansion_plans': { label: 'Expansion Plans', type: 'text' },
      'pain_points_identified': { label: 'Pain Points Identified', type: 'text' }
    }

    return fieldNames.map(name => ({
      name,
      label: fieldMappings[name]?.label || name.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
      type: fieldMappings[name]?.type || 'text',
      required,
      description: fieldMappings[name]?.label ? `Field for ${fieldMappings[name].label.toLowerCase()}` : undefined
    }))
  }
  
  // Check if form was already completed for this campaign
  useEffect(() => {
    if (campaignId && existingSubmissions && existingSubmissions.length > 0) {
      const existingSubmission = existingSubmissions[0] // Get the first submission
      setIsFormCompleted(true)
      setSubmissionId(existingSubmission.id)
      
      // Set form response from existing submission
      setFormResponse({
        submitted: true,
        timestamp: existingSubmission.createdAt,
        responses: existingSubmission.responses,
        isEdit: true
      })
      
      // Set CSV recommendations if available
      if (existingSubmission.csvFieldRecommendations) {
        setCsvRecommendations(existingSubmission.csvFieldRecommendations)
        
        // Store in Zustand store
        const csvRequirements: CsvRequirements = {
          campaignId,
          requiredFields: convertToCsvFields(existingSubmission.csvFieldRecommendations.csvFields.required, true),
          recommendedFields: convertToCsvFields(existingSubmission.csvFieldRecommendations.csvFields.recommended, false),
          apolloFilters: existingSubmission.csvFieldRecommendations.apolloFilters,
          clayEnrichment: existingSubmission.csvFieldRecommendations.clayEnrichment,
          leadScoringCriteria: existingSubmission.csvFieldRecommendations.leadScoringCriteria,
          csvFieldsSummary: existingSubmission.csvFieldsSummary || {
            requiredFields: existingSubmission.csvFieldRecommendations.csvFields.required.length,
            recommendedFields: existingSubmission.csvFieldRecommendations.csvFields.recommended.length,
            totalFields: existingSubmission.csvFieldRecommendations.csvFields.required.length + existingSubmission.csvFieldRecommendations.csvFields.recommended.length
          },
          reasoning: existingSubmission.csvFieldRecommendations.reasoning,
          generatedAt: new Date().toISOString()
        }
        setCsvRequirements(csvRequirements)
      }
    }
  }, [campaignId, existingSubmissions, setCsvRequirements])

  const handleStartICPForm = () => {
    // If campaign is still loading or campaign data is not available, wait
    if (isLoadingCampaign || !campaign) {
      return
    }
    
    // Check if user has already made a clustering decision in this session
    if (hasUserMadeDecision()) {
      // User has already made a choice, proceed based on that choice
      if (isClusteringEnabled()) {
        // Clustering was enabled, open the form
        setIsTypeformOpen(true)
      } else {
        // Clustering was disabled, show the optional form options
        // The UI will show the skip/complete options
        console.log('🔍 User already chose to disable clustering, showing optional form options')
      }
    } else {
      // User hasn't made a choice yet, show the clustering modal
      // This ensures user is aware of the clustering option regardless of default value
      setShowClusteringModal(true)
    }
  }

  const handleTypeformComplete = async (response: any) => {
    console.log('✅ Typeform completed with response:', response)
    
    // The CustomForm component handles the actual submission
    // We just need to update our local state
    setFormResponse(response)
    setIsFormCompleted(true)
    
    // Extract submission ID from the response
    if (response.submissionId) {
      setSubmissionId(response.submissionId)
    }
    
    // Check if clustering is enabled for this campaign
    if (isClusteringEnabled()) {
      console.log('🔍 Clustering is enabled, processing CSV recommendations...')
      
      // Check if CSV recommendations are included in the response
      if (response.csvFieldRecommendations) {
        console.log('✅ CSV recommendations found in response, showing EnrichmentFiltersModal')
        setCsvRecommendations(response.csvFieldRecommendations)
        
        // Store in Zustand store
        const csvRequirements: CsvRequirements = {
          campaignId,
          requiredFields: convertToCsvFields(response.csvFieldRecommendations.csvFields.required, true),
          recommendedFields: convertToCsvFields(response.csvFieldRecommendations.csvFields.recommended, false),
          apolloFilters: response.csvFieldRecommendations.apolloFilters,
          clayEnrichment: response.csvFieldRecommendations.clayEnrichment,
          leadScoringCriteria: response.csvFieldRecommendations.leadScoringCriteria,
          csvFieldsSummary: response.csvFieldsSummary || {
            requiredFields: response.csvFieldRecommendations.csvFields.required.length,
            recommendedFields: response.csvFieldRecommendations.csvFields.recommended.length,
            totalFields: response.csvFieldRecommendations.csvFields.required.length + response.csvFieldRecommendations.csvFields.recommended.length
          },
          reasoning: response.csvFieldRecommendations.reasoning,
          generatedAt: new Date().toISOString()
        }
        setCsvRequirements(csvRequirements)
        
        // Show the EnrichmentFiltersModal to go through the CSV flow
        setShowEnrichmentModal(true)
      } else {
        console.log('⚠️ No CSV recommendations in response, showing DefaultCsvFieldsModal')
        setShowDefaultModal(true)
      }
    } else {
      console.log('🔍 Clustering is disabled, proceeding directly to upload step')
      // If clustering is disabled, no modals are shown - user can proceed directly
      // The user will be able to click "Next Step" to continue
    }
    
    // Save to store
    setStepFormData('icp', { formResponse: response, submissionId: response.submissionId })
    
    // Show appropriate success message based on clustering status
    if (isClusteringEnabled()) {
      toast.success('ICP information saved successfully!')
    } else {
      toast.success('ICP information completed! You can now proceed to the next step.')
    }
  }

  const handleTypeformClose = () => {
    setIsTypeformOpen(false)
    
    // If clustering is disabled and form was not completed, show a message
    if (hasUserMadeDecision() && !isClusteringEnabled() && !isFormCompleted) {
      toast.info('You can skip the ICP form since lead categorization is disabled, or complete it for better targeting.')
    }
  }

  const handleNextStep = () => {
    // If step is already completed and no changes, just navigate
    if (isStepCompleted('icp') && !hasIcpChanges()) {
      console.log('✅ Step completed, navigating to upload step')
      navigateToNextStep()
      return
    }

    // Check if user has made a clustering decision
    if (!hasUserMadeDecision()) {
      toast.error('Please make a decision about lead categorization before proceeding')
      return
    }

    // Check if clustering is enabled for this campaign
    if (isClusteringEnabled()) {
      console.log('🔍 Clustering is enabled, checking for ICP form completion...')
      
      // If clustering is enabled, ICP form is mandatory
      if (!isFormCompleted) {
        toast.error('Please complete the ICP information form before proceeding')
        return
      }
      
      // If we have CSV recommendations, show the enrichment modal
      if (csvRecommendations) {
        console.log('✅ CSV recommendations found, showing EnrichmentFiltersModal')
        setShowEnrichmentModal(true)
        return
      }

      // If no recommendations available, show default modal
      console.log('⚠️ No CSV recommendations found, showing DefaultCsvFieldsModal')
      setShowDefaultModal(true)
      return
    }

    // If clustering is disabled but form is completed, proceed to upload step
    if (isFormCompleted) {
      console.log('🔍 Clustering disabled but ICP form completed, proceeding to upload step')
      
      // Save to store and mark as completed
      setStepFormData('icp', { formResponse, submissionId })
      markStepCompleted('icp', { formResponse, submissionId })
      
      toast.success('ICP step completed! Proceeding to upload step.')
      navigateToNextStep()
      return
    }

    // If clustering is disabled, ICP form is not mandatory
    console.log('🔍 Clustering is disabled, ICP form not required - proceeding directly to upload step')
    
    // Save to store and mark as completed (even without form data)
    setStepFormData('icp', { formResponse: null, submissionId: null, clusteringSkipped: true })
    markStepCompleted('icp', { formResponse: null, submissionId: null, clusteringSkipped: true })
    
    toast.success('ICP step completed! Proceeding to upload step.')
    navigateToNextStep()
  }

  // Check if ICP has changes from saved state
  const hasIcpChanges = () => {
    // If step is completed, no changes
    if (isStepCompleted('icp')) {
      return false
    }
    
    // If user hasn't made a clustering decision yet, no changes
    if (!hasUserMadeDecision()) {
      return false
    }
    
    // If clustering is disabled and form is not completed, no changes
    if (!isClusteringEnabled() && !isFormCompleted) {
      return false
    }
    
    // For now, consider as changed if not completed and clustering is enabled
    return !isFormCompleted
  }

  const handleEnrichmentModalContinue = () => {
    setShowEnrichmentModal(false)
    
    // Save to store and mark as completed
    setStepFormData('icp', { formResponse, submissionId, csvRecommendations })
    markStepCompleted('icp', { formResponse, submissionId, csvRecommendations })
    
    // Navigate to upload step
    navigateToNextStep()
  }

  const handleDefaultModalContinue = () => {
    setShowDefaultModal(false)
    
    // Save to store and mark as completed
    setStepFormData('icp', { formResponse, submissionId })
    markStepCompleted('icp', { formResponse, submissionId })
    
    // Navigate to upload step
    navigateToNextStep()
  }

  const handleEditForm = () => {
    // Allow editing by opening the form again
    setIsTypeformOpen(true)
    
    // If clustering is disabled, show a message that the form is optional
    if (hasUserMadeDecision() && !isClusteringEnabled()) {
      toast.info('ICP form is optional when lead categorization is disabled. You can complete it for better targeting.')
    }
  }

  const handleSkipICPForm = () => {
    // Skip the ICP form when clustering is disabled
    if (hasUserMadeDecision() && !isClusteringEnabled()) {
      console.log('🔍 Skipping ICP form - clustering disabled')
      toast.info('Skipping ICP form. You can always complete it later for better targeting.')
      handleNextStep()
    } else {
      toast.error('Please make a decision about lead categorization first')
    }
  }

  // Validate campaign ID - AFTER all hooks are called
  if (!campaignId) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <div className="text-center">
          <h1 className="text-xl font-semibold text-red-600">Invalid Campaign</h1>
          <p className="text-gray-600 mt-2">No campaign ID found. Please start from the beginning.</p>
          <Link href="/campaigns/create" className="mt-4 inline-block">
            <Button>Start Over</Button>
          </Link>
        </div>
      </div>
    )
  }

  // Show loading while checking for existing submissions
  if (isLoadingSubmissions) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="w-full max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <Link href="/campaigns" className="flex items-center text-sm text-gray-600 hover:text-gray-900 mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Campaigns
        </Link>
        <h1 className="text-2xl font-bold">Let us know about your ideal ICP</h1>
        <p className="text-gray-600 mt-2">Step 3 of 5: Help us understand your target audience</p>
      </div>

      {/* Progress */}
      <div className="mb-8">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>Step 3 of 5</span>
          <span>{Math.round(getProgressPercentage())}%</span>
        </div>
        <Progress value={getProgressPercentage()} className="h-2" />
        <div className="flex justify-between mt-2 text-xs text-gray-500">
          <span>Create Campaign</span>
          <span>Connect Channels</span>
          <span>ICP Form</span>
          <span>Upload CSV</span>
          <span>Final Config</span>
        </div>
      </div>

      {/* Content */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-blue-600" />
            Ideal Customer Profile (ICP)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {isFormCompleted ? (
            <div className="text-center space-y-4">
              <CheckCircle className="h-12 w-12 text-green-600 mx-auto" />
              <div>
                <h3 className="text-lg font-medium text-green-900">Form Completed!</h3>
                <p className="text-sm text-gray-600">Thank you for providing your ICP information.</p>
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
                  Edit Responses
                </Button>
              </div>
            </div>
          ) : isStepCompleted('icp') ? (
            <div className="text-center space-y-4">
              <CheckCircle className="h-12 w-12 text-blue-600 mx-auto" />
              <div>
                <h3 className="text-lg font-medium text-blue-900">Step Skipped</h3>
                <p className="text-sm text-gray-600">ICP form was skipped since lead categorization is disabled.</p>
                <p className="text-xs text-gray-500 mt-2">
                  You can still complete the form for better targeting if desired.
                </p>
              </div>
              <div className="flex gap-3">
                <Button 
                  onClick={handleStartICPForm}
                  variant="outline"
                  className="flex-1"
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Complete ICP Form (Optional)
                </Button>
                <Button 
                  onClick={handleNextStep}
                  className="flex-1"
                >
                  Continue to Upload
                  <ArrowRight className="ml-2 h-4 w-4" />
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
              
              {/* Show different options based on clustering status */}
              {(() => {
                if (!hasUserMadeDecision()) {
                  // User hasn't made a clustering decision yet, show the main start button
                  return (
                    <Button 
                      onClick={handleStartICPForm}
                      className="w-full"
                      size="lg"
                      disabled={isLoadingCampaign || !campaign}
                    >
                      {isLoadingCampaign || !campaign ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Loading...
                        </>
                      ) : (
                        <>
                          <ExternalLink className="h-4 w-4 mr-2" />
                          Start ICP Form
                        </>
                      )}
                    </Button>
                  )
                                 } else if (isClusteringEnabled()) {
                   // If clustering is enabled, ICP form is mandatory
                   return (
                     <Button 
                       onClick={handleStartICPForm}
                       className="w-full"
                       size="lg"
                       disabled={isLoadingCampaign || !campaign}
                     >
                       {isLoadingCampaign || !campaign ? (
                         <>
                           <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                           Loading...
                         </>
                       ) : (
                         <>
                           <ExternalLink className="h-4 w-4 mr-2" />
                           Start ICP Form
                         </>
                       )}
                     </Button>
                   )
                 } else {
                   // If clustering is disabled, show option to skip or complete form
                   return (
                     <div className="space-y-3">
                       <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                         <div className="flex items-start gap-3">
                           <div className="p-1.5 rounded-full bg-blue-100">
                             <CheckCircle className="h-4 w-4 text-blue-600" />
                           </div>
                           <div className="flex-1">
                             <p className="text-sm font-medium text-blue-900 mb-1">
                               Lead categorization is disabled
                             </p>
                             <p className="text-xs text-blue-700">
                               Since you've chosen not to categorize leads, the ICP form is optional. You can complete it for better targeting or skip directly to the next step.
                             </p>
                           </div>
                         </div>
                       </div>
                       
                       <div className="flex gap-3">
                         <Button 
                           onClick={handleStartICPForm}
                           variant="outline"
                           className="flex-1"
                           disabled={isLoadingCampaign || !campaign}
                         >
                           {isLoadingCampaign || !campaign ? (
                             <>
                               <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                               Loading...
                             </>
                           ) : (
                             <>
                               <ExternalLink className="h-4 w-4 mr-2" />
                               Complete ICP Form (Optional)
                             </>
                           )}
                         </Button>
                         
                         <Button 
                           onClick={handleSkipICPForm}
                           className="flex-1"
                           disabled={isLoadingCampaign || !campaign}
                         >
                           Skip ICP Form
                           <ArrowRight className="ml-2 h-4 w-4" />
                         </Button>
                       </div>
                     </div>
                   )
                 }
               })()}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between pt-6">
        <Button 
          variant="outline"
          onClick={navigateToPreviousStep}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Previous
        </Button>
        
        <Button 
          onClick={handleNextStep}
          disabled={isProcessing || (!hasUserMadeDecision() || (isClusteringEnabled() && !isFormCompleted))}
          className="min-w-[120px]"
        >
          {isProcessing ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : isStepCompleted('icp') ? (
            <>
              Continue to Upload
              <ArrowRight className="ml-2 h-4 w-4" />
            </>
          ) : !hasUserMadeDecision() ? (
            <>
              Next Step
              <ArrowRight className="ml-2 h-4 w-4" />
            </>
          ) : !isClusteringEnabled() ? (
            <>
              Skip to Upload
              <ArrowRight className="ml-2 h-4 w-4" />
            </>
          ) : (
            <>
              Next Step
              <ArrowRight className="ml-2 h-4 w-4" />
            </>
          )}
        </Button>
      </div>

      {/* Typeform Embed - Rendered at page level */}
      <TypeformEmbed
        formUrl={`https://form.typeform.com/to/qNPl4rek?campaignId=${campaignId}`}
        campaignId={campaignId}
        onFormComplete={handleTypeformComplete}
        onFormClose={handleTypeformClose}
        isOpen={isTypeformOpen}
        onOpenChange={setIsTypeformOpen}
        existingResponses={formResponse?.responses}
        submissionId={submissionId || undefined}
      />

      {/* Enrichment Filters Modal */}
      {csvRecommendations && (
        <EnrichmentFiltersModal
          isOpen={showEnrichmentModal}
          onClose={() => setShowEnrichmentModal(false)}
          onContinue={handleEnrichmentModalContinue}
          recommendations={csvRecommendations}
          isLoading={false}
        />
      )}

      {/* Default CSV Fields Modal */}
      <DefaultCsvFieldsModal
        isOpen={showDefaultModal}
        onClose={() => setShowDefaultModal(false)}
        onContinue={handleDefaultModalContinue}
        isLoading={false}
      />

      {/* Clustering Confirmation Modal */}
      <ClusteringConfirmationModal
        isOpen={showClusteringModal}
        onClose={() => setShowClusteringModal(false)}
        onConfirm={handleClusteringConfirm}
        onDecline={handleClusteringDecline}
        isLoading={false}
      />
    </div>
  )
} 