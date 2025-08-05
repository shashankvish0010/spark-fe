"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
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

export default function ICPPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isMounted, setIsMounted] = useState(false)
  
  // Get campaign ID from URL
  const campaignId = searchParams.get('campaignId')
  const currentStep = searchParams.get('step') || '3'
  
  // ALL HOOKS MUST BE CALLED AT THE TOP - before any conditional logic
  const { data: existingSubmissions, isLoading: isLoadingSubmissions } = useIcpSubmissions(campaignId || undefined)
  const { data: campaign, isLoading: isLoadingCampaign } = useCampaign(campaignId || '')
  const updateCampaignConfigMutation = useUpdateCampaignConfig()

  
  // Debug campaign loading
  useEffect(() => {
    console.log('🔍 campaignId changed:', campaignId)
    console.log('🔍 campaign data loaded:', campaign)
    console.log('🔍 campaign config:', campaign?.config)
    console.log('🔍 campaign config clustering:', campaign?.config?.clustering)
    console.log('🔍 isLoadingCampaign:', isLoadingCampaign)
  }, [campaignId, campaign, isLoadingCampaign])
  
  // CSV Requirements Store
  const { setCsvRequirements } = useCsvRequirementsStore()
  
  // Clustering Store
  const { setClusteringEnabled, isClusteringEnabled } = useClusteringStore()
  
  // Typeform state
  const [isTypeformOpen, setIsTypeformOpen] = useState(false)
  const [isFormCompleted, setIsFormCompleted] = useState(false)
  const [formResponse, setFormResponse] = useState<any>(null)
  
  const [isProcessing, setIsProcessing] = useState(false)
  const [showEnrichmentModal, setShowEnrichmentModal] = useState(false)
  const [showDefaultModal, setShowDefaultModal] = useState(false)
  const [showClusteringModal, setShowClusteringModal] = useState(false)
  const [csvRecommendations, setCsvRecommendations] = useState<CsvRecommendations | null>(null)
  const [submissionId, setSubmissionId] = useState<string | null>(null)
  
  // Check if clustering is enabled for this campaign (from campaign config)
  const campaignClusteringEnabled = campaign?.config?.clustering === true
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
    } catch (error) {
      console.error('Failed to enable clustering:', error)
      setShowClusteringModal(false)
      setIsTypeformOpen(true)
    }
  }

  const handleClusteringDecline = () => {
    setShowClusteringModal(false)
    setIsTypeformOpen(true)
  }

  const handleStartICPForm = () => {
    // If campaign is still loading or campaign data is not available, wait
    if (isLoadingCampaign || !campaign) {
      console.log('🔍 Campaign still loading or not available, returning')
      return
    }
    
    // Check if clustering is explicitly set to true in campaign config
    const clusteringEnabled = campaign.config?.clustering === true
    console.log('🔍 clusteringEnabled calculated as:', clusteringEnabled)
    console.log('🔍 campaign.config?.clustering raw value:', campaign.config?.clustering)
    console.log('🔍 typeof campaign.config?.clustering:', typeof campaign.config?.clustering)
    
    if (!clusteringEnabled) {
      console.log('🔍 Should show clustering modal')
      setIsTypeformOpen(false)
      setShowClusteringModal(true)
    } else {
      console.log('🔍 Should open typeform directly')
      // Set clustering state in Zustand store
      setClusteringEnabled(true)
      setIsTypeformOpen(true)
    }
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

  useEffect(() => {
    setIsMounted(true)
  }, [])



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
          campaignId: campaignId!,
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
    
    toast.success('ICP information saved successfully!')
  }

  const handleTypeformClose = () => {
    setIsTypeformOpen(false)
  }

  const handleNextStep = () => {
    if (!isFormCompleted) {
      toast.error('Please complete the ICP information form before proceeding')
      return
    }

    // Check if clustering is enabled for this campaign
    if (isClusteringEnabled()) {
      console.log('🔍 Clustering is enabled, checking for CSV recommendations...')
      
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

    // If clustering is disabled, go directly to upload step with fixed fields
    console.log('🔍 Clustering is disabled, proceeding directly to upload step')
    router.push(`/campaigns/create/upload-lead/${campaignId}`)
  }

  const handleEnrichmentModalContinue = () => {
    setShowEnrichmentModal(false)
    
    // Store CSV recommendations in localStorage for the upload step
    if (csvRecommendations) {
      localStorage.setItem(`csv-recommendations-${campaignId}`, JSON.stringify(csvRecommendations))
    }
    
    // Navigate to upload step
    router.push(`/campaigns/create/upload-lead/${campaignId}`)
  }

  const handleDefaultModalContinue = () => {
    setShowDefaultModal(false)
    
    // Navigate to upload step
    router.push(`/campaigns/create/upload-lead/${campaignId}`)
  }

  const handleEditForm = () => {
    // Allow editing by opening the form again
    setIsTypeformOpen(true)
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

  if (!isMounted) {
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
          <span>60%</span>
        </div>
        <Progress value={60} className="h-2" />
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
          ) : (
            <div className="space-y-4">
              <div className="text-center space-y-2">
                <p className="text-xl text-gray-600">
                  Tell us about your ideal customer profile to help us optimize your campaign messaging and targeting.
                </p>
                <p className="text-sm text-gray-500">
                  This information will help us create more personalized outreach sequences.
                </p>
              </div>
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
            </div>
          )}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between pt-6">
        <Link href={`/campaigns/create/channels?campaignId=${campaignId}&step=2`}>
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Previous
          </Button>
        </Link>
        
        <Button 
          onClick={handleNextStep}
          disabled={isProcessing || !isFormCompleted}
          className="min-w-[120px]"
        >
          {isProcessing ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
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
        formUrl="https://form.typeform.com/to/qNPl4rek"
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
      />
    </div>
  )
} 