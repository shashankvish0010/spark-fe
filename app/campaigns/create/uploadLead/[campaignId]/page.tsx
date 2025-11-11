"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import { useRouter, useParams, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, ArrowRight, Loader2, Upload, CheckCircle, AlertTriangle, Workflow, Plus } from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"
import { useDropzone } from "react-dropzone"
import { useUpdateCampaignLeadList, useCampaignSequences, useUpdateCampaign, useCampaignChannels } from "@/features/campaigns"
import { useEnhancedCSVProcessor, useJobStatus } from "@/features/uploads"
import { DuplicateLeadsSelector } from "@/components/DuplicateLeadsSelector"
import { ValidationSummary } from "@/components/ValidationSummary"
import { DuplicatesFoundResponse, ValidationResponse, DuplicateLead } from "@/src/features/uploads/calls"
import { useCampaignCreationStore } from "@/stores/campaign-creation-store"
import { useCampaignNavigation } from "@/hooks/use-campaign-navigation"
import { useBriefs, useGetPromptsForOffer, useSyncCampaignWithOffer, UserPromptsData } from "@/src/features/ai"
import { OfferSelection } from "@/components/campaigns/create/OfferSelection"
import { VariableMapping } from "@/components/campaigns/create/VariableMapping"
import { OfferVariableMappingModal } from "@/components/campaigns/create/OfferVariableMappingModal"
import { CsvColumnMappingModal } from "@/components/campaigns/create/CsvColumnMappingModal"
import { validateAndMapCsvHeaders, RequiredColumns } from "@/src/utils/csv-upload"

export default function UploadLeadPage() {
  const router = useRouter()
  const params = useParams()
  const searchParams = useSearchParams()
  const [isMounted, setIsMounted] = useState(false)
  const campaignId = params.campaignId as string

  const { data: campaignChannels } = useCampaignChannels(campaignId)

  const { setCurrentStep, markStepCompleted, isStepCompleted, setUploadLeadData, getUploadLeadData} = useCampaignCreationStore()
  const { getProgressPercentage, navigateToNextStep, navigateToPreviousStep } = useCampaignNavigation()
  
  // Upload state
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [csvData, setCsvData] = useState<string[][]>([])
  const [uploadStep, setUploadStep] = useState(1)
  const [isProcessing, setIsProcessing] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadResults, setUploadResults] = useState<any>(null)
  const [csvDataSaved, setCsvDataSaved] = useState(false)
  
  // New state for enhanced flow
  const [duplicatesData, setDuplicatesData] = useState<DuplicateLead[]>([])
  const [validationResult, setValidationResult] = useState<ValidationResponse | null>(null)
  const [isColumnMappingModalOpen, setIsColumnMappingModalOpen] = useState(false)
  const [columnMappingSuggestion, setColumnMappingSuggestion] = useState<Record<string, string>>({})
  const [requiredMappingColumns, setRequiredMappingColumns] = useState<{ key: string; label: string }[]>([])

  // Offer selection state
  const [selectedOffer, setSelectedOffer] = useState<any>(null)
  const [variableMapping, setVariableMapping] = useState<Record<string, string>>({})
  const [isVariableMappingModalOpen, setIsVariableMappingModalOpen] = useState(false)

  // New state for queue-based system
  const [jobId, setJobId] = useState<string | null>(null)
  const [currentPhase, setCurrentPhase] = useState<string>('')
  const [isUploadComplete, setIsUploadComplete] = useState(false)
  const [duplicatesResolved, setDuplicatesResolved] = useState(false)

  // Sequencer state
  const [selectedSequencer, setSelectedSequencer] = useState<any>(null)
  const [isSavingData, setIsSavingData] = useState(false)

  // Fetch offers
  const { data: briefsData, isLoading: isLoadingBriefs, error: briefsError } = useBriefs({ page: 1, limit: 100 })
  const offers = briefsData?.briefs || []

  // Fetch prompts for selected offer
  const { data: promptsData, isLoading: isLoadingPrompts } = useGetPromptsForOffer(selectedOffer?.id, {
    enabled: !!selectedOffer,
  })

  const syncCampaignWithOfferMutation = useSyncCampaignWithOffer()

  // Helper function to save current upload state to store
  const saveUploadState = useCallback(() => {
    const currentState = {
      uploadStep,
      uploadResults,
      validationResult,
      selectedSequencer,
      isUploadComplete,
      csvDataSaved,
      jobId,
      selectedOffer,
      variableMapping,
      csvData: csvData.length > 0 ? csvData : undefined,
      uploadedFile: uploadedFile ? {
        name: uploadedFile.name,
        size: uploadedFile.size,
        type: uploadedFile.type,
      } : undefined,
    }
    
    setUploadLeadData(currentState)
  }, [
    uploadStep, uploadResults, validationResult, 
    selectedSequencer, isUploadComplete, csvDataSaved, jobId, 
    selectedOffer, variableMapping,
        csvData, uploadedFile, setUploadLeadData
  ])

  useEffect(() => {
    setCurrentStep('uploadLead')
  }, [setCurrentStep])

  // Save state when key values change
  useEffect(() => {
    if (isMounted) {
      saveUploadState()
    }
  }, [uploadStep, isUploadComplete, csvDataSaved, selectedSequencer, selectedOffer, variableMapping, isMounted, saveUploadState])

  // Load saved data if step is completed OR if we have saved data
  useEffect(() => {
    const savedData = getUploadLeadData()
    
    if (savedData && Object.keys(savedData).length > 0) {
      if (savedData.uploadStep) setUploadStep(savedData.uploadStep)
      if (savedData.uploadResults) setUploadResults(savedData.uploadResults)
      if (savedData.validationResult) setValidationResult(savedData.validationResult)
      if (savedData.selectedSequencer) setSelectedSequencer(savedData.selectedSequencer)
      if (savedData.isUploadComplete) setIsUploadComplete(savedData.isUploadComplete)
      if (savedData.csvDataSaved) setCsvDataSaved(savedData.csvDataSaved)
      if (savedData.jobId) setJobId(savedData.jobId)
      if (savedData.selectedOffer) setSelectedOffer(savedData.selectedOffer)
      if (savedData.variableMapping) setVariableMapping(savedData.variableMapping)
      if (savedData.csvData && savedData.csvData.length > 0) setCsvData(savedData.csvData)
      
      toast.success('Upload state restored from previous session')
    }
  }, [getUploadLeadData, isStepCompleted])

  // Handle offer selection - opens modal for variable mapping
  const handleOfferSelect = (offer: any) => {
    setSelectedOffer(offer)
    // Modal will open via useEffect when prompts are loaded
  }

  // Auto-select offer if returning from creation
  useEffect(() => {
    const offerIdFromQuery = searchParams.get('offerId')
    if (offerIdFromQuery && offers.length > 0 && !selectedOffer) {
      const offer = offers.find((o: any) => o.id === offerIdFromQuery)
      if (offer) {
        handleOfferSelect(offer)
        // Clear the query parameter
        const newParams = new URLSearchParams(searchParams.toString())
        newParams.delete('offerId')
        const newUrl = newParams.toString() ? `?${newParams.toString()}` : ''
        router.replace(`/campaigns/create/uploadLead/${campaignId}${newUrl}`)
      }
    }
  }, [searchParams, offers, selectedOffer, router, campaignId])

  // Handle variable mapping proceed - syncs offer with campaign
  const handleVariableMappingProceed = async (mapping: Record<string, string>) => {
    if (!selectedOffer) {
      toast.error('No offer selected')
      return
    }

    setVariableMapping(mapping)

    try {
      await syncCampaignWithOfferMutation.mutateAsync({
        id: selectedOffer.id,
        data: { campaignId, variables: mapping },
      })
      toast.success('Campaign synced with offer successfully!')
      setIsVariableMappingModalOpen(false)
    } catch (error) {
      toast.error('Failed to sync campaign with offer')
      console.error('Sync error:', error)
    }
  }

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

  // Handle job status updates
  useEffect(() => {
    if (jobStatus) {
      const { status, progress, currentPhase: jobCurrentPhase, result } = jobStatus

      if (jobCurrentPhase && jobCurrentPhase !== currentPhase) {
        setCurrentPhase(jobCurrentPhase)
      }

      if (progress) {
        setUploadProgress(progress)
      }

      if (status === 'completed' && result) {
        setIsProcessing(false)
        setJobId(null)
        setUploadProgress(100)

        // Check if we have duplicates that need user selection
        if (result.duplicates && result.duplicates.hasDuplicates && result.duplicates.duplicates.length > 0 && uploadStep !== 4) {
          setDuplicatesData(result.duplicates.duplicates)
          setUploadStep(4)
          toast.warning('Duplicate leads found. Please resolve them to continue.')
        } else {
          // No duplicates or duplicates already handled, show validation summary
          const validationResponse: ValidationResponse = {
            message: 'Processing completed successfully',
            data: result
          }
          setValidationResult(validationResponse)
          setIsUploadComplete(true)
          
          if (result.validation && result.validation.valid > 0) {
            setUploadStep(5)
            toast.success('CSV processed successfully!')
          } else {
            setUploadStep(5)
            toast.error('No valid leads found in the CSV.')
          }
        }
      } else if (status === 'failed') {
        setIsProcessing(false)
        setJobId(null)
        setUploadStep(6)
        toast.error(jobStatus.error || 'CSV processing failed')
      }
    }
  }, [jobStatus, currentPhase])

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

  const isUploadCompleteWithData = () => {
    return (uploadResults && uploadResults.total > 0) || (validationResult && validationResult.data?.validation?.valid > 0)
  }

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

  const allPromptVariables = useMemo(() => {
    if (!promptsData) return []
    
    // Handle both structures: direct array or wrapped in { prompts: [...] }
    let prompts: any[] = []
    if (Array.isArray(promptsData)) {
      // API returns data as array directly: [{ id, prompt, variables, ... }, ...]
      prompts = promptsData
    } else if (promptsData && typeof promptsData === 'object' && 'prompts' in promptsData) {
      // Legacy structure: { prompts: [...], pagination: {...} }
      prompts = (promptsData as any).prompts || []
    } else {
      return []
    }
    
    if (!Array.isArray(prompts) || prompts.length === 0) return []
    
    const variables = new Set<string>()
    
    prompts.forEach((prompt: any) => {
      // Priority 1: Use variables array if provided by API
      // Variables come as array of strings like ["Role", "website"]
      if (prompt.variables && Array.isArray(prompt.variables)) {
        prompt.variables.forEach((variable: string) => {
          // Ensure variable is in {{variable}} format
          const formattedVar = variable.startsWith('{{') && variable.endsWith('}}') 
            ? variable 
            : `{{${variable}}}`
          variables.add(formattedVar)
        })
      } else {
        // Priority 2: Extract variables from prompt text using regex
        const matches = prompt.prompt.match(/{{(.*?)}}/g)
        if (matches) {
          matches.forEach((match: string) => {
            variables.add(match)
          })
        }
      }
    })
    
    return Array.from(variables)
  }, [promptsData])

  // Open modal when prompts are loaded and offer is selected (with variables)
  // Only open if mapping hasn't been done yet
  useEffect(() => {
    if (selectedOffer && csvData.length > 0 && allPromptVariables.length > 0 && !isVariableMappingModalOpen) {
      // Check if variables are already mapped
      const allMapped = allPromptVariables.every(v => variableMapping[v] && variableMapping[v].trim() !== '')
      if (!allMapped) {
        setIsVariableMappingModalOpen(true)
      }
    }
  }, [selectedOffer, csvData, allPromptVariables, isVariableMappingModalOpen, variableMapping])

  const parseCSV = (text: string): string[][] => {
    const lines = text.split('\n')
    const parseCSVLine = (line: string): string[] => {
      const result: string[] = [];
      let current = '';
      let inQuotes = false;
      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
          if (inQuotes && line[i + 1] === '"') {
            current += '"';
            i++;
          } else {
            inQuotes = !inQuotes;
          }
        } else if (char === ',' && !inQuotes) {
          result.push(current.trim());
          current = '';
        } else {
          current += char;
        }
      }
      result.push(current.trim());
      return result;
    };
    return lines.map(line => parseCSVLine(line))
  }

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    if (file) {
      setUploadedFile(file)
      const reader = new FileReader()
      reader.onload = (e) => {
        const text = e.target?.result as string
        const parsed = parseCSV(text)
        setCsvData(parsed)
        setUploadStep(2)
      }
      reader.readAsText(file)
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'text/csv': ['.csv'] },
    maxFiles: 1,
    disabled: !isMounted,
  })

  const handleProcessLeads = async () => {
    if (!uploadedFile) return

    setIsProcessing(true)
    setUploadProgress(0)

    try {
      setUploadProgress(20)

      const hasLinkedInChannels = campaignChannels && 
        Array.isArray(campaignChannels.linkedin) && 
        campaignChannels.linkedin.length > 0
      
      const hasEmailChannels = campaignChannels &&
        Array.isArray(campaignChannels.emails) &&
        campaignChannels.emails.length > 0
      
      const requiredCols: RequiredColumns = {
        email: hasEmailChannels ?? false,
        linkedinUrl: hasLinkedInChannels ?? false,
      }

      // Validate CSV headers before proceeding
      if (csvData.length === 0) {
        toast.error("CSV data is empty. Please upload a valid CSV.")
        setIsProcessing(false)
        setUploadStep(6)
        return
      }

      const headerValidation = validateAndMapCsvHeaders(csvData[0], requiredCols)

      if (!headerValidation.isValid) {
        setColumnMappingSuggestion(headerValidation.suggestedMapping)
        setRequiredMappingColumns(headerValidation.missingRequired.map(key => ({
          key,
          label: key === 'email' ? 'Email' : 'LinkedIn Profile URL'
        })))
        setIsColumnMappingModalOpen(true)
        setIsProcessing(false)
        return
      }

      // Apply any suggested mappings to the CSV data before uploading
      const processedCsvData = csvData.map((row, rowIndex) => {
        if (rowIndex === 0) { // Header row
          const newHeaderRow = [...row];
          for (const key in headerValidation.suggestedMapping) {
            const originalHeader = headerValidation.suggestedMapping[key];
            const originalIndex = row.indexOf(originalHeader);
            if (originalIndex !== -1) {
              newHeaderRow[originalIndex] = key; // Rename the column
            }
          }
          return newHeaderRow;
        } else {
          return row;
        }
      });

      // Convert the processed CSV data back to a File object
      const processedCsvBlob = new Blob(
        [processedCsvData.map(row => row.join(',')).join('\n')],
        { type: 'text/csv' }
      );
      const processedFile = new File([processedCsvBlob], uploadedFile.name, { type: 'text/csv' });

      const result = await processCSVFileWithDuplicates(
        processedFile, // Use the processed file
        (progress) => setUploadProgress(20 + (progress * 0.6)),
        hasLinkedInChannels,
        campaignId
      )

      if (result.data && result.data.jobId) {
        setJobId(result.data.jobId)
        setUploadStep(3)
      } else {
        toast.error('No job ID received from upload service')
        setUploadStep(6)
      }

      setCsvDataSaved(true)
    } catch (error) {
      console.error('❌ Error processing leads:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to process leads')
      setIsProcessing(false)
      setUploadStep(6)
    }
  }

  const handleDuplicateResolutionConfirm = async (selectedLeads: DuplicateLead[], excludedLeads: DuplicateLead[]) => {
    if (!uploadedFile) {
      toast.error('Original file not found');
      return;
    }

    setIsProcessing(true);
    setUploadProgress(0);
    setIsUploadComplete(false);
    
    try {
      const hasLinkedInChannels = campaignChannels && 
        Array.isArray(campaignChannels.linkedin) && 
        campaignChannels.linkedin.length > 0

      const result = await handleDuplicateResolution(
        uploadedFile,
        selectedLeads,
        excludedLeads,
        (progress) => setUploadProgress(progress),
        hasLinkedInChannels,
        campaignId
      );

      if (result.data && result.data.jobId) {
        setJobId(result.data.jobId);
        setUploadStep(3);
      } else {
        toast.error('No job ID received from duplicate resolution service');
        setUploadStep(6);
      }

      toast.success(`Duplicate resolution started. Processing ${selectedLeads.length} selected leads...`);
      setDuplicatesResolved(true);
    } catch (error) {
      console.error('Error resolving duplicates:', error);
      toast.error('Failed to process duplicate selections');
      setUploadStep(6);
    } finally {
      setIsProcessing(false);
    }
  };

  const resetUploadDialog = () => {
    setUploadedFile(null)
    setCsvData([])
    setUploadStep(1)
    setIsProcessing(false)
    setUploadProgress(0)
    setUploadResults(null)
    setCsvDataSaved(false)
    setDuplicatesData([])
    setValidationResult(null)
    setJobId(null)
    setCurrentPhase('')
    setIsUploadComplete(false)
    setDuplicatesResolved(false)
    setSelectedOffer(null)
    setVariableMapping({})
  }

  const hasUploadChanges = () => {
    return !isStepCompleted('uploadLead')
  }

  const handleNextStep = async () => {
    if (isStepCompleted('uploadLead') && !hasUploadChanges()) {
      navigateToNextStep()
      return
    }

    const hasSequencer = selectedSequencer !== null
    const hasSequenceId = searchParams.get('sequenceId')
    const allVariablesMapped = allPromptVariables.length === 0 || allPromptVariables.every(v => variableMapping[v])

    if (!isUploadCompleteWithData()) {
      toast.error('Please upload and process a CSV file before proceeding')
      return
    }
    
    // Offer selection is optional, but if selected, ensure variables are mapped
    if (selectedOffer) {
      if (!allVariablesMapped && allPromptVariables.length > 0) {
        toast.error('Please map all variables from the offer prompts to the CSV columns')
        // Open the modal if variables aren't mapped
        setIsVariableMappingModalOpen(true)
        return
      }
      
      // Sync offer with campaign if variables are mapped
      if (allPromptVariables.length > 0 && Object.keys(variableMapping).length > 0) {
        try {
          await syncCampaignWithOfferMutation.mutateAsync({
            id: selectedOffer.id,
            data: { campaignId, variables: variableMapping },
          })
        } catch (error) {
          console.error('Sync error:', error)
          // Don't block progression if sync fails, just log the error
        }
      }
    }
    if (!hasSequencer && !hasSequenceId) {
      toast.error('Please select a sequencer before proceeding')
      return
    }

    // Update campaign with sequenceId if a sequencer is selected
    const sequenceIdToUpdate = selectedSequencer?.id || searchParams.get('sequenceId')
    if (sequenceIdToUpdate) {
      try {
        await updateCampaignMutation.mutateAsync({
          id: campaignId,
          data: { sequenceId: sequenceIdToUpdate },
        })
      } catch (error) {
        console.error('Error updating campaign with sequenceId:', error)
        toast.error('Failed to update campaign with sequencer')
        return
      }
    }

    saveUploadState()
    markStepCompleted('uploadLead', {
      uploadResults,
      validationResult,
      selectedSequencer,
      csvDataSaved,
    })

    toast.success('Upload step completed successfully!')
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
    <div className="w-full max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="mb-6">
        <Link href="/campaigns" className="flex items-center text-sm text-gray-600 hover:text-gray-900 mb-3">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Campaigns
        </Link>
        <h1 className="text-xl font-bold">Upload Lead List & Select Offer</h1>
        <p className="text-gray-600 text-sm mt-2">Step 3 of 4: Upload your leads and choose your offer</p>
      </div>

      {/* Progress */}
      <div className="mb-6">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span className="font-medium">Step 3 of 4</span>
          <span className="font-medium">{Math.round(getProgressPercentage())}%</span>
        </div>
        <Progress value={getProgressPercentage()} className="h-2" />
        <div className="flex justify-between mt-3 text-xs text-gray-500">
          <span>Create</span>
          <span>Channels</span>
          <span>Upload</span>
          <span>Config</span>
        </div>
      </div>

      {/* Content */}
      <div className="space-y-4">
        {/* CSV Upload Section */}
        <Card className="border shadow-sm">
          <CardHeader className="p-5">
            <CardTitle className="flex items-center gap-2 text-lg">
              <div className="p-2 rounded-lg bg-primary/10">
                <Upload className="h-4 w-4 text-primary" />
              </div>
              Upload Lead List
              <Badge variant="destructive" className="text-xs">Required</Badge>
            </CardTitle>
            <CardDescription className="text-sm">
              Upload a CSV file with your leads. You must also select an offer below to proceed.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5 pt-0">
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
                        setUploadStep(1)
                      }}
                    >
                      <Upload className="mr-2 h-4 w-4" />
                      Upload Different File
                    </Button>
                  </div>

                  <Button onClick={handleProcessLeads} disabled={isProcessing || isEnhancedProcessing}>
                    {isProcessing || isEnhancedProcessing ? 'Processing...' : 'Process Leads'}
                  </Button>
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
                    <div className="w-full bg-gray-200 rounded-full h-3 max-w-md mx-auto">
                      <div
                        className={`h-3 rounded-full transition-all duration-500 ease-out bg-blue-600`}
                        style={{ width: `${uploadProgress}%` }}
                      ></div>
                    </div>
                    <p className="text-sm text-gray-600">{Math.round(uploadProgress)}% complete</p>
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
                  onDownload={() => {}}
                />
              )}

              {uploadStep === 6 && (
                <div className="space-y-4 text-center">
                  <AlertTriangle className="h-12 w-12 mx-auto text-red-600" />
                  <div className="space-y-2">
                    <h3 className="text-lg font-medium text-red-600">Processing Failed</h3>
                    <p className="text-gray-600">
                      There was an error processing your leads. Please try again or contact support.
                    </p>
                    <div className="flex justify-center gap-3">
                      <Button variant="outline" onClick={() => setUploadStep(2)}>Try Again</Button>
                      <Button variant="outline" onClick={resetUploadDialog}>Start Over</Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <OfferSelection 
          offers={offers}
          selectedOffer={selectedOffer}
          onSelectOffer={handleOfferSelect}
          isLoading={isLoadingBriefs}
          error={briefsError}
          disabled={!isUploadComplete}
          campaignId={campaignId}
        />

        {/* Selected Offer Status with Edit Mapping Button */}
        {selectedOffer && csvData.length > 0 && (
          <Card className="border shadow-sm">
            <CardHeader className="p-5">
              <CardTitle className="flex items-center justify-between text-lg">
                <span>Selected Offer: {selectedOffer.name || `Offer ${selectedOffer.id}`}</span>
                <div className="flex items-center gap-2">
                  {isLoadingPrompts ? (
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Loading prompts...</span>
                    </div>
                  ) : allPromptVariables.length > 0 ? (
                    <>
                      {allPromptVariables.every(v => variableMapping[v] && variableMapping[v].trim() !== '') ? (
                        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-300">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Variables Mapped
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-300">
                          <AlertTriangle className="h-3 w-3 mr-1" />
                          Mapping Required
                        </Badge>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setIsVariableMappingModalOpen(true)}
                      >
                        {allPromptVariables.every(v => variableMapping[v] && variableMapping[v].trim() !== '') ? 'Edit Mapping' : 'Map Variables'}
                      </Button>
                    </>
                  ) : (
                    <Badge variant="outline" className="bg-gray-50 text-gray-600 border-gray-300">
                      No variables found
                    </Badge>
                  )}
                </div>
              </CardTitle>
              {selectedOffer.description && (
                <CardDescription className="mt-2">
                  {selectedOffer.description}
                </CardDescription>
              )}
            </CardHeader>
          </Card>
        )}

        {/* Variable Mapping Modal */}
        {selectedOffer && csvData.length > 0 && allPromptVariables.length > 0 && (
          <OfferVariableMappingModal
            isOpen={isVariableMappingModalOpen}
            onClose={() => {
              setIsVariableMappingModalOpen(false)
              // Optionally clear selected offer if user cancels
              // setSelectedOffer(null)
            }}
            variables={allPromptVariables}
            csvHeaders={csvData[0]}
            existingMapping={variableMapping}
            onProceed={handleVariableMappingProceed}
          />
        )}

        {/* Sequencer Selection */}
        <Card className={`border shadow-sm ${!isUploadComplete ? 'opacity-50' : ''}`}>
          <CardHeader className="p-5">
            <CardTitle className="flex items-center gap-2 text-lg">
              <div className="p-2 rounded-lg bg-primary/10">
                <Workflow className="h-4 w-4 text-primary" />
              </div>
              Select Sequencer
              <Badge variant="destructive" className="text-xs">Required</Badge>
            </CardTitle>
            <CardDescription className="text-sm">
              {!isUploadComplete 
                ? "Please complete the CSV upload first before selecting a sequencer."
                : "Choose a pre-built sequencer or create a custom one."
              }
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5 pt-0">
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
            {!isUploadComplete && !searchParams.get('sequenceId') && (
              <div className="text-center py-8">
                <Loader2 className="h-12 w-12 animate-spin mx-auto text-gray-400" />
                <p className="text-gray-500 mt-4">Please complete the CSV upload first</p>
              </div>
            )}
            {!searchParams.get('sequenceId') && isUploadComplete && (
              <div className="space-y-3">
                {isLoadingSequences ? (
                  <div className="text-center py-8"><Loader2 className="h-12 w-12 animate-spin mx-auto text-gray-400" /><p className="text-gray-500 mt-4">Loading sequencers...</p></div>
                ) : sequencesError ? (
                  <div className="text-center py-8"><AlertTriangle className="h-12 w-12 mx-auto text-red-400" /><p className="text-red-500 mt-4">Failed to load sequencers</p></div>
                ) : sequences && sequences.length > 0 ? (
                  <>
                    {sequences.map((sequencer) => (
                      <Card key={sequencer.id} className={`cursor-pointer hover:bg-gray-50 ${selectedSequencer?.id === sequencer.id ? 'ring-2 ring-emerald-500' : ''}`} onClick={() => setSelectedSequencer(sequencer)}>
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3"><Workflow className="h-5 w-5 text-emerald-600" /><div><div className="font-medium">{sequencer.name || `Sequence ${sequencer.id}`}</div><div className="text-sm text-gray-500">{sequencer.sequence?.length || 0} steps • Created {new Date(sequencer.createdAt).toLocaleDateString()}</div></div></div>
                            <input type="radio" name="sequencer" value={sequencer.id} checked={selectedSequencer?.id === sequencer.id} onChange={() => {}}/>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                    <Card className="cursor-pointer hover:bg-gray-50 border-dashed" onClick={() => router.push(`/sequencer?campaignId=${campaignId}`)}>
                      <CardContent className="p-4"><div className="flex items-center space-x-3"><Plus className="h-5 w-5 text-gray-400" /><div><div className="font-medium">Create Custom Sequencer</div><div className="text-sm text-gray-500">Build a new sequence from scratch</div></div></div></CardContent>
                    </Card>
                  </>
                ) : (
                  <div className="text-center py-8"><Workflow className="h-12 w-12 mx-auto text-gray-400" /><p className="text-gray-500 mt-4">No sequencers available</p><Button variant="outline" className="mt-4" onClick={() => router.push(`/sequencer?campaignId=${campaignId}`)}><Plus className="mr-2 h-4 w-4" />Create First Sequencer</Button></div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Requirements Summary */}
        <Card className="border shadow-sm">
          <CardHeader className="p-5">
            <CardTitle className="flex items-center gap-2 text-lg">
              <div className="p-2 rounded-lg bg-primary/10">
                <CheckCircle className="h-4 w-4 text-primary" />
              </div>
              Requirements Summary
            </CardTitle>
            <CardDescription className="text-sm">
              Both requirements must be completed before proceeding.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5 pt-0">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className={`flex items-center gap-3 p-3 rounded-lg border ${isUploadCompleteWithData() ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                {isUploadCompleteWithData() ? <CheckCircle className="h-5 w-5 text-green-600" /> : <AlertTriangle className="h-5 w-5 text-red-600" />}
                <div>
                  <div className="font-medium text-sm">Lead List Upload</div>
                  <div className="text-xs text-gray-600">{getUploadSummary() ? `${getUploadSummary()?.valid || 0} valid leads uploaded` : 'No leads uploaded yet'}</div>
                </div>
              </div>
              <div className={`flex items-center gap-3 p-3 rounded-lg border ${(selectedSequencer || searchParams.get('sequenceId')) ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                {(selectedSequencer || searchParams.get('sequenceId')) ? <CheckCircle className="h-5 w-5 text-green-600" /> : <AlertTriangle className="h-5 w-5 text-red-600" />}
                <div>
                  <div className="font-medium text-sm">Sequencer Selection</div>
                  <div className="text-xs text-gray-600">{selectedSequencer ? selectedSequencer.name : searchParams.get('sequenceId') ? 'Sequence associated' : 'No sequencer selected yet'}</div>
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
            className="h-10 font-medium"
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
              !(selectedSequencer || searchParams.get('sequenceId')) ||
              (selectedOffer && allPromptVariables.length > 0 && !allPromptVariables.every(v => variableMapping[v]))
            }
            className="min-w-[120px] h-10 font-medium shadow-sm"
          >
            {isSavingData ? (
              <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Saving...</>
            ) : isStepCompleted('uploadLead') ? (
              <>Continue to Configuration<ArrowRight className="ml-2 h-4 w-4" /></>
            ) : (
              <>Next Step<ArrowRight className="ml-2 h-4 w-4" /></>
            )}
          </Button>
        </div>
      </div>

      {/* CSV Column Mapping Modal */}
      {isColumnMappingModalOpen && csvData.length > 0 && (
        <CsvColumnMappingModal
          isOpen={isColumnMappingModalOpen}
          onClose={() => setIsColumnMappingModalOpen(false)}
          requiredColumns={requiredMappingColumns}
          csvHeaders={csvData[0]}
          existingMapping={columnMappingSuggestion}
          onProceed={async (newMapping) => {
            // Update csvData with new column names
            const newCsvData = csvData.map((row, rowIndex) => {
              if (rowIndex === 0) { // Header row
                const updatedHeaderRow = [...row];
                for (const requiredKey in newMapping) {
                  const mappedHeader = newMapping[requiredKey];
                  const originalIndex = row.indexOf(mappedHeader);
                  if (originalIndex !== -1) {
                    updatedHeaderRow[originalIndex] = requiredKey; // Rename the column
                  }
                }
                return updatedHeaderRow;
              } else {
                return row;
              }
            });
            setCsvData(newCsvData);
            setIsColumnMappingModalOpen(false);
            // After mapping, re-trigger the lead processing
            await handleProcessLeads();
          }}
        />
      )}
    </div>
  )
} 