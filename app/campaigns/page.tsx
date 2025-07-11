"use client"

import { useState, useCallback, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Progress } from "@/components/ui/progress"
import {
  Plus,
  Play,
  Pause,
  Mail,
  MessageSquare,
  Smartphone,
  Calendar,
  MoreHorizontal,
  Users,
  Workflow,
  ExternalLink,
  CheckCircle,
  AlertCircle,
  Loader2,
  Upload,
  FileText,
  X,
  Download,
  AlertTriangle,
} from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import Link from "next/link"
import { 
  useCampaigns, 
  useCreateCampaign, 
  useUpdateCampaignStatus, 
  useDeleteCampaign,
  useSyncCampaignConfig,
  useUpdateCampaignLeadList,
  CreateCampaignRequest,
  CampaignChannel,
  CampaignStatus,
  Campaign,
  useSyncCampaignChannels
} from "@/features/campaigns"
import { useConnectedAccounts } from "@/features/user-accounts"
import { useDropzone } from "react-dropzone"
import { Table, TableHeader, TableBody, TableCell, TableHead, TableRow } from "@/components/ui/table"
import { 
  useUploadCSV, 
  useUploadProcessedCSV, 
  useCSVProcessor,
  parseCSV,
  validateCSVFile,
  EmailValidationSummary,
  ColumnMapping
} from '@/src/features/uploads'
import { toast } from "sonner"
import { Pill } from "@/components/ui/pill"
import { apiClient, API_ENDPOINTS } from '@/src/lib/api'

// Mock sequencer options
const sequencerOptions = [
  { id: "seq_1", name: "High Net Worth Outreach", description: "Multi-channel sequence for high-value prospects" },
  { id: "seq_2", name: "Quick Follow-up", description: "Simple 2-step email sequence" },
  { id: "seq_3", name: "LinkedIn + Email Combo", description: "Professional networking approach" },
  { id: "seq_4", name: "SMS + Email Hybrid", description: "Text and email combination" },
]

// Extended form data interface for UI state management
interface CampaignFormData {
  name: string
  description: string
  channels: CampaignChannel[]
  connectedChannels: { email: boolean; linkedin: boolean; sms: boolean }
  dailyLimit: number
  timeZone: string
  sendingWindow: string
  startDate: string
  advancedSettings: {
    autoStopOnReply: boolean
    channelSpacing: boolean
    personalization: boolean
    trackEngagement: boolean
  }
  sequences: Array<{ id: string; name: string; description: string }>
  uploadResults?: {
    originalFileUrl?: string
    processedFileUrl?: string
    totalLeads: number
    validLeads: number
    invalidLeads: number
  }
}

export default function CampaignsPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isMounted, setIsMounted] = useState(false)
  
  const [activeTab, setActiveTab] = useState("all")
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [campaignStep, setCampaignStep] = useState(1)
  const [isProcessingStep, setIsProcessingStep] = useState(false)
  const [processingMessage, setProcessingMessage] = useState("")
  const [createdCampaignId, setCreatedCampaignId] = useState<string | null>(null)

  // CSV Upload state
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [csvData, setCsvData] = useState<string[][]>([])
  const [columnMapping, setColumnMapping] = useState<Record<string, string>>({})
  const [uploadStep, setUploadStep] = useState(1)
  const [isProcessing, setIsProcessing] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadResults, setUploadResults] = useState<{
    total: number
    valid: number
    invalid: number
    issues: string[]
    originalFileUrl?: string
    processedFileUrl?: string
    validation?: EmailValidationSummary
  } | null>(null)

  // Selected channels state for pills
  const [selectedChannels, setSelectedChannels] = useState<{
    email: string[]
    linkedin: string[]
    sms: string[]
  }>({
    email: [],
    linkedin: [],
    sms: []
  })

  // Form state
  const [formData, setFormData] = useState<CampaignFormData>({
    name: "",
    description: "",
    channels: [],
    connectedChannels: { email: false, linkedin: false, sms: false },
    dailyLimit: 50,
    timeZone: "est",
    sendingWindow: "business-hours",
    startDate: new Date().toISOString().split('T')[0],
    advancedSettings: {
      autoStopOnReply: true,
      channelSpacing: true,
      personalization: true,
      trackEngagement: true,
    },
    sequences: [],
    uploadResults: undefined,
  })

  // API hooks
  const { data: campaignsData, isLoading, error } = useCampaigns({
    status: activeTab === "all" ? undefined : activeTab,
  })

  // Log campaigns data when it changes
  useEffect(() => {
    console.log('📤 CAMPAIGNS API: Fetching campaigns with filter:', {
      status: activeTab === "all" ? undefined : activeTab,
    })
    if (campaignsData) {
      console.log('✅ CAMPAIGNS API: Campaigns data received:', campaignsData)
    }
    if (error) {
      console.error('❌ CAMPAIGNS API: Error loading campaigns:', error)
    }
    if (isLoading) {
      console.log('⏳ CAMPAIGNS API: Loading campaigns...')
    }
  }, [campaignsData, error, isLoading, activeTab])
  
  const { data: connectedAccounts, isLoading: isLoadingAccounts, refetch: refetchConnectedAccounts } = useConnectedAccounts()
  const createCampaignMutation = useCreateCampaign()
  const syncCampaignConfig = useSyncCampaignConfig()
  const updateStatusMutation = useUpdateCampaignStatus()
  const deleteCampaignMutation = useDeleteCampaign()
  const syncCampaignChannels = useSyncCampaignChannels()
  const updateCampaignLeadList = useUpdateCampaignLeadList()
  // CSV Upload hooks
  const uploadCSV = useUploadCSV()
  const uploadProcessedCSV = useUploadProcessedCSV()
  const csvProcessor = useCSVProcessor()

  const campaigns = (campaignsData || []).filter(campaign => {
    if (!campaign || !campaign.id) {
      console.warn('Invalid campaign data:', campaign)
      return false
    }
    return true
  })

  // Handle client-side mounting
  useEffect(() => {
    console.log('🚀 CAMPAIGNS PAGE: Component mounted, initializing...')
    setIsMounted(true)
  }, [])

  // Handle URL parameters for modal reopening
  useEffect(() => {
    if (!isMounted) return

    const campaignId = searchParams.get('campaignId')
    const step = searchParams.get('step')

    if (campaignId && step) {
      console.log('🔗 URL PARAMS: Detected campaignId and step in URL:', { campaignId, step })
      
      // Set the campaign ID and step
      setCreatedCampaignId(campaignId)
      setCampaignStep(parseInt(step))
      
      // Open the modal
      setIsCreateDialogOpen(true)
      
      // Clear URL parameters
      router.replace('/campaigns', { scroll: false })
      
      console.log('✅ URL PARAMS: Modal reopened to step', step, 'with campaignId', campaignId)
    }
  }, [isMounted, searchParams, router])

  // Refetch connected accounts when step 2 is reached
  useEffect(() => {
    if (campaignStep === 2 && isCreateDialogOpen) {
      console.log('📤 STEP 2: Refetching connected accounts...')
      refetchConnectedAccounts()
    }
  }, [campaignStep, isCreateDialogOpen, refetchConnectedAccounts])

  // Initialize connected channels based on fetched data
  useEffect(() => {
    if (connectedAccounts && !isLoadingAccounts) {
      console.log('✅ API RESPONSE: Connected accounts received:', connectedAccounts)
      console.log('📊 CONNECTED ACCOUNTS: Email accounts:', connectedAccounts.email)
      console.log('📊 CONNECTED ACCOUNTS: LinkedIn accounts:', connectedAccounts.linkedin)
      console.log('📊 CONNECTED ACCOUNTS: SMS accounts:', connectedAccounts.sms)
      
      setFormData(prev => ({
        ...prev,
        connectedChannels: {
          email: (connectedAccounts.email?.length ?? 0) > 0,
          linkedin: (connectedAccounts.linkedin?.length ?? 0) > 0,
          sms: (connectedAccounts.sms?.length ?? 0) > 0,
        },
        channels: [
          ...(connectedAccounts.email?.length ? [CampaignChannel.EMAIL] : []),
          ...(connectedAccounts.linkedin?.length ? [CampaignChannel.LINKEDIN] : []),
          ...(connectedAccounts.sms?.length ? [CampaignChannel.SMS] : []),
        ]
      }))
      
      // Initialize selected channels with all connected accounts
      setSelectedChannels({
        email: connectedAccounts.email || [],
        linkedin: connectedAccounts.linkedin || [],
        sms: connectedAccounts.sms || []
      })
      
      console.log('💾 CONNECTED ACCOUNTS: Form data and selected channels updated')
    }
  }, [connectedAccounts, isLoadingAccounts])

  // Centralized campaign ID validation
  const validateCampaignId = (): boolean => {
    if (!createdCampaignId) {
      console.error('❌ VALIDATION: Campaign ID not found')
      toast.error('Campaign ID not found. Please start over.')
      resetCampaignData()
      return false
    }
    return true
  }

  // Reset only campaign data (not dialog state)
  const resetCampaignData = () => {
    console.log('🔄 RESET: Resetting campaign data')
    setCampaignStep(1)
    setCreatedCampaignId(null)
    setIsProcessingStep(false)
    setProcessingMessage("")
    
    // Reset form
    setFormData({
      name: "",
      description: "",
      channels: [],
      connectedChannels: { email: false, linkedin: false, sms: false },
      dailyLimit: 50,
      timeZone: "est",
      sendingWindow: "business-hours",
      startDate: new Date().toISOString().split('T')[0],
      advancedSettings: {
        autoStopOnReply: true,
        channelSpacing: true,
        personalization: true,
        trackEngagement: true,
      },
      sequences: [],
      uploadResults: undefined,
    })
    
    // Reset selected channels
    setSelectedChannels({
      email: [],
      linkedin: [],
      sms: []
    })
    
    // Reset upload state
    resetUploadDialog()
    console.log('✅ RESET: Campaign data reset complete')
  }

  // Reset campaign creation state (including dialog)
  const resetCampaignCreation = () => {
    console.log('🔄 RESET: Resetting campaign creation state')
    setIsCreateDialogOpen(false)
    resetCampaignData()
  }

  // Centralized step navigation
  const goToNextStep = () => {
    const nextStep = campaignStep + 1
    console.log(`➡️ NAVIGATION: Moving from step ${campaignStep} to step ${nextStep}`)
    setCampaignStep(nextStep)
  }

  const goToPreviousStep = () => {
    const prevStep = campaignStep - 1
    console.log(`⬅️ NAVIGATION: Moving from step ${campaignStep} to step ${prevStep}`)
    setCampaignStep(prevStep)
  }

  // Enhanced step handlers with better organization
  const stepHandlers = {
    // Step 1: Create Campaign
    step1: async () => {
      console.log('🚀 STEP 1: Starting campaign creation...')
      
      if (!formData.name.trim()) {
        console.log('❌ STEP 1: Validation failed - no campaign name')
        toast.error('Please enter a campaign name')
        return
      }

      setIsProcessingStep(true)
      setProcessingMessage("Creating campaign...")

      try {
        const campaignData: CreateCampaignRequest = {
          name: formData.name,
          description: formData.description,
        }

        console.log('📤 STEP 1: Sending API request to create campaign with data:', campaignData)
        const response = await createCampaignMutation.mutateAsync(campaignData)
        console.log('✅ STEP 1: Campaign created successfully')
        
        // Handle backend/frontend type mismatch - backend returns 'campaignId', types expect 'id'
        const responseData = response?.data as any
        const campaignId = responseData?.campaignId || responseData?.id
        
        if (!campaignId) {
          console.error('❌ STEP 1: Campaign ID not found in response:', response)
          throw new Error('Campaign ID not received from server')
        }

        setCreatedCampaignId(campaignId)
        console.log('💾 STEP 1: Campaign ID saved:', campaignId)
        
        toast.success('Campaign created successfully!')
        goToNextStep()
      } catch (error) {
        console.error('❌ STEP 1: Error creating campaign:', error)
        const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
        toast.error(`Failed to create campaign: ${errorMessage}`)
      } finally {
        setIsProcessingStep(false)
        setProcessingMessage("")
        console.log('🏁 STEP 1: Processing completed')
      }
    },

    // Step 2: Save Channel Configuration
    step2: async () => {
      console.log('🚀 STEP 2: Starting channel configuration...')
      
      if (!validateCampaignId()) return

      const hasSelectedChannels = 
        selectedChannels.email.length > 0 || 
        selectedChannels.linkedin.length > 0 || 
        selectedChannels.sms.length > 0

      console.log('📊 STEP 2: Has selected channels:', hasSelectedChannels)

      if (!hasSelectedChannels) {
        console.log('❌ STEP 2: Validation failed - no channels selected')
        toast.error('Please select at least one channel account')
        return
      }

      setIsProcessingStep(true)
      setProcessingMessage("Saving channel configuration...")

      try {
        // Create channels array with enum values
        const channels: CampaignChannel[] = []
        if (selectedChannels.email.length > 0) channels.push(CampaignChannel.EMAIL)
        if (selectedChannels.linkedin.length > 0) channels.push(CampaignChannel.LINKEDIN)
        if (selectedChannels.sms.length > 0) channels.push(CampaignChannel.SMS)

        const configData = {
          channels: channels,
          selectedChannelAccounts: {
            email: selectedChannels.email,
            linkedin: selectedChannels.linkedin,
            sms: selectedChannels.sms,
          },
        }

        console.log('📤 STEP 2: Sending API request to sync campaign config with data:', {
          id: createdCampaignId,
          data: configData
        })

        await syncCampaignChannels.mutateAsync({
          id: createdCampaignId!,
          data: {
            emails: configData.selectedChannelAccounts.email,
            sms: configData.selectedChannelAccounts.sms,
            linkedinAccounts: configData.selectedChannelAccounts.linkedin,
          }
        })

        console.log('✅ STEP 2: Channel configuration saved successfully')
        
        toast.success('Channel configuration saved!')
        goToNextStep()
      } catch (error) {
        console.error('❌ STEP 2: Error saving channel configuration:', error)
        toast.error('Failed to save channel configuration. Please try again.')
      } finally {
        setIsProcessingStep(false)
        setProcessingMessage("")
        console.log('🏁 STEP 2: Processing completed')
      }
    },

    // Step 3: Validate CSV Upload (now optional)
    step3: async () => {
      console.log('🚀 STEP 3: Starting lead list update...')
      
      if (!validateCampaignId()) return
      
      // Check if CSV has been processed and we have upload results
      const hasProcessedCSV = formData.uploadResults?.processedFileUrl
      const hasOriginalCSV = formData.uploadResults?.originalFileUrl
      
      console.log('📊 STEP 3: Upload results check:', {
        hasUploadResults: !!formData.uploadResults,
        hasProcessedFileUrl: !!hasProcessedCSV,
        hasOriginalFileUrl: !!hasOriginalCSV,
        uploadResults: formData.uploadResults
      })
      
      if (!hasProcessedCSV && !hasOriginalCSV) {
        console.log("hasProcessed and original : ", hasOriginalCSV , hasProcessedCSV)
        console.log('❌ STEP 3: Validation failed - no CSV URL found')
        toast.error('Please upload and process a CSV file before proceeding to the next step')
        return
      }
    
      setIsProcessingStep(true)
      setProcessingMessage("Updating campaign lead list...")
    
      try {
        const leadListData = {
          processedFileUrl: formData.uploadResults?.processedFileUrl,
          originalFileUrl: formData.uploadResults?.originalFileUrl,
          totalLeads: formData.uploadResults?.totalLeads || 0,
          validLeads: formData.uploadResults?.validLeads || 0,
          invalidLeads: formData.uploadResults?.invalidLeads || 0,
        }
    
        console.log('📤 STEP 3: Sending API request to update campaign lead list with data:', {
          id: createdCampaignId,
          data: leadListData
        })
    
        await updateCampaignLeadList.mutateAsync({
          id: createdCampaignId!,
          data: leadListData
        })
    
        console.log('✅ STEP 3: Campaign lead list updated successfully')
        
        toast.success('Campaign lead list updated successfully!')
      goToNextStep()
      } catch (error) {
        console.error('❌ STEP 3: Error updating campaign lead list:', error)
        const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
        toast.error(`Failed to update campaign lead list: ${errorMessage}`)
      } finally {
        setIsProcessingStep(false)
        setProcessingMessage("")
        console.log('🏁 STEP 3: Processing completed')
      }
    },

    // Step 4: Save Final Configuration and Launch
    step4: async (isDraft: boolean = false) => {
      console.log('🚀 STEP 4: Starting final campaign setup...')
      console.log('📊 STEP 4: Is draft:', isDraft)
      
      if (!validateCampaignId()) return

      setIsProcessingStep(true)
      setProcessingMessage(isDraft ? "Saving campaign as draft..." : "Launching campaign...")

      try {
        const channelTypes = []
        if (selectedChannels.email.length > 0) channelTypes.push(CampaignChannel.EMAIL)
        if (selectedChannels.linkedin.length > 0) channelTypes.push(CampaignChannel.LINKEDIN)
        if (selectedChannels.sms.length > 0) channelTypes.push(CampaignChannel.SMS)

        const configData = {
          channels: channelTypes,
          emailConnected: selectedChannels.email.length > 0,
          linkedinConnected: selectedChannels.linkedin.length > 0,
          smsConnected: selectedChannels.sms.length > 0,
          selectedChannelAccounts: selectedChannels,
          dailyLimit: formData.dailyLimit,
          startDate: formData.startDate,
          timeZone: formData.timeZone,
          sendingWindow: formData.sendingWindow,
          autoStopOnReply: formData.advancedSettings.autoStopOnReply,
          channelSpacing: formData.advancedSettings.channelSpacing,
          personalization: formData.advancedSettings.personalization,
          trackEngagement: formData.advancedSettings.trackEngagement,
          sequences: formData.sequences,
          uploadResults: formData.uploadResults,
          status: isDraft ? CampaignStatus.DRAFT : CampaignStatus.RUNNING,
        }

        console.log('📤 STEP 4: Sending final API request to sync campaign config with data:', {
          id: createdCampaignId,
          data: configData
        })

        await syncCampaignConfig.mutateAsync({ 
          id: createdCampaignId!, 
          data: configData 
        })

        console.log('✅ STEP 4: Final campaign configuration saved successfully')

        toast.success(`Campaign ${isDraft ? 'saved as draft' : 'created and launched'} successfully!`)
        resetCampaignCreation()
        console.log('🎉 STEP 4: Campaign setup completed successfully')
      } catch (error) {
        console.error('❌ STEP 4: Error completing campaign setup:', error)
        toast.error('Failed to complete campaign setup. Please try again.')
      } finally {
        setIsProcessingStep(false)
        setProcessingMessage("")
        console.log('🏁 STEP 4: Processing completed')
      }
    }
  }

  // Unified step handler
  const handleNextStep = () => {
    switch (campaignStep) {
      case 1:
        stepHandlers.step1()
        break
      case 2:
        stepHandlers.step2()
        break
      case 3:
        stepHandlers.step3()
        break
      default:
        console.warn('Invalid step:', campaignStep)
        break
    }
  }

  // Legacy handlers for backward compatibility (can be removed once all references are updated)
  const handleStep1Next = stepHandlers.step1
  const handleStep2Next = stepHandlers.step2
  const handleStep3Next = stepHandlers.step3
  const handleStep4Complete = stepHandlers.step4

  const getChannelIcon = (channel: string) => {
    switch (channel) {
      case "email":
        return <Mail className="h-3 w-3" />
      case "linkedin":
        return <MessageSquare className="h-3 w-3" />
      case "sms":
        return <Smartphone className="h-3 w-3" />
      default:
        return <Mail className="h-3 w-3" />
    }
  }

  const getChannelColor = (channel: string) => {
    switch (channel) {
      case "email":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "linkedin":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "sms":
        return "bg-green-100 text-green-800 border-green-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const handleConnectChannel = (channel: string) => {
    // Add all available accounts for this channel type
    const channelType = channel as 'email' | 'linkedin' | 'sms'
    const availableAccounts = connectedAccounts?.[channelType] || []
    
    if (availableAccounts.length > 0) {
      setSelectedChannels(prev => ({
        ...prev,
        [channelType]: [...new Set([...prev[channelType], ...availableAccounts])]
      }))
      
      // Update form data
      setFormData(prev => ({
        ...prev,
        connectedChannels: {
          ...prev.connectedChannels,
          [channel]: true,
        },
        channels: prev.channels.includes(channel as CampaignChannel) 
          ? prev.channels 
          : [...prev.channels, channel as CampaignChannel]
      }))
    } else {
      // If no accounts available, show a message or redirect to connect
      toast.error(`No ${channel} accounts found. Please connect your ${channel} account first.`)
    }
  }

  // Handle removing a specific channel account
  const handleRemoveChannelAccount = (channelType: 'email' | 'linkedin' | 'sms', account: string) => {
    setSelectedChannels(prev => {
      const updated = {
        ...prev,
        [channelType]: prev[channelType].filter(acc => acc !== account)
      }
      
      // Update form data to reflect if channel should be enabled/disabled
      const hasChannelAccounts = updated[channelType].length > 0
      setFormData(formPrev => ({
        ...formPrev,
        connectedChannels: {
          ...formPrev.connectedChannels,
          [channelType]: hasChannelAccounts,
        },
        channels: hasChannelAccounts 
          ? (formPrev.channels.includes(channelType as CampaignChannel) 
              ? formPrev.channels 
              : [...formPrev.channels, channelType as CampaignChannel])
          : formPrev.channels.filter(ch => ch !== channelType)
      }))
      
      return updated
    })
  }

  // Handle adding a channel account back
  const handleAddChannelAccount = (channelType: 'email' | 'linkedin' | 'sms', account: string) => {
    if (!selectedChannels[channelType].includes(account)) {
      setSelectedChannels(prev => ({
        ...prev,
        [channelType]: [...prev[channelType], account]
      }))
      
      // Update form data
      setFormData(prev => ({
        ...prev,
        connectedChannels: {
          ...prev.connectedChannels,
          [channelType]: true,
        },
        channels: prev.channels.includes(channelType as CampaignChannel) 
          ? prev.channels 
          : [...prev.channels, channelType as CampaignChannel]
      }))
    }
  }

  const handleStatusChange = (campaignId: string, newStatus: CampaignStatus) => {
    updateStatusMutation.mutate({ id: campaignId, status: newStatus })
  }

  const handleDeleteCampaign = (campaignId: string) => {
    if (window.confirm('Are you sure you want to delete this campaign?')) {
      deleteCampaignMutation.mutate(campaignId)
    }
  }

  const handleEditCampaign = (campaignId: string) => {
    router.push(`/campaigns/${campaignId}/edit`)
  }

  // CSV Upload functions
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
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.ms-excel': ['.csv'],
    },
    maxFiles: 1,
    disabled: !isMounted, // Disable until mounted to prevent hydration issues
  })

  const handleColumnMapping = (field: string, value: string) => {
    setColumnMapping(prev => ({ ...prev, [field]: value }))
  }

  const handleProcessLeads = async () => {
    if (!uploadedFile || !csvData.length) return

    console.log('🚀 CSV PROCESSING: Starting to process leads...')
    setIsProcessing(true)
    setUploadProgress(0)

    try {
      const formData = new FormData()
      formData.append('file', uploadedFile)
      formData.append('emailColumn', columnMapping.email || 'email')
      formData.append('validateEmails', 'true')

      console.log('📤 CSV PROCESSING: Uploading file for processing...', {
        fileName: uploadedFile.name,
        emailColumn: columnMapping.email || 'email',
        validateEmails: true
      })

      const progressInterval = setInterval(() => {
        setUploadProgress(prev => Math.min(prev + 10, 90))
      }, 200)

      const response = await apiClient.post(API_ENDPOINTS.UPLOAD.CSV, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })

      clearInterval(progressInterval)
      setUploadProgress(100)

      console.log('✅ CSV PROCESSING: File processed successfully:', response.data)

      // Determine the result structure based on response
      let result
      if (response.data.data.processed) {
        // Validation was performed
        result = {
          original: { data: response.data.data.original },
          processed: { data: response.data.data.processed },
          summary: {
            totalRows: response.data.data.validation.total,
            validLeads: response.data.data.validation.valid,
            invalidLeads: response.data.data.validation.invalid
          },
          validation: response.data.data.validation
        }
      } else {
        // No validation, only original file
        result = {
          original: { data: response.data.data },
          processed: null,
          summary: {
            totalRows: csvData.length - 1, // Subtract header row
            validLeads: csvData.length - 1,
            invalidLeads: 0
          },
          validation: null
        }
      }

      console.log('📊 CSV PROCESSING: Result summary:', result.summary)
      console.log('📧 CSV PROCESSING: Email validation summary:', result.validation)

      setUploadResults({
        total: result.summary.totalRows,
        valid: result.summary.validLeads,
        invalid: result.summary.invalidLeads,
        issues: [],
        originalFileUrl: result.original?.data?.fileUrl,
        processedFileUrl: result.processed?.data?.fileUrl,
        validation: result.validation
      })

      setFormData(prev => ({
        ...prev,
        uploadResults: {
          originalFileUrl: result.original?.data?.fileUrl,
          processedFileUrl: result.processed?.data?.fileUrl,
          totalLeads: result.summary.totalRows,
          validLeads: result.summary.validLeads,
          invalidLeads: result.summary.invalidLeads,
        }
      }))

      console.log('💾 CSV PROCESSING: Form data updated with upload results')
      console.log('✅ CSV PROCESSING: Processing completed successfully - user can now review results')
    } catch (error) {
      console.error('❌ CSV PROCESSING: Error processing leads:', error)
      setUploadResults({
        total: csvData.length - 1,
        valid: 0,
        invalid: csvData.length - 1,
        issues: [error instanceof Error ? error.message : 'Failed to process leads. Please try again.'],
      })
      console.log('⚠️ CSV PROCESSING: Error occurred - user can review error and retry')
    } finally {
      setIsProcessing(false)
      console.log('🏁 CSV PROCESSING: Processing completed')
    }
  }

  const resetUploadDialog = () => {
    setUploadedFile(null)
    setCsvData([])
    setColumnMapping({})
    setUploadStep(1)
    setIsProcessing(false)
    setUploadProgress(0)
    setUploadResults(null)
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Error loading campaigns</h3>
          <p className="text-gray-600">Please try again later</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Campaigns</h2>
        <Dialog 
          open={isCreateDialogOpen} 
          onOpenChange={(open) => {
            // Prevent closing while processing
            if (!isProcessingStep) {
              setIsCreateDialogOpen(open)
              // Reset campaign data when dialog closes
              if (!open) {
                console.log('🔄 DIALOG: Dialog closed, resetting campaign data')
                resetCampaignData()
              }
            }
          }}
        >
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              New Campaign
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[700px] max-h-[85vh] overflow-y-auto overflow-x-hidden">
            {/* Loader overlay */}
            {isProcessingStep && (
              <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-50 flex items-center justify-center">
                <div className="text-center">
                  <Loader2 className="h-12 w-12 animate-spin mx-auto text-blue-600 mb-4" />
                  <div className="space-y-2">
                    <h3 className="text-lg font-medium">Processing...</h3>
                    <p className="text-gray-600">
                      {processingMessage || 'Please wait while we process your request...'}
                    </p>
                  </div>
                </div>
              </div>
            )}
            
            <DialogHeader>
              <DialogTitle>Create New Campaign</DialogTitle>
              <DialogDescription>Set up your multi-channel outreach campaign.</DialogDescription>
            </DialogHeader>

            {/* Scrollable content area with custom scrollbar */}
            <div className="flex-1 overflow-y-auto min-h-0 pr-2 -mr-2 mt-4 [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-gray-100 [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb:hover]:bg-gray-400">
              {campaignStep === 1 && (
                <div className="grid gap-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Campaign Name</Label>
                    <Input 
                      id="name" 
                      placeholder="E.g., Q3 Enterprise Outreach" 
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea 
                      id="description" 
                      placeholder="Brief description of campaign goals and target audience"
                      value={formData.description}
                      onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    />
                  </div>
                </div>
              )}

            {campaignStep === 2 && (
              <div className="grid gap-6 py-4">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-base font-medium">Connect Your Channels</Label>
                      <p className="text-sm text-gray-600">
                        Connect the channels you want to use for this campaign. You can use any combination.
                      </p>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => refetchConnectedAccounts()}
                      disabled={isLoadingAccounts}
                    >
                      {isLoadingAccounts ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        "Refresh"
                      )}
                    </Button>
                  </div>

                  {isLoadingAccounts && (
                    <div className="flex items-center justify-center py-4">
                      <Loader2 className="h-6 w-6 animate-spin mr-2" />
                      <span className="text-sm text-gray-600">Loading connected accounts...</span>
                    </div>
                  )}

                  {/* Email Connection */}
                  <Card className="border-2">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="p-2 rounded-full bg-blue-100">
                            <Mail className="h-5 w-5 text-blue-600" />
                          </div>
                          <div>
                            <div className="font-medium">Email (Instantly)</div>
                            <div className="text-sm text-gray-500">Connect your email accounts for outreach</div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          {selectedChannels.email.length > 0 ? (
                            <div className="flex items-center space-x-2 text-green-600">
                              <CheckCircle className="h-4 w-4" />
                              <span className="text-sm">Connected</span>
                            </div>
                          ) : (
                            <Button variant="outline" size="sm" onClick={() => handleConnectChannel("email")}>
                              <ExternalLink className="h-4 w-4 mr-1" />
                              Connect
                            </Button>
                          )}
                          <Switch checked={selectedChannels.email.length > 0} />
                        </div>
                      </div>
                      {selectedChannels.email.length > 0 && (
                        <div className="mt-3 pt-3 border-t">
                          <div className="space-y-2">
                            <div className="text-sm font-medium text-gray-700">Connected accounts:</div>
                            <div className="flex flex-wrap gap-2">
                              {selectedChannels.email.map((account) => (
                                <Pill
                                  key={account}
                                  variant="email"
                                  onRemove={() => handleRemoveChannelAccount('email', account)}
                                >
                                  {account}
                                </Pill>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* LinkedIn Connection */}
                  <Card className="border-2">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="p-2 rounded-full bg-blue-100">
                            <MessageSquare className="h-5 w-5 text-blue-700" />
                          </div>
                          <div>
                            <div className="font-medium">LinkedIn (HeyReach)</div>
                            <div className="text-sm text-gray-500">Automate LinkedIn outreach and connections</div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          {selectedChannels.linkedin.length > 0 ? (
                            <div className="flex items-center space-x-2 text-green-600">
                              <CheckCircle className="h-4 w-4" />
                              <span className="text-sm">Connected</span>
                            </div>
                          ) : (
                            <Button variant="outline" size="sm" onClick={() => handleConnectChannel("linkedin")}>
                              <ExternalLink className="h-4 w-4 mr-1" />
                              Connect
                            </Button>
                          )}
                          <Switch checked={selectedChannels.linkedin.length > 0} />
                        </div>
                      </div>
                      {selectedChannels.linkedin.length > 0 && (
                        <div className="mt-3 pt-3 border-t">
                          <div className="space-y-2">
                            <div className="text-sm font-medium text-gray-700">Connected accounts:</div>
                            <div className="flex flex-wrap gap-2">
                              {selectedChannels.linkedin.map((account) => (
                                <Pill
                                  key={account}
                                  variant="linkedin"
                                  onRemove={() => handleRemoveChannelAccount('linkedin', account)}
                                >
                                  {account}
                                </Pill>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* SMS Connection */}
                  <Card className="border-2">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="p-2 rounded-full bg-green-100">
                            <Smartphone className="h-5 w-5 text-green-600" />
                          </div>
                          <div>
                            <div className="font-medium">SMS (Twilio)</div>
                            <div className="text-sm text-gray-500">Send text messages for direct outreach</div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          {selectedChannels.sms.length > 0 ? (
                            <div className="flex items-center space-x-2 text-green-600">
                              <CheckCircle className="h-4 w-4" />
                              <span className="text-sm">Connected</span>
                            </div>
                          ) : (
                            <Button variant="outline" size="sm" onClick={() => handleConnectChannel("sms")}>
                              <ExternalLink className="h-4 w-4 mr-1" />
                              Connect
                            </Button>
                          )}
                          <Switch checked={selectedChannels.sms.length > 0} />
                        </div>
                      </div>
                      {selectedChannels.sms.length > 0 && (
                        <div className="mt-3 pt-3 border-t">
                          <div className="space-y-2">
                            <div className="text-sm font-medium text-gray-700">Connected numbers:</div>
                            <div className="flex flex-wrap gap-2">
                              {selectedChannels.sms.map((account) => (
                                <Pill
                                  key={account}
                                  variant="sms"
                                  onRemove={() => handleRemoveChannelAccount('sms', account)}
                                >
                                  {account}
                                </Pill>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {(selectedChannels.email.length === 0 || selectedChannels.linkedin.length === 0 || selectedChannels.sms.length === 0) && (
                    <div className="flex items-start space-x-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                      <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5" />
                      <div className="text-sm text-amber-800">
                        <strong>Note:</strong> You can connect additional channels later, but we recommend setting up
                        all desired channels before launching your campaign for the best results.
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {campaignStep === 3 && (
              <div className="grid gap-4 py-4">
                                  <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-base font-medium">Upload Lead List</Label>
                      <p className="text-sm text-gray-600">
                        Upload a CSV file with your leads. Make sure it includes Name and Email columns.
                      </p>
                    </div>
                    <Badge variant="outline" className="bg-blue-50 text-blue-600 border-blue-200">
                      Optional
                    </Badge>
                  </div>
                  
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
                        <Card>
                          <CardHeader>
                            <CardTitle className="text-lg">Field Mapping</CardTitle>
                            <CardDescription>
                              Map your required fields to the corresponding columns in your CSV file.
                            </CardDescription>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <div className="grid gap-4 sm:grid-cols-2">
                              {/* Required Fields */}
                              <div className="space-y-3">
                                <h4 className="font-medium text-sm text-red-600">Required Fields</h4>
                                <div className="space-y-3">
                                  <div className="space-y-2">
                                    <Label className="text-sm font-medium">Name *</Label>
                                    <Select 
                                      value={Object.entries(columnMapping).find(([_, value]) => value === 'name')?.[0] || "skip"}
                                      onValueChange={(csvColumn) => {
                                        // Clear previous mapping for this field
                                        const newMapping = { ...columnMapping }
                                        Object.keys(newMapping).forEach(key => {
                                          if (newMapping[key] === 'name') delete newMapping[key]
                                        })
                                        if (csvColumn && csvColumn !== 'skip') newMapping[csvColumn] = 'name'
                                        setColumnMapping(newMapping)
                                      }}
                                    >
                                      <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Select CSV column" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="skip">-- Skip --</SelectItem>
                                        {csvData[0]?.map((header, index) => {
                                          if (!header || header.trim() === '') {
                                            return null;
                                          }
                                          return (
                                            <SelectItem key={index} value={header}>
                                              {header}
                                            </SelectItem>
                                          );
                                        }).filter(Boolean)}
                                      </SelectContent>
                                    </Select>
                                  </div>
                                  
                                  <div className="space-y-2">
                                    <Label className="text-sm font-medium">Email *</Label>
                                    <Select 
                                      value={Object.entries(columnMapping).find(([_, value]) => value === 'email')?.[0] || "skip"}
                                      onValueChange={(csvColumn) => {
                                        const newMapping = { ...columnMapping }
                                        Object.keys(newMapping).forEach(key => {
                                          if (newMapping[key] === 'email') delete newMapping[key]
                                        })
                                        if (csvColumn && csvColumn !== 'skip') newMapping[csvColumn] = 'email'
                                        setColumnMapping(newMapping)
                                      }}
                                    >
                                      <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Select CSV column" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="skip">-- Skip --</SelectItem>
                                        {csvData[0]?.map((header, index) => {
                                          if (!header || header.trim() === '') {
                                            return null;
                                          }
                                          return (
                                            <SelectItem key={index} value={header}>
                                              {header}
                                            </SelectItem>
                                          );
                                        }).filter(Boolean)}
                                      </SelectContent>
                                    </Select>
                                  </div>
                                </div>
                              </div>

                              {/* Optional Fields */}
                              <div className="space-y-3">
                                <h4 className="font-medium text-sm text-gray-600">Optional Fields</h4>
                                <div className="space-y-3">
                                  {['phone', 'linkedin', 'country'].map((field) => (
                                    <div key={field} className="space-y-2">
                                      <Label className="text-sm font-medium capitalize">{field}</Label>
                                      <Select 
                                        value={Object.entries(columnMapping).find(([_, value]) => value === field)?.[0] || "skip"}
                                        onValueChange={(csvColumn) => {
                                          const newMapping = { ...columnMapping }
                                          Object.keys(newMapping).forEach(key => {
                                            if (newMapping[key] === field) delete newMapping[key]
                                          })
                                          if (csvColumn && csvColumn !== 'skip') newMapping[csvColumn] = field
                                          setColumnMapping(newMapping)
                                        }}
                                      >
                                        <SelectTrigger className="w-full">
                                          <SelectValue placeholder="Select CSV column" />
                                        </SelectTrigger>
                                        <SelectContent>
                                          <SelectItem value="skip">-- Skip --</SelectItem>
                                          {csvData[0]?.map((header, index) => {
                                            if (!header || header.trim() === '') {
                                              return null;
                                            }
                                            return (
                                              <SelectItem key={index} value={header}>
                                                {header}
                                              </SelectItem>
                                            );
                                          }).filter(Boolean)}
                                        </SelectContent>
                                      </Select>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                            
                            {/* Process Button */}
                            <div className="pt-4 border-t">
                              <Button 
                                onClick={handleProcessLeads} 
                                className="w-full"
                                disabled={
                                  !Object.values(columnMapping).includes('name') || 
                                  !Object.values(columnMapping).includes('email') ||
                                  isProcessing
                                }
                              >
                                {isProcessing ? (
                                  <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Processing...
                                  </>
                                ) : (
                                  'Process Leads'
                                )}
                              </Button>
                              {(!Object.values(columnMapping).includes('name') || !Object.values(columnMapping).includes('email')) && (
                                <p className="text-sm text-red-600 mt-2 text-center">
                                  Please map both Name and Email fields to continue
                                </p>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                    )}

                    {uploadStep === 3 && (
                      <div className="space-y-4 text-center">
                        <Loader2 className="h-12 w-12 animate-spin mx-auto text-blue-600" />
                        <div className="space-y-2">
                          <h3 className="text-lg font-medium">Processing Leads...</h3>
                          <p className="text-gray-600">Validating and uploading your lead data</p>
                          <div className="w-full bg-gray-200 rounded-full h-2 max-w-xs mx-auto">
                            <div 
                              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${uploadProgress}%` }}
                            ></div>
                          </div>
                          <p className="text-sm text-gray-500">{Math.round(uploadProgress)}% complete</p>
                        </div>
                      </div>
                    )}

                    {uploadStep === 4 && uploadResults && (
                      <div className="space-y-4">
                        <div className="text-center">
                          <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-4" />
                          <h3 className="text-lg font-medium text-green-900">Upload Complete!</h3>
                        </div>

                        <div className="grid gap-4 md:grid-cols-3">
                          <div className="text-center p-4 bg-blue-50 rounded-lg">
                            <div className="text-2xl font-bold text-blue-600">{uploadResults.total}</div>
                            <div className="text-sm text-gray-600">Total Rows</div>
                          </div>
                          <div className="text-center p-4 bg-green-50 rounded-lg">
                            <div className="text-2xl font-bold text-green-600">{uploadResults.valid}</div>
                            <div className="text-sm text-gray-600">Valid Leads</div>
                          </div>
                          <div className="text-center p-4 bg-red-50 rounded-lg">
                            <div className="text-2xl font-bold text-red-600">{uploadResults.invalid}</div>
                            <div className="text-sm text-gray-600">Invalid Rows</div>
                          </div>
                        </div>

                        {/* Email Validation Summary */}
                        {uploadResults.validation && (
                          <Card>
                            <CardHeader>
                              <CardTitle className="text-lg">Email Validation Results</CardTitle>
                            </CardHeader>
                            <CardContent>
                              <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                  <div className="flex justify-between">
                                    <span className="text-sm text-gray-600">Total Emails:</span>
                                    <span className="font-medium">{uploadResults.validation.total}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-sm text-green-600">Valid Emails:</span>
                                    <span className="font-medium text-green-600">{uploadResults.validation.valid}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-sm text-red-600">Invalid Emails:</span>
                                    <span className="font-medium text-red-600">{uploadResults.validation.invalid}</span>
                                  </div>
                                </div>
                                {Object.keys(uploadResults.validation.validationReasons).length > 0 && (
                                  <div className="space-y-2">
                                    <div className="text-sm font-medium text-gray-700">Validation Breakdown:</div>
                                    {Object.entries(uploadResults.validation.validationReasons).map(([reason, count]) => (
                                      <div key={reason} className="flex justify-between text-sm">
                                        <span className="text-gray-600 capitalize">{reason.replace(/([A-Z])/g, ' $1')}:</span>
                                        <span className="font-medium">{count}</span>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </CardContent>
                          </Card>
                        )}

                        {/* CSV Preview - Only show after successful processing */}
                        <Card>
                          <CardHeader>
                            <CardTitle className="text-lg">Processed Data Preview</CardTitle>
                            <CardDescription>
                              Preview of your processed and validated CSV data (showing first 5 rows)
                            </CardDescription>
                          </CardHeader>
                          <CardContent>
                            <div className="w-full overflow-x-auto border rounded-md">
                              <Table className="table-fixed w-full min-w-[500px]">
                                <TableHeader>
                                  <TableRow>
                                    {/* Show headers based on what was mapped */}
                                    {Object.entries(columnMapping)
                                      .filter(([_, field]) => field && field !== 'skip')
                                      .slice(0, 4)
                                      .map(([csvColumn, field], index) => (
                                        <TableHead key={index} className="w-28 min-w-20 max-w-32 truncate px-2 text-xs" title={field}>
                                          {field.charAt(0).toUpperCase() + field.slice(1)}
                                        </TableHead>
                                      ))}
                                    {Object.entries(columnMapping).filter(([_, field]) => field && field !== 'skip').length > 4 && (
                                      <TableHead className="w-16 text-xs text-gray-400">
                                        +{Object.entries(columnMapping).filter(([_, field]) => field && field !== 'skip').length - 4} more
                                      </TableHead>
                                    )}
                                  </TableRow>
                                </TableHeader>
                                <TableBody>
                                  {csvData.slice(1, 6).map((row, rowIndex) => (
                                    <TableRow key={rowIndex}>
                                      {Object.entries(columnMapping)
                                        .filter(([_, field]) => field && field !== 'skip')
                                        .slice(0, 4)
                                        .map(([csvColumn, field], cellIndex) => {
                                          const columnIndex = csvData[0].indexOf(csvColumn);
                                          const cellValue = columnIndex !== -1 ? row[columnIndex] || '' : '';
                                          return (
                                            <TableCell key={cellIndex} className="w-28 min-w-20 max-w-32 truncate px-2 text-xs" title={cellValue}>
                                              {cellValue.length > 15 ? cellValue.substring(0, 15) + '...' : cellValue}
                                            </TableCell>
                                          );
                                        })}
                                      {Object.entries(columnMapping).filter(([_, field]) => field && field !== 'skip').length > 4 && (
                                        <TableCell className="w-16 text-xs text-gray-400">...</TableCell>
                                      )}
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                            </div>
                            {Object.entries(columnMapping).filter(([_, field]) => field && field !== 'skip').length > 4 && (
                              <div className="text-xs text-gray-500 mt-2">
                                Showing first 4 columns. All {Object.entries(columnMapping).filter(([_, field]) => field && field !== 'skip').length} mapped columns were processed.
                              </div>
                            )}
                          </CardContent>
                        </Card>

                        {uploadResults.issues.length > 0 && (
                          <div className="space-y-2">
                            <Label className="flex items-center space-x-2">
                              <AlertTriangle className="h-4 w-4 text-yellow-600" />
                              <span>Issues Found</span>
                            </Label>
                            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 max-h-32 overflow-y-auto">
                              <ul className="text-sm text-yellow-800 space-y-1">
                                {uploadResults.issues.slice(0, 5).map((issue, index) => (
                                  <li key={index}>• {issue}</li>
                                ))}
                                {uploadResults.issues.length > 5 && (
                                  <li className="text-yellow-600">... and {uploadResults.issues.length - 5} more issues</li>
                                )}
                              </ul>
                            </div>
                          </div>
                        )}

                        <div className="space-y-2">
                          <Label>Download Files</Label>
                          <div className="flex space-x-2">
                            {uploadResults.originalFileUrl && (
                              <Button variant="outline" size="sm" asChild>
                                <a href={uploadResults.originalFileUrl} download>
                                  <Download className="h-4 w-4 mr-1" />
                                  Original CSV
                                </a>
                              </Button>
                            )}
                            {uploadResults.processedFileUrl && (
                              <Button variant="outline" size="sm" asChild>
                                <a href={uploadResults.processedFileUrl} download>
                                  <Download className="h-4 w-4 mr-1" />
                                  Processed Leads
                                </a>
                              </Button>
                            )}
                          </div>
                        </div>

                        <div className="flex justify-center">
                          <Button onClick={resetUploadDialog} variant="outline">
                            Upload Another File
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <Separator />

                {formData.uploadResults && (
                  <div className="space-y-2">
                    <Label>Upload Summary</Label>
                    <Card className="border-green-200 bg-green-50">
                      <CardContent className="p-4">
                        <div className="flex items-center space-x-2 mb-2">
                          <CheckCircle className="h-5 w-5 text-green-600" />
                          <span className="font-medium text-green-800">CSV Upload Complete</span>
                        </div>
                        <div className="grid grid-cols-3 gap-4 text-sm">
                          <div>
                            <div className="font-medium text-green-700">Total Leads</div>
                            <div className="text-green-600">{formData.uploadResults.totalLeads}</div>
                          </div>
                          <div>
                            <div className="font-medium text-green-700">Valid Leads</div>
                            <div className="text-green-600">{formData.uploadResults.validLeads}</div>
                          </div>
                          <div>
                            <div className="font-medium text-green-700">Invalid Leads</div>
                            <div className="text-green-600">{formData.uploadResults.invalidLeads}</div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                )}

                <div className="space-y-2">
                  <Label>Select Sequencer</Label>
                  <div className="space-y-3">
                    {sequencerOptions.map((sequencer) => (
                      <Card 
                        key={sequencer.id} 
                        className={`cursor-pointer hover:bg-gray-50 transition-colors ${
                          formData && formData.sequences && formData.sequences.length > 0 && formData.sequences[0]?.id === sequencer.id ? 'ring-2 ring-emerald-500' : ''
                        }`}
                        onClick={() => setFormData(prev => ({ ...prev, sequences: [{ id: sequencer.id ?? '', name: sequencer.name ?? '', description: sequencer.description ?? '' }] }))}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <Workflow className="h-5 w-5 text-emerald-600" />
                              <div>
                                <div className="font-medium">{sequencer.name}</div>
                                <div className="text-sm text-gray-500">{sequencer.description}</div>
                              </div>
                            </div>
                            <input 
                              type="radio" 
                              name="sequencer" 
                              value={sequencer.id}
                              checked={formData.sequences && formData.sequences.length > 0 && formData.sequences[0]?.id === sequencer.id}
                              onChange={() => {}}
                            />
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                    <Card 
                      className="cursor-pointer hover:bg-gray-50 transition-colors border-dashed"
                      onClick={() => {
                        if (createdCampaignId) {
                          router.push(`/sequencer?campaignId=${createdCampaignId}`)
                        } else {
                          router.push('/sequencer')
                        }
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
                  </div>
                </div>
              </div>
            )}

            {campaignStep === 4 && (
              <div className="grid gap-4 py-4">
                <div className="space-y-4">
                  <h3 className="font-medium">Campaign Settings</h3>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="daily-limit">Daily Contact Limit</Label>
                      <Input 
                        id="daily-limit" 
                        type="number" 
                        placeholder="50"
                        value={formData.dailyLimit}
                        onChange={(e) => setFormData(prev => ({ ...prev, dailyLimit: parseInt(e.target.value) || 50 }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="start-date">Start Date</Label>
                      <Input 
                        id="start-date" 
                        type="date"
                        value={formData.startDate}
                        onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="time-zone">Time Zone</Label>
                    <Select value={formData.timeZone} onValueChange={(value) => setFormData(prev => ({ ...prev, timeZone: value }))}>
                      <SelectTrigger id="time-zone">
                        <SelectValue placeholder="Select time zone" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="est">Eastern Time (EST)</SelectItem>
                        <SelectItem value="cst">Central Time (CST)</SelectItem>
                        <SelectItem value="mst">Mountain Time (MST)</SelectItem>
                        <SelectItem value="pst">Pacific Time (PST)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="sending-window">Sending Window</Label>
                    <Select value={formData.sendingWindow} onValueChange={(value) => setFormData(prev => ({ ...prev, sendingWindow: value }))}>
                      <SelectTrigger id="sending-window">
                        <SelectValue placeholder="Select time window" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="business-hours">Business Hours (9 AM - 5 PM)</SelectItem>
                        <SelectItem value="extended">Extended Hours (8 AM - 8 PM)</SelectItem>
                        <SelectItem value="custom">Custom Hours</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Separator />

                  <div className="space-y-3">
                    <Label>Advanced Settings</Label>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="auto-stop">Auto-stop on reply</Label>
                        <Switch 
                          id="auto-stop" 
                          checked={formData.advancedSettings.autoStopOnReply}
                          onCheckedChange={(checked) => setFormData(prev => ({
                            ...prev,
                            advancedSettings: { ...prev.advancedSettings, autoStopOnReply: checked }
                          }))}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <Label htmlFor="channel-spacing">Space out channels (recommended)</Label>
                        <Switch 
                          id="channel-spacing" 
                          checked={formData.advancedSettings.channelSpacing}
                          onCheckedChange={(checked) => setFormData(prev => ({
                            ...prev,
                            advancedSettings: { ...prev.advancedSettings, channelSpacing: checked }
                          }))}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <Label htmlFor="personalization">Enable AI personalization</Label>
                        <Switch 
                          id="personalization" 
                          checked={formData.advancedSettings.personalization}
                          onCheckedChange={(checked) => setFormData(prev => ({
                            ...prev,
                            advancedSettings: { ...prev.advancedSettings, personalization: checked }
                          }))}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <Label htmlFor="track-engagement">Track engagement</Label>
                        <Switch 
                          id="track-engagement" 
                          checked={formData.advancedSettings.trackEngagement}
                          onCheckedChange={(checked) => setFormData(prev => ({
                            ...prev,
                            advancedSettings: { ...prev.advancedSettings, trackEngagement: checked }
                          }))}
                        />
                      </div>
                    </div>
                  </div>

                  {!formData.uploadResults && (
                    <div className="flex items-start space-x-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <AlertCircle className="h-4 w-4 text-blue-600 mt-0.5" />
                      <div className="text-sm text-blue-800">
                        <strong>Note:</strong> You can upload a lead list in Step 3 or add leads later from the campaign dashboard.
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
            </div>

            <DialogFooter className="flex-shrink-0 mt-4 pt-4 border-t">
              <div className="flex justify-between w-full">
                <div className="flex space-x-1">
                  {[1, 2, 3, 4].map((step) => (
                    <div
                      key={step}
                      className={`w-2 h-2 rounded-full ${step <= campaignStep ? "bg-emerald-600" : "bg-gray-200"}`}
                    />
                  ))}
                </div>
                <div className="flex space-x-2">
                  {campaignStep > 1 && (
                    <Button 
                      variant="outline" 
                      onClick={goToPreviousStep}
                      disabled={isProcessingStep}
                    >
                      Back
                    </Button>
                  )}
                  {campaignStep < 4 ? (
                    <Button 
                      onClick={handleNextStep}
                      disabled={isProcessingStep}
                    >
                      {isProcessingStep ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : null}
                      Next
                    </Button>
                  ) : (
                    <div className="flex space-x-2">
                      <Button 
                        variant="outline" 
                        onClick={() => stepHandlers.step4(true)}
                        disabled={isProcessingStep}
                      >
                        {isProcessingStep ? (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : null}
                        Save as Draft
                      </Button>
                      <Button 
                        onClick={() => stepHandlers.step4(false)}
                        disabled={isProcessingStep}
                      >
                        {isProcessingStep ? (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : null}
                        Create & Launch
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">All Campaigns</TabsTrigger>
          <TabsTrigger value="running">Running</TabsTrigger>
          <TabsTrigger value="paused">Paused</TabsTrigger>
          <TabsTrigger value="draft">Drafts</TabsTrigger>
        </TabsList>
      </Tabs>

      {isLoading || !isMounted ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {campaigns.map((campaign: Campaign) => (
            <Card key={campaign.id} className="overflow-hidden">
              <CardHeader className="pb-4">
                <div className="flex justify-between items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <CardTitle className="truncate">{campaign.name}</CardTitle>
                    <CardDescription className="mt-2 line-clamp-2">{campaign.description}</CardDescription>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="shrink-0">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleEditCampaign(campaign.id)}>Edit</DropdownMenuItem>
                      <DropdownMenuItem>Duplicate</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleDeleteCampaign(campaign.id)}>
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardHeader>
              <CardContent className="pb-4">
                <div className="flex flex-wrap gap-2 mb-4">
                  <Badge
                    variant={
                      campaign.status === "running" ? "default" : campaign.status === "paused" ? "secondary" : "outline"
                    }
                  >
                    {campaign.status === "running" ? "Running" : campaign.status === "paused" ? "Paused" : "Draft"}
                  </Badge>
                  {campaign.config?.channels && campaign.config.channels.length > 0 ? (
                    campaign.config.channels.map((channel: string) => (
                      <Badge
                        key={channel}
                        variant="outline"
                        className={`flex items-center gap-1.5 ${getChannelColor(channel)}`}
                      >
                        {getChannelIcon(channel)}
                        <span>{channel.toUpperCase()}</span>
                      </Badge>
                    ))
                  ) : (
                    <Badge variant="outline" className="text-gray-500">
                      No Channels
                    </Badge>
                  )}
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-gray-500" />
                      <span>{campaign.metrics?.leadsCount ?? 0} total leads</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-gray-500" />
                      <span>
                        {campaign.config?.startDate 
                          ? new Date(campaign.config.startDate).toLocaleDateString()
                          : "N/A"
                        }
                      </span>
                    </div>
                  </div>

                  {/* Campaign Stats */}
                  {campaign.metrics?.leadsCount && campaign.metrics.leadsCount > 0 && (
                    <div className="flex items-center justify-between text-xs text-gray-600 bg-gray-50 px-3 py-2 rounded">
                      <div className="flex items-center gap-1">
                        <span>Sent:</span>
                        <span className="font-medium">{campaign.metrics?.sentCount ?? 0}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span>Replies:</span>
                        <span className="font-medium">{campaign.metrics?.repliesCount ?? 0}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span>Open Rate:</span>
                        <span className="font-medium">{campaign.metrics?.openRate ?? 0}%</span>
                      </div>
                    </div>
                  )}

                  {/* Sequencer - Always show this row */}
                  <div className="flex items-center gap-2 text-sm">
                    <Workflow className="h-4 w-4 text-gray-500" />
                    <span className={campaign.sequences && campaign.sequences.length > 0 ? "text-emerald-600" : "text-gray-500"}>
                      {campaign.sequences && campaign.sequences.length > 0
                        ? (sequencerOptions.find(s => s.id === campaign.sequences?.[0]?.id)?.name || 'Custom Sequencer')
                        : 'N/A'
                      }
                    </span>
                  </div>

                  {/* Progress - Always show this row */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Progress</span>
                      <span>{campaign.metrics?.progress ?? 0}%</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-600 rounded-full transition-all duration-300"
                        style={{ width: `${campaign.metrics?.progress ?? 0}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Additional metrics row */}
                  <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t">
                    <div className="flex items-center gap-1">
                      <span>Daily Limit:</span>
                      <span>{campaign.config?.dailyLimit ?? "N/A"}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span>Time Zone:</span>
                      <span className="uppercase">{campaign.config?.timeZone || "N/A"}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="pt-4 pb-6">
                <div className="flex flex-col gap-3 w-full">
                  <Button variant="outline" className="w-full" asChild>
                    <Link href={`/campaigns/${campaign.id}/dashboard`}>View Campaign Dashboard</Link>
                  </Button>
                  {campaign.status === "running" ? (
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => handleStatusChange(campaign.id, CampaignStatus.PAUSED)}
                      disabled={updateStatusMutation.isPending}
                    >
                      <Pause className="mr-2 h-4 w-4" />
                      Pause Campaign
                    </Button>
                  ) : campaign.status === "paused" ? (
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => handleStatusChange(campaign.id, CampaignStatus.RUNNING)}
                      disabled={updateStatusMutation.isPending}
                    >
                      <Play className="mr-2 h-4 w-4" />
                      Resume Campaign
                    </Button>
                  ) : (
                    <Button 
                      className="w-full"
                      onClick={() => handleStatusChange(campaign.id, CampaignStatus.RUNNING)}
                      disabled={updateStatusMutation.isPending}
                    >
                      <Play className="mr-2 h-4 w-4" />
                      Launch Campaign
                    </Button>
                  )}
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
