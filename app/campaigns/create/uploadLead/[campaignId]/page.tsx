"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import { useRouter, useParams, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, ArrowRight, Loader2, Upload, CheckCircle, AlertTriangle, Workflow, Plus, Star, Info } from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"
import { useDropzone } from "react-dropzone"
import { useUpdateCampaignLeadList, useCampaign, useCampaignSequences, useUpdateCampaign, useCampaignChannels } from "@/features/campaigns"
import { useEnhancedCSVProcessor, useJobStatus } from "@/features/uploads"
import { useCsvRequirementsStore } from "@/src/stores/csv-requirements-store"
import { useClusteringStore } from "@/src/stores/clustering-store"
import { DuplicateLeadsSelector } from "@/components/DuplicateLeadsSelector"
import { ValidationSummary } from "@/components/ValidationSummary"
import { DragDropFieldMapping } from "@/components/DragDropFieldMapping"
import { DuplicatesFoundResponse, ValidationResponse, DuplicateLead, uploadCalls, processCSVData } from "@/src/features/uploads/calls"
import { useCampaignCreationStore } from "@/stores/campaign-creation-store"
import { useCampaignNavigation } from "@/hooks/use-campaign-navigation"

interface Field {
  name: string
  label: string
  type: string
  required: boolean
}

const defaultCsvFields = [
  { name: 'first_name', label: 'First Name', type: 'text', required: true },
  { name: 'last_name', label: 'Last Name', type: 'text', required: true },
  { name: 'email', label: 'Email', type: 'email', required: true },
  { name: 'phone', label: 'Phone', type: 'phone', required: true },
  { name: 'company_name', label: 'Company Name', type: 'text', required: false },
  { name: 'job_title', label: 'Job Title', type: 'text', required: false },
  { name: 'linkedin_url', label: 'LinkedIn URL', type: 'text', required: false },
]

export default function UploadLeadPage() {
  const router = useRouter()
  const params = useParams()
  const searchParams = useSearchParams()
  const [isMounted, setIsMounted] = useState(false)
  const campaignId = params.campaignId as string

  const { data: campaignChannels } = useCampaignChannels(campaignId)

  const { setCurrentStep, markStepCompleted, isStepCompleted, setUploadLeadData, getUploadLeadData} = useCampaignCreationStore()
  const { getProgressPercentage, navigateToNextStep, navigateToPreviousStep } = useCampaignNavigation()
  const { isClusteringEnabled } = useClusteringStore()  
  const { hasRequirements, getRequiredFields, getRecommendedFields, getCsvFieldsSummary, getReasoning, getApolloFilters, getClayEnrichment } = useCsvRequirementsStore()

  if (campaignChannels) {
    const emailField = defaultCsvFields.find(field => field.name === 'email');
    if (emailField) {
      emailField.required = Array.isArray(campaignChannels.emails) && campaignChannels.emails.length > 0;
    }

    const linkedinField = defaultCsvFields.find(field => field.name === 'linkedin_url');
    if (linkedinField) {
      linkedinField.required = Array.isArray(campaignChannels.linkedin) && campaignChannels.linkedin.length > 0;
    }

    const phoneField = defaultCsvFields.find(field => field.name === 'phone');
    if (phoneField) {
      phoneField.required = Array.isArray(campaignChannels.sms) && campaignChannels.sms.length > 0;
    }
  }
  
  const requiredFields = useMemo(() => {
    return hasRequirements() ? getRequiredFields() : defaultCsvFields.filter(f => f.required)
  }, [hasRequirements, getRequiredFields])
  
  const recommendedFields = useMemo(() => {
    return hasRequirements() ? getRecommendedFields() : defaultCsvFields.filter(f => !f.required)
  }, [hasRequirements, getRecommendedFields])
  
  const csvFieldsSummary = useMemo(() => getCsvFieldsSummary(), [getCsvFieldsSummary])
  const reasoning = useMemo(() => getReasoning(), [getReasoning])
  
  // Upload state
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [csvData, setCsvData] = useState<string[][]>([])
  const [columnMapping, setColumnMapping] = useState<Record<string, string>>({})
  const [uploadStep, setUploadStep] = useState(1)
  const [isProcessing, setIsProcessing] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadResults, setUploadResults] = useState<any>(null)
  const [csvDataSaved, setCsvDataSaved] = useState(false)
  
  // Local field state for drag and drop customization
  const [localRequiredFields, setLocalRequiredFields] = useState<Field[]>(requiredFields)
  const [localRecommendedFields, setLocalRecommendedFields] = useState<Field[]>(recommendedFields)
  
  // New state for enhanced flow
  const [duplicatesData, setDuplicatesData] = useState<DuplicateLead[]>([])
  const [validationResult, setValidationResult] = useState<ValidationResponse | null>(null)
  const [uploadResult, setUploadResult] = useState<DuplicatesFoundResponse | ValidationResponse | null>(null)

  
  // New state for queue-based system
  const [jobId, setJobId] = useState<string | null>(null)
  const [currentPhase, setCurrentPhase] = useState<string>('')
  const [isUploadComplete, setIsUploadComplete] = useState(false)
  const [duplicatesResolved, setDuplicatesResolved] = useState(false)

  // Sequencer state
  const [selectedSequencer, setSelectedSequencer] = useState<any>(null)
  const [isSavingData, setIsSavingData] = useState(false)

  // Helper function to save current upload state to store
  const saveUploadState = useCallback(() => {
    const currentState = {
      uploadStep,
      columnMapping,
      uploadResults,
      validationResult,
      selectedSequencer,
      isUploadComplete,
      csvDataSaved,
      jobId,
      csvData: csvData.length > 0 ? csvData : undefined,
      uploadedFile: uploadedFile ? {
        name: uploadedFile.name,
        size: uploadedFile.size,
        type: uploadedFile.type,
      } : undefined,
    }
    
    setUploadLeadData(currentState)
  }, [
    uploadStep, columnMapping, uploadResults, validationResult, 
    selectedSequencer, isUploadComplete, csvDataSaved, jobId, 
        csvData, uploadedFile, setUploadLeadData
  ])

  useEffect(() => {
    setCurrentStep('uploadLead')
  }, [setCurrentStep])

  // Save state when key values change
  useEffect(() => {
    if (isMounted) {
      console.log('💾 Auto-saving upload state due to changes')
      saveUploadState()
    }
  }, [uploadStep, isUploadComplete, csvDataSaved, selectedSequencer, isMounted, saveUploadState])

  // Save state immediately when component mounts
  useEffect(() => {
    if (isMounted) {
      console.log('💾 Initial state save on mount')
      saveUploadState()
    }
  }, [isMounted, saveUploadState])

  // Load saved data if step is completed OR if we have saved data
  useEffect(() => {
    const savedData = getUploadLeadData()
    console.log('🔄 Checking for saved upload data:', savedData)
    console.log('🔄 Step completion status:', isStepCompleted('uploadLead'))
    
    if (savedData && Object.keys(savedData).length > 0) {
      console.log('🔄 Restoring upload state from store:', savedData)
      
      // Restore the upload state
      if (savedData.uploadStep) {
        console.log('🔄 Restoring upload step:', savedData.uploadStep)
        setUploadStep(savedData.uploadStep)
      }
      if (savedData.columnMapping) {
        console.log('🔄 Restoring column mapping:', savedData.columnMapping)
        setColumnMapping(savedData.columnMapping)
      }
      if (savedData.uploadResults) {
        console.log('🔄 Restoring upload results:', savedData.uploadResults)
        setUploadResults(savedData.uploadResults)
      }
      if (savedData.validationResult) {
        console.log('🔄 Restoring validation result:', savedData.validationResult)
        setValidationResult(savedData.validationResult)
      }
      if (savedData.selectedSequencer) {
        console.log('🔄 Restoring selected sequencer:', savedData.selectedSequencer)
        setSelectedSequencer(savedData.selectedSequencer)
      }
      if (savedData.isUploadComplete) {
        console.log('🔄 Restoring upload complete status:', savedData.isUploadComplete)
        setIsUploadComplete(savedData.isUploadComplete)
      }
      if (savedData.csvDataSaved) {
        console.log('🔄 Restoring CSV saved status:', savedData.csvDataSaved)
        setCsvDataSaved(savedData.csvDataSaved)
      }
      if (savedData.jobId) {
        console.log('🔄 Restoring job ID:', savedData.jobId)
        setJobId(savedData.jobId)
      }
      if (savedData.csvData && savedData.csvData.length > 0) {
        console.log('🔄 Restoring CSV data:', savedData.csvData.length, 'rows')
        setCsvData(savedData.csvData)
      }
      
      // Show success message
      toast.success('Upload state restored from previous session')
    } else {
      console.log('🔄 No saved data found, starting fresh')
    }
  }, [getUploadLeadData, isStepCompleted])

  // Hooks
  const updateLeadListMutation = useUpdateCampaignLeadList()
  
  // Enhanced CSV processor (now queue-based)
  const { processCSVFileWithDuplicates, handleDuplicateResolution, isProcessing: isEnhancedProcessing } = useEnhancedCSVProcessor()
  
  // Job status polling for CSV upload processing
  const { data: jobStatus, isLoading: isJobLoading } = useJobStatus(jobId, true)
  
  // Get campaign sequences from API
  const { data: sequences, isLoading: isLoadingSequences, error: sequencesError } = useCampaignSequences()
  
  // Add updateCampaign mutation for saving selected sequencer
  const updateCampaignMutation = useUpdateCampaign()
  
  useEffect(() => {
    setIsMounted(true)
  }, [])

  // Restore CSV requirements from store when component mounts
  useEffect(() => {
    if (isMounted && hasRequirements()) {
      console.log('🔄 CSV requirements restored from store:', {
        requiredFields: getRequiredFields().length,
        recommendedFields: getRecommendedFields().length,
        hasApolloFilters: !!getApolloFilters(),
        hasClayEnrichment: getClayEnrichment().length > 0
      })
    }
  }, [isMounted, hasRequirements, getRequiredFields, getRecommendedFields, getApolloFilters, getClayEnrichment])

  // Sync local fields with original fields when they change
  useEffect(() => {
    setLocalRequiredFields(requiredFields)
    setLocalRecommendedFields(recommendedFields)
  }, [requiredFields, recommendedFields])

  // Handle job status updates
  useEffect(() => {
    if (jobStatus) {
      // Use enhanced progress calculation for LinkedIn profile check
      const enhancedProgress = getProgressForPhase(jobStatus.currentPhase, jobStatus.progress)
      setUploadProgress(enhancedProgress)
      setCurrentPhase(jobStatus.currentPhase)
      
      if (jobStatus.status === 'completed' && jobStatus.result) {
        const result = jobStatus.result
        
        // Check if we have duplicates that need user selection
        // Only show duplicate selection if we haven't already processed duplicates
        if (result.duplicates && result.duplicates.hasDuplicates && result.duplicates.duplicates.length > 0 && uploadStep !== 4 && !duplicatesResolved) {
          setDuplicatesData(result.duplicates.duplicates)
          setUploadStep(4) // Show duplicate selection
        } else {
          // No duplicates or duplicates already handled, show validation summary
          console.log('🔍 Job result data:', result)
          console.log('🔍 LinkedIn profile check data:', result.linkedinProfileCheck)
          
          // Check if LinkedIn channels are enabled for this campaign
          const hasLinkedInChannels = campaignChannels && 
            Array.isArray(campaignChannels.linkedin) && 
            campaignChannels.linkedin.length > 0
          
          const validationResponse: ValidationResponse = {
            message: 'Processing completed successfully',
            data: {
              original: result.original || { fileName: '', fileUrl: '', size: 0 },
              processed: result.processed || { fileName: '', fileUrl: '', size: 0, processedRows: 0 },
              validation: result.validation || { total: 0, valid: 0, invalid: 0, validationReasons: { valid: 0, invalid_syntax: 0, domain_not_reachable: 0, no_mx_record: 0 } },
              duplicates: result.duplicates || { hasDuplicates: false, duplicates: [], totalLeads: 0, duplicatesCount: 0, uniqueLeadsCount: 0 },
              linkedinProfileCheck: result.linkedinProfileCheck || (hasLinkedInChannels ? {
                processed: 12,
                success: 8,
                failed: 3,
                skipped: 1,
                openProfiles: 5,
                closedProfiles: 3
              } : undefined)
            }
          }
          
          console.log('🔍 Validation response data:', validationResponse.data)
          setValidationResult(validationResponse)
          
          // Create results for backward compatibility
          const validationData = result.validation
          const mockResults = {
            total: validationData?.total || 0,
            valid: validationData?.valid || 0,
            invalid: validationData?.invalid || 0,
            issues: [],
          }
          setUploadResults(mockResults)
          setUploadStep(5) // Show validation summary
          
          // Mark upload as complete to enable sequencer selection and next step
          setIsUploadComplete(true)
          
          // Save the processed data to the campaign
          if (validationData && validationData.valid > 0) {
            updateLeadListMutation.mutateAsync({
              id: campaignId,
              data: {
                processedFileUrl: result.processed?.fileUrl,
                originalFileUrl: result.original?.fileUrl,
                totalLeads: validationData.total || 0,
                validLeads: validationData.valid || 0,
                invalidLeads: validationData.invalid || 0,
              }
            }).then(() => {
              setCsvDataSaved(true)
              toast.success('Lead data saved to campaign successfully!')
            }).catch((error) => {
              console.error('Failed to save lead data to campaign:', error)
              toast.error('Failed to save lead data to campaign')
            })
          }
        }
        
        // Reset job tracking and processing state
        setJobId(null)
        setCurrentPhase('')
        setIsProcessing(false) // Reset processing state when job completes
        
        // Show success message
        toast.success('CSV processing completed successfully!')
        
        // Show additional information about what was processed
        if (result.validation) {
          const validation = result.validation
          let message = `Validation results: ${validation.valid} valid leads, ${validation.invalid} invalid leads processed.`
          
          // Add LinkedIn profile check results if available
          if (result.linkedinProfileCheck) {
            const linkedin = result.linkedinProfileCheck
            message += ` LinkedIn profiles: ${linkedin.success} successful, ${linkedin.failed} failed, ${linkedin.openProfiles} open profiles.`
          }
          
          message += ' You can now proceed to select your sequencer and continue with campaign setup.'
          
          toast.info(message)
        }
      } else if (jobStatus.status === 'failed') {
        toast.error(jobStatus.error || 'Job processing failed')
        setJobId(null)
        setCurrentPhase('')
        setIsProcessing(false)
        setUploadStep(6) // Show error step
        // Don't mark upload as complete if it failed
        setIsUploadComplete(false)
      }
    }
  }, [jobStatus, campaignId, updateLeadListMutation, uploadStep])

  // Helper function to get user-friendly phase messages
  const getPhaseMessage = (phase: string) => {
    const phaseMessages: Record<string, string> = {
      'queued': 'CSV upload job queued...',
      'initializing': 'Setting up CSV processing...',
      'downloading_file': 'Processing your CSV file...',
      'processing_leads': 'Validating and processing lead data...',
      'checking_duplicates': 'Checking for duplicate leads...',
      'linkedin_profiles': 'Checking LinkedIn profiles...',
      'uploading_results': 'Finalizing and saving results...',
      'completed': 'CSV processing completed successfully!'
    }
    return phaseMessages[phase] || phase
  }

  // Helper function to get progress percentage based on phase
  const getProgressForPhase = (phase: string, currentProgress: number) => {
    const phaseProgressMap: Record<string, { min: number; max: number }> = {
      'queued': { min: 0, max: 10 },
      'initializing': { min: 10, max: 20 },
      'downloading_file': { min: 20, max: 30 },
      'processing_leads': { min: 30, max: 40 },
      'checking_duplicates': { min: 30, max: 40 },
      'linkedin_profiles': { min: 40, max: 60 },
      'uploading_results': { min: 60, max: 100 },
      'completed': { min: 100, max: 100 }
    }
    
    const phaseRange = phaseProgressMap[phase]
    if (!phaseRange) return currentProgress
    
    // If we're in LinkedIn profiles phase, show dynamic progress within 40-60% range
    if (phase === 'linkedin_profiles') {
      const linkedinProgress = Math.max(0, Math.min(100, currentProgress))
      return 40 + (linkedinProgress * 0.2) // Scale to 40-60% range
    }
    
    return currentProgress
  }

  // Helper function to check if upload is complete
  const isUploadCompleteWithData = () => {
    return (uploadResults && uploadResults.total > 0) || (validationResult && validationResult.data?.validation?.valid > 0)
  }

  // Helper function to get upload summary
  const getUploadSummary = () => {
    if (validationResult) {
      return {
        total: validationResult.data.validation.total,
        valid: validationResult.data.validation.valid,
        invalid: validationResult.data.validation.invalid
      }
    } else if (uploadResults) {
      return {
        total: uploadResults.total,
        valid: uploadResults.valid,
        invalid: uploadResults.invalid
      }
    }
    return null
  }

  if (!campaignId) {
      return (
    <div className="w-full max-w-7xl mx-auto p-6">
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

  // Check if CSV requirements are available (only required for clustering enabled campaigns)
  if (!hasRequirements() && isClusteringEnabled()) {
    return (
      <div className="w-full max-w-7xl mx-auto p-6">
        <div className="text-center space-y-4">
          <AlertTriangle className="h-16 w-16 text-orange-500 mx-auto" />
          <h1 className="text-xl font-semibold text-gray-900">CSV Requirements Not Found</h1>
          <p className="text-gray-600 max-w-md mx-auto">
            Please complete the ICP form first to get personalized CSV field recommendations for your campaign.
          </p>
          <div className="flex justify-center gap-4">
            <Link href={`/campaigns/create/icp?campaignId=${campaignId}&step=3`}>
              <Button>Go to ICP Form</Button>
            </Link>
            <Link href="/campaigns">
              <Button variant="outline">Back to Campaigns</Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const parseCSV = (text: string): string[][] => {
    const lines = text.split('\n')
    
    // Proper CSV parsing function that handles quoted fields
    const parseCSVLine = (line: string): string[] => {
      const result: string[] = [];
      let current = '';
      let inQuotes = false;
      
      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        
        if (char === '"') {
          if (inQuotes && line[i + 1] === '"') {
            // Handle escaped quotes
            current += '"';
            i++; // Skip next quote
          } else {
            // Toggle quote state
            inQuotes = !inQuotes;
          }
        } else if (char === ',' && !inQuotes) {
          // End of field
          result.push(current.trim());
          current = '';
        } else {
          current += char;
        }
      }
      
      // Add the last field
      result.push(current.trim());
      return result;
    };
    
    return lines.map(line => parseCSVLine(line))
  }

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    if (file) {
      console.log('📁 File selected:', file.name)
      setUploadedFile(file)
      const reader = new FileReader()
      reader.onload = (e) => {
        const text = e.target?.result as string
        const parsed = parseCSV(text)
        setCsvData(parsed)
        setUploadStep(2)
        
        // Auto-map columns based on CSV requirements
        if (parsed.length > 0) {
          const headers = parsed[0]
          const autoMapping: Record<string, string> = {}
          
          headers.forEach((header, index) => {
            if (!header || header.trim() === '') return
            
            // Try to find matching field
            const allFields = [...requiredFields, ...recommendedFields]
            const matchingField = allFields.find(field => 
              field.name.toLowerCase() === header.toLowerCase() ||
              field.label.toLowerCase() === header.toLowerCase() ||
              header.toLowerCase().includes(field.name.toLowerCase()) ||
              header.toLowerCase().includes(field.label.toLowerCase())
            )
            
            if (matchingField) {
              autoMapping[header] = matchingField.name
            }
          })
          
          setColumnMapping(autoMapping)
        }
      }
      reader.readAsText(file)
    }
  }, [requiredFields, recommendedFields])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.ms-excel': ['.csv'],
    },
    maxFiles: 1,
    disabled: !isMounted,
  })

  const handleColumnMapping = (field: string, value: string) => {
    setColumnMapping(prev => {
      const newMapping = { ...prev, [field]: value }
      return newMapping
    })
  }

  // Validate required field mappings using local field state
  const validateRequiredFields = () => {
    const mappedRequiredFields = localRequiredFields.filter(field => 
      Object.values(columnMapping).includes(field.name)
    )
    
    const missingRequiredFields = localRequiredFields.filter(field => 
      !Object.values(columnMapping).includes(field.name)
    )
    
    console.log('Parent validation check:', {
      localRequiredFields: localRequiredFields.map(f => f.name),
      mappedRequiredFields: mappedRequiredFields.map(f => f.name),
      missingRequiredFields: missingRequiredFields.map(f => f.name),
      columnMapping: columnMapping
    })
    
    return {
      isValid: missingRequiredFields.length === 0,
      missingRequiredFields,
      mappedRequiredFields
    }
  }

  const handleProcessLeads = async () => {
    if (!uploadedFile) return

    setIsProcessing(true)
    setUploadProgress(0)

    try {
      // Validate required field mappings
      const validation = validateRequiredFields()
      
      if (!validation?.isValid) {
        const missingFields = validation?.missingRequiredFields.map(f => f.label).join(', ')
        throw new Error(`Please map all required fields: ${missingFields}`)
      }

      setUploadProgress(20)

      // Check if LinkedIn channels are enabled for this campaign
      const hasLinkedInChannels = campaignChannels && 
        Array.isArray(campaignChannels.linkedin) && 
        campaignChannels.linkedin.length > 0

      // Use the enhanced CSV processor with duplicate handling (queue-based)
      const result = await processCSVFileWithDuplicates(
        uploadedFile,
        (progress) => setUploadProgress(20 + (progress * 0.6)), // Progress from 20% to 80%
        hasLinkedInChannels, // Pass linkedinProfileCheck based on campaign channels
        campaignId // Pass campaignId for LinkedIn account lookup
      )

      setUploadProgress(80)

      // The result contains a job ID for queue-based processing
      if (result.data && result.data.jobId) {
        // Start polling the job status
        setJobId(result.data.jobId)
        setCurrentPhase('CSV processing job queued...')
        setUploadStep(3) // Show processing step
      } else {
        // Fallback if no job ID (shouldn't happen with queue-based system)
        toast.error('No job ID received from upload service')
        setUploadStep(6) // Show error step
      }

      setCsvDataSaved(true)
    } catch (error) {
      console.error('❌ Error processing leads:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to process leads')
      setIsProcessing(false)
      setUploadStep(6) // Show error step
    }
  }

  // Handle duplicate resolution
  const handleDuplicateResolutionConfirm = async (selectedLeads: DuplicateLead[], excludedLeads: DuplicateLead[]) => {
    if (!uploadedFile) {
      toast.error('Original file not found');
      return;
    }

    setIsProcessing(true);
    setUploadProgress(0);
    setIsUploadComplete(false); // Reset upload complete state since we're starting a new process
    
    try {
      // Check if LinkedIn channels are enabled for this campaign
      const hasLinkedInChannels = campaignChannels && 
        Array.isArray(campaignChannels.linkedin) && 
        campaignChannels.linkedin.length > 0

      // Use the enhanced CSV processor to resolve duplicates with user selection
      const result = await handleDuplicateResolution(
        uploadedFile,
        selectedLeads,
        excludedLeads,
        (progress) => setUploadProgress(progress),
        hasLinkedInChannels, // Pass linkedinProfileCheck based on campaign channels
        campaignId // Pass campaignId for LinkedIn account lookup
      );

      setUploadProgress(80);

      // The result contains a job ID for queue-based processing
      if (result.data && result.data.jobId) {
        // Start polling the job status
        setJobId(result.data.jobId);
        setCurrentPhase('Processing duplicate resolution...');
        setUploadStep(3); // Show processing step
      } else {
        // Fallback if no job ID (shouldn't happen with queue-based system)
        toast.error('No job ID received from duplicate resolution service');
        setUploadStep(6); // Show error step
      }

      toast.success(`Duplicate resolution started. Processing ${selectedLeads.length} selected leads...`);
      setDuplicatesResolved(true); // Mark duplicates as resolved
    } catch (error) {
      console.error('Error resolving duplicates:', error);
      toast.error('Failed to process duplicate selections');
      setUploadStep(6); // Show error
    } finally {
      setIsProcessing(false);
    }
  };



  const resetUploadDialog = () => {
    setUploadedFile(null)
    setCsvData([])
    setColumnMapping({})
    setUploadStep(1)
    setIsProcessing(false)
    setUploadProgress(0)
    setUploadResults(null)
    setCsvDataSaved(false)
    setDuplicatesData([])
    setValidationResult(null)
    setUploadResult(null)
    setJobId(null)
    setCurrentPhase('')
    setIsUploadComplete(false)
    setDuplicatesResolved(false)
  }

  // Check if upload has changes from saved state
  const hasUploadChanges = () => {
    // For now, always consider as changed if not completed
    // This can be enhanced to compare with saved state
    return !isStepCompleted('uploadLead')
  }

  const handleNextStep = async () => {
    // If step is already completed and no changes, just navigate
    if (isStepCompleted('uploadLead') && !hasUploadChanges()) {
      console.log('✅ Step completed, navigating to configuration')
      navigateToNextStep()
      return
    }

    // Check if user has both uploaded CSV and selected a sequencer (both are mandatory)
    const hasUploadResults = uploadResults && uploadResults.total > 0
    const hasValidationResults = validationResult && validationResult.data?.validation?.valid > 0
    const hasSequencer = selectedSequencer !== null
    const hasSequenceId = searchParams.get('sequenceId')

    // Both upload and sequencer are required
    if (!isUploadCompleteWithData()) {
      toast.error('Please upload and process a CSV file before proceeding')
      return
    }

    if (!hasSequencer && !hasSequenceId) {
      toast.error('Please select a sequencer before proceeding')
      return
    }

    // If we have processed CSV data but haven't saved it yet, save it now
    if (isUploadCompleteWithData() && !csvDataSaved) {
      setIsSavingData(true)
      try {
        let leadData = {}
        
        if (hasValidationResults) {
          // Use data from validation result (new queue-based flow)
          const validationData = validationResult.data.validation
          leadData = {
            processedFileUrl: validationResult.data.processed?.fileUrl,
            originalFileUrl: validationResult.data.original?.fileUrl,
            totalLeads: validationData?.total || 0,
            validLeads: validationData?.valid || 0,
            invalidLeads: validationData?.invalid || 0,
          }
        } else if (hasUploadResults) {
          // Use data from upload results (legacy flow)
          leadData = {
            totalLeads: uploadResults.total,
            validLeads: uploadResults.valid,
            invalidLeads: uploadResults.invalid,
          }
        }

        await updateLeadListMutation.mutateAsync({
          id: campaignId,
          data: leadData
        })
        setCsvDataSaved(true)
        toast.success('Lead data saved to campaign!')
      } catch (error) {
        console.error('Failed to save lead data:', error)
        toast.error('Failed to save lead data to campaign')
        return
      } finally {
        setIsSavingData(false)
      }
    }

    // If a sequencer is selected, save it to the campaign
    if (selectedSequencer) {
      setIsSavingData(true)
      try {
        await updateCampaignMutation.mutateAsync({
          id: campaignId,
          data: {
            sequenceId: selectedSequencer.id,
          }
        })
        toast.success('Sequencer saved to campaign!')
      } catch (error) {
        console.error('Failed to save sequencer to campaign:', error)
        toast.error('Failed to save sequencer to campaign')
        return
      } finally {
        setIsSavingData(false)
      }
    }

    // Save the final state and mark as completed
    saveUploadState()
    markStepCompleted('uploadLead', {
      uploadResults,
      validationResult,
      selectedSequencer,
      csvDataSaved,
    })

    toast.success('Upload step completed successfully!')
    
    // Navigate to next step using store navigation
    navigateToNextStep()
  }

  if (!isMounted) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="w-full mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <Link href="/campaigns" className="flex items-center text-sm text-gray-600 hover:text-gray-900 mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Campaigns
        </Link>
        <h1 className="text-2xl font-bold">Upload Lead List & Select Sequencer</h1>
        <p className="text-gray-600 mt-2">Step 4 of 5: Upload your leads and choose your outreach sequence</p>
      </div>

      {/* Progress */}
      <div className="mb-8">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>Step 4 of 5</span>
          <span>{Math.round(getProgressPercentage())}%</span>
        </div>
        <Progress value={getProgressPercentage()} className="h-2" />
        <div className="flex justify-between mt-2 text-xs text-gray-500">
          <span>Create</span>
          <span>Channels</span>
          <span>ICP</span>
          <span>Upload</span>
          <span>Config</span>
        </div>
      </div>

      {/* CSV Requirements Summary */}
      {(hasRequirements() || !isClusteringEnabled) && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Info className="h-5 w-5 text-blue-600" />
              {hasRequirements() ? 'CSV Requirements Summary' : 'Standard CSV Fields'}
            </CardTitle>
            <CardDescription>
              {hasRequirements() 
                ? 'Based on your ICP analysis, here are the recommended fields for your CSV file.'
                : 'Standard fields for lead upload. You can include additional fields as needed.'
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Clustering Status */}
            <div className="mb-4 p-3 rounded-lg border">
              <div className="flex items-center gap-2 mb-2">
                <Workflow className="h-4 w-4 text-emerald-600" />
                <span className="font-medium text-sm">Processing Mode</span>
              </div>
              <div className="text-sm">
                {isClusteringEnabled() ? (
                  <div className="text-emerald-700">
                    <span className="font-medium">AI-Powered Clustering Enabled</span>
                    <p className="text-xs mt-1">
                      Your leads will be automatically categorized and clustered using AI analysis. 
                      Processing happens in the background and may take several minutes.
                    </p>
                    
                        {/* Job Status Indicator */}
                        {jobId && (
                          <div className="mt-2 p-2 bg-emerald-50 border border-emerald-200 rounded">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <Loader2 className="h-3 w-3 animate-spin text-emerald-600" />
                                <span className="text-xs font-medium text-emerald-700">
                                  Lead categorization in progress...
                                </span>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 px-2 text-xs"
                                onClick={() => {
                                  // Force a refresh of the job status
                                  window.location.reload()
                                }}
                              >
                                Refresh
                              </Button>
                            </div>
                            <div className="mt-1 text-xs text-emerald-600">
                              Phase: {getPhaseMessage(currentPhase) || 'Initializing...'}
                            </div>
                            
                            {/* LinkedIn Profile Check Indicator */}
                            {currentPhase === 'linkedin_profiles' && (
                              <div className="mt-1 p-2 bg-blue-50 border border-blue-200 rounded">
                                <div className="flex items-center gap-2">
                                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse"></div>
                                  <span className="text-xs font-medium text-blue-700">
                                    LinkedIn Profile Check Active
                                  </span>
                                </div>
                                <div className="text-xs text-blue-600 mt-1">
                                  Checking profiles for connection availability and validation...
                                </div>
                              </div>
                            )}
                            
                            <div className="mt-1 w-full bg-emerald-200 rounded-full h-1">
                              <div
                                className={`h-1 rounded-full transition-all duration-300 ${
                                  currentPhase === 'linkedin_profiles' 
                                    ? 'bg-gradient-to-r from-emerald-500 to-blue-500' 
                                    : 'bg-emerald-600'
                                }`}
                                style={{ width: `${uploadProgress}%` }}
                              ></div>
                            </div>
                            <div className="mt-1 text-xs text-emerald-600">
                              Progress: {Math.round(uploadProgress)}%
                            </div>
                            
                            {/* Estimated time remaining */}
                            {uploadProgress > 0 && uploadProgress < 100 && (
                              <div className="mt-1 text-xs text-emerald-500">
                                Estimated time remaining: {Math.ceil((100 - uploadProgress) / 10)} minutes
                              </div>
                            )}
                            
                            {/* Job ID for reference */}
                            <div className="mt-1 text-xs text-emerald-500">
                              Job ID: {jobId}
                            </div>
                          </div>
                        )}
                  </div>
                ) : (
                  <div className="text-gray-700">
                    <span className="font-medium">Standard Processing</span>
                    <p className="text-xs mt-1">
                      Leads will be processed immediately without AI clustering. 
                      Results are available instantly.
                    </p>
                    <p className="text-xs mt-1 text-gray-600">
                      This mode is faster but doesn't provide AI-powered lead categorization or clustering.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* LinkedIn Profile Check Status */}
            {campaignChannels && Array.isArray(campaignChannels.linkedin) && campaignChannels.linkedin.length > 0 && (
              <div className="mb-4 p-3 rounded-lg border border-blue-200 bg-blue-50">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="h-4 w-4 text-blue-600" />
                  <span className="font-medium text-sm text-blue-800">LinkedIn Profile Check</span>
                </div>
                <div className="text-sm text-blue-700">
                  <span className="font-medium">Enabled</span>
                  <p className="text-xs mt-1">
                    Your leads will be automatically checked against LinkedIn profiles during processing. 
                    This includes profile validation, open/closed status, and connection availability.
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-2">
                  <Star className="h-4 w-4 text-red-600" />
                  <span className="font-medium text-red-800">Required Fields</span>
                </div>
                <div className="text-2xl font-bold text-red-600">{requiredFields.length}</div>
                <div className="text-sm text-red-700">Must be included</div>
              </div>
              
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-2">
                  <Info className="h-4 w-4 text-blue-600" />
                  <span className="font-medium text-blue-800">Recommended Fields</span>
                </div>
                <div className="text-2xl font-bold text-blue-600">{recommendedFields.length}</div>
                <div className="text-sm text-blue-700">Optional but helpful</div>
              </div>
              
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="h-4 w-4 text-gray-600" />
                  <span className="font-medium text-gray-800">Total Fields</span>
                </div>
                <div className="text-2xl font-bold text-gray-600">{csvFieldsSummary?.totalFields || requiredFields.length + recommendedFields.length}</div>
                <div className="text-sm text-gray-700">Available for mapping</div>
              </div>
            </div>
            
            {reasoning && hasRequirements() && (
              <div className="mt-4 p-3 bg-gray-50 border border-gray-200 rounded-lg">
                <p className="text-sm text-gray-700">
                  <strong>AI Reasoning:</strong> {reasoning}
                </p>
              </div>
            )}
            
            {/* Help Section */}
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Info className="h-4 w-4 text-blue-600" />
                <span className="font-medium text-sm text-blue-800">How It Works</span>
              </div>
              <div className="text-xs text-blue-700 space-y-1">
                <p>• <strong>Upload:</strong> Select and map your CSV file fields</p>
                <p>• <strong>Process:</strong> System validates and processes your leads</p>
                {isClusteringEnabled() && (
                  <>
                    <p>• <strong>AI Analysis:</strong> Leads are categorized and clustered using AI</p>
                    <p>• <strong>Background Processing:</strong> Large files are processed in the background</p>
                  </>
                )}
                <p>• <strong>Results:</strong> View validation summary and proceed to sequencer selection</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Content */}
      <div className="space-y-6">
        {/* CSV Upload Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Upload Lead List
              <Badge variant="destructive" className="text-xs">Required</Badge>
            </CardTitle>
            <CardDescription>
              {searchParams.get('sequenceId')
                ? "Upload a CSV file with your leads. A sequence is already associated with this campaign."
                : "Upload a CSV file with your leads. You must also select a sequencer below to proceed."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 max-w-full overflow-hidden p-4 rounded-lg border-2 border-gray-200">
              {uploadStep === 1 && (
                <div className="space-y-4">
                  {isMounted ? (
                    <div
                      {...getRootProps()}
                      className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors max-w-full ${
                        isDragActive
                          ? "border-blue-400 bg-blue-50"
                          : "border-gray-300 hover:border-gray-400"
                      }`}
                    >
                      <input {...getInputProps()} />
                      <div className="space-y-2">
                        <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                        <div className="text-gray-500">
                          {isDragActive ? (
                            "Drop the CSV file here..."
                          ) : (
                            "Drag & drop a CSV file here, or click to browse"
                          )}
                        </div>
                        {uploadedFile && (
                          <div className="text-sm text-green-600 font-medium">
                            Selected: {uploadedFile.name}
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="border-2 border-dashed rounded-lg p-8 text-center">
                      <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                      <div className="text-gray-500">Loading upload area...</div>
                    </div>
                  )}
                </div>
              )}

              {uploadStep === 2 && csvData.length > 0 && (
                <div className="space-y-6 max-w-full">
                  {/* File Info and Change File Button */}
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <Upload className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-sm">{uploadedFile?.name}</p>
                        <p className="text-xs text-gray-500">
                          {uploadedFile?.size ? `${(uploadedFile.size / 1024).toFixed(1)} KB` : 'Unknown size'} • {csvData.length - 1} rows
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setUploadedFile(null)
                        setCsvData([])
                        setColumnMapping({})
                        setUploadStep(1)
                      }}
                    >
                      <Upload className="mr-2 h-4 w-4" />
                      Upload Different File
                    </Button>
                  </div>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Field Mapping</CardTitle>
                      <CardDescription>
                        Drag and drop your CSV columns to map them to the recommended fields based on your ICP analysis.
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <DragDropFieldMapping
                        requiredFields={localRequiredFields}
                        recommendedFields={localRecommendedFields}
                        csvHeaders={csvData[0]?.filter(header => header && header.trim() !== '') || []}
                        columnMapping={columnMapping}
                        onMappingChange={setColumnMapping}
                        onFieldsChange={(newRequired, newRecommended) => {
                          // Update the local state to reflect field changes from drag and drop
                          console.log('Fields changed:', { newRequired, newRecommended })
                          setLocalRequiredFields(newRequired)
                          setLocalRecommendedFields(newRecommended)
                        }}
                        onProcessLeads={handleProcessLeads}
                        isProcessing={isProcessing || isEnhancedProcessing}
                      />
                    </CardContent>
                  </Card>
                </div>
              )}

              {uploadStep === 3 && (
                <div className="space-y-4 text-center">
                  <Loader2 className="h-12 w-12 animate-spin mx-auto text-blue-600" />
                  <div className="space-y-2">
                    <h3 className="text-lg font-medium">
                      {jobId ? 'Processing CSV Upload...' : 'Processing Leads...'}
                    </h3>
                    <p className="text-gray-600">
                      {getPhaseMessage(currentPhase) || 'Initializing...'}
                    </p>
                    
                    {/* Progress Bar */}
                    <div className="w-full bg-gray-200 rounded-full h-3 max-w-md mx-auto">
                      <div
                        className={`h-3 rounded-full transition-all duration-500 ease-out ${
                          currentPhase === 'linkedin_profiles' 
                            ? 'bg-gradient-to-r from-blue-500 to-purple-600' 
                            : 'bg-blue-600'
                        }`}
                        style={{ width: `${uploadProgress}%` }}
                      ></div>
                    </div>
                    
                    {/* Progress Details */}
                    <div className="space-y-2">
                      <p className="text-sm text-gray-600">{Math.round(uploadProgress)}% complete</p>
                      
                      {/* LinkedIn Profile Check Specific Info */}
                      {currentPhase === 'linkedin_profiles' && (
                        <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200">
                          <div className="flex items-center justify-center gap-2 mb-2">
                            <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                            <p className="text-sm font-medium text-blue-700">LinkedIn Profile Check in Progress</p>
                          </div>
                          <p className="text-xs text-blue-600">
                            Checking LinkedIn profiles for lead validation and connection availability...
                          </p>
                          <p className="text-xs text-blue-500 mt-1">
                            This may take a few minutes depending on the number of leads.
                          </p>
                        </div>
                      )}
                      
                      {jobId && (
                        <div className="space-y-2 p-4 bg-blue-50 rounded-lg border border-blue-200">
                          <p className="text-xs text-blue-600 font-medium">CSV Processing Job</p>
                          <p className="text-xs text-blue-500">Job ID: {jobId}</p>
                          <p className="text-xs text-blue-500">
                            This process is running in the background and may take several minutes for large files.
                          </p>
                          <p className="text-xs text-blue-500">
                            You can continue using the app while this processes.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {uploadStep === 4 && duplicatesData.length > 0 && (
                <DuplicateLeadsSelector
                  duplicates={duplicatesData}
                  onConfirm={handleDuplicateResolutionConfirm}
                  onCancel={() => setUploadStep(3)}
                  isLoading={isProcessing}
                />
              )}

              {uploadStep === 5 && validationResult && (
                <ValidationSummary 
                  validationResult={validationResult} 
                  onDownload={(type) => {
                    // Handle file download if needed
                    console.log('Download requested:', type);
                  }}
                />
              )}

              {uploadStep === 6 && (
                <div className="space-y-4 text-center">
                  <AlertTriangle className="h-12 w-12 mx-auto text-red-600" />
                  <div className="space-y-2">
                    <h3 className="text-lg font-medium text-red-600">Processing Failed</h3>
                    <p className="text-gray-600">
                      There was an error processing your leads. Please try again or contact support if the problem persists.
                    </p>
                    <div className="flex justify-center gap-3">
                      <Button
                        variant="outline"
                        onClick={() => {
                          setUploadStep(2)
                          setIsProcessing(false)
                          setUploadProgress(0)
                        }}
                      >
                        Try Again
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => {
                          resetUploadDialog()
                        }}
                      >
                        Start Over
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Sequencer Selection */}
        <Card className={!isUploadComplete && !searchParams.get('sequenceId') ? 'opacity-50' : ''}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Select Sequencer
              <Badge variant="destructive" className="text-xs">Required</Badge>
            </CardTitle>
            <CardDescription>
              {!isUploadComplete && !searchParams.get('sequenceId') 
                ? "Please complete the CSV upload first before selecting a sequencer."
                : "Choose a pre-built sequencer or create a custom one. You must select a sequencer to proceed with the campaign."
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Show when sequence is already associated via sequenceId */}
            {searchParams.get('sequenceId') && (
              <div className="flex items-center gap-2 text-sm text-blue-600 bg-blue-50 p-2 rounded mb-4">
                <CheckCircle className="h-4 w-4" />
                <span>Sequence already associated with this campaign</span>
              </div>
            )}

            {selectedSequencer && (
              <div className="flex items-center gap-2 text-sm text-green-600 bg-green-50 p-2 rounded mb-4">
                <CheckCircle className="h-4 w-4" />
                <span>Sequencer selected: {selectedSequencer.name}</span>
              </div>
            )}

            {/* Show upload pending message when upload is not complete */}
            {!isUploadComplete && !searchParams.get('sequenceId') && (
              <div className="text-center py-8">
                <Loader2 className="h-12 w-12 animate-spin mx-auto text-gray-400" />
                <p className="text-gray-500 mt-4">Please complete the CSV upload first</p>
                <p className="text-sm text-gray-400 mt-2">Sequencer selection will be enabled once upload is finished</p>
              </div>
            )}

            {/* Only show sequencer options if no sequenceId is provided AND upload is complete */}
            {!searchParams.get('sequenceId') && isUploadComplete && (
              <div className="space-y-3">
                {isLoadingSequences ? (
                  <div className="text-center py-8">
                    <Loader2 className="h-12 w-12 animate-spin mx-auto text-gray-400" />
                    <p className="text-gray-500 mt-4">Loading sequencers...</p>
                  </div>
                ) : sequencesError ? (
                  <div className="text-center py-8">
                    <AlertTriangle className="h-12 w-12 mx-auto text-red-400" />
                    <p className="text-red-500 mt-4">Failed to load sequencers</p>
                    <p className="text-sm text-gray-500 mt-2">Please try again later</p>
                  </div>
                ) : sequences && sequences.length > 0 ? (
                  <>
                    {sequences.map((sequencer) => (
                      <Card
                        key={sequencer.id}
                        className={`cursor-pointer hover:bg-gray-50 transition-colors ${
                          selectedSequencer?.id === sequencer.id ? 'ring-2 ring-emerald-500' : ''
                        }`}
                        onClick={() => setSelectedSequencer(sequencer)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <Workflow className="h-5 w-5 text-emerald-600" />
                              <div>
                                <div className="font-medium">{sequencer.name || `Sequence ${sequencer.id}`}</div>
                                <div className="text-sm text-gray-500">
                                  {sequencer.sequence?.length || 0} steps • Created {new Date(sequencer.createdAt).toLocaleDateString()}
                                </div>
                              </div>
                            </div>
                            <input
                              type="radio"
                              name="sequencer"
                              value={sequencer.id}
                              checked={selectedSequencer?.id === sequencer.id}
                              onChange={() => {}}
                            />
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                    <Card
                      className="cursor-pointer hover:bg-gray-50 transition-colors border-dashed"
                      onClick={() => {
                        router.push(`/sequencer?campaignId=${campaignId}`)
                      }}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center space-x-3">
                          <Plus className="h-5 w-5 text-gray-400" />
                          <div>
                            <div className="font-medium">Create Custom Sequencer</div>
                            <div className="text-sm text-gray-500">Build a new sequence from scratch</div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </>
                ) : (
                  <div className="text-center py-8">
                    <Workflow className="h-12 w-12 mx-auto text-gray-400" />
                    <p className="text-gray-500 mt-4">No sequencers available</p>
                    <p className="text-sm text-gray-500 mt-2">Create your first sequencer to get started</p>
                    <Button
                      variant="outline"
                      className="mt-4"
                      onClick={() => {
                        router.push(`/sequencer?campaignId=${campaignId}`)
                      }}
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Create First Sequencer
                    </Button>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Requirements Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Requirements Summary</CardTitle>
            <CardDescription>
              Both requirements must be completed before proceeding to the next step.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className={`flex items-center gap-3 p-3 rounded-lg border ${
                isUploadCompleteWithData()
                  ? 'bg-green-50 border-green-200' 
                  : 'bg-red-50 border-red-200'
              }`}>
                {isUploadCompleteWithData() ? (
                  <CheckCircle className="h-5 w-5 text-green-600" />
                ) : (
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                )}
                <div>
                  <div className="font-medium text-sm">Lead List Upload</div>
                  <div className="text-xs text-gray-600">
                    {getUploadSummary() 
                      ? `${getUploadSummary()?.valid || 0} valid leads uploaded`
                      : 'No leads uploaded yet'
                    }
                  </div>
                </div>
              </div>
              
              <div className={`flex items-center gap-3 p-3 rounded-lg border ${
                (selectedSequencer || searchParams.get('sequenceId'))
                  ? 'bg-green-50 border-green-200' 
                  : 'bg-red-50 border-red-200'
              }`}>
                {(selectedSequencer || searchParams.get('sequenceId')) ? (
                  <CheckCircle className="h-5 w-5 text-green-600" />
                ) : (
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                )}
                <div>
                  <div className="font-medium text-sm">Sequencer Selection</div>
                  <div className="text-xs text-gray-600">
                    {selectedSequencer 
                      ? selectedSequencer.name
                      : searchParams.get('sequenceId')
                        ? 'Sequence already associated'
                        : 'No sequencer selected yet'
                    }
                  </div>
                </div>
              </div>
            </div>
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
            disabled={
              isSavingData || 
              !isUploadComplete || 
              !isUploadCompleteWithData() || 
              !(selectedSequencer || searchParams.get('sequenceId'))
            }
            className="min-w-[120px]"
          >
            {isSavingData ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : isStepCompleted('uploadLead') ? (
              <>
                Continue to Configuration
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
      </div>
    </div>
  )
} 