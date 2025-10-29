"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { Checkbox } from "@/components/ui/checkbox"
import { ArrowLeft, ArrowRight, Loader2, AlertCircle, Play, Save, Clock, Calendar, Pause } from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"
import { useSyncCampaignConfig, useUpdateCampaignStatus, CampaignStatus, campaignKeys, useCampaign, usePersonalizationProgress, useCampaignDailyLimit } from "@/features/campaigns"
import { useQueryClient } from "@tanstack/react-query"
import { useCampaignNavigation } from "@/src/hooks/use-campaign-navigation"
import { useCampaignCreationStore } from "@/stores/campaign-creation-store"
import { Badge } from "@/components/ui/badge"
import { useIcpSubmissions } from "@/features/icp"
import { CustomForm } from "@/components/CustomForm"

const DAYS_OF_WEEK = [
  { value: "monday", label: "Monday" },
  { value: "tuesday", label: "Tuesday" },
  { value: "wednesday", label: "Wednesday" },
  { value: "thursday", label: "Thursday" },
  { value: "friday", label: "Friday" },
  { value: "saturday", label: "Saturday" },
  { value: "sunday", label: "Sunday" },
]

export enum SupportedLanguage {
  ENGLISH = 'English',
  ALBANIAN = 'Albanian',
  AMHARIC = 'Amharic',
  ARABIC = 'Arabic',
  ARMENIAN = 'Armenian',
  BENGALI = 'Bengali',
  BOSNIAN = 'Bosnian',
  BULGARIAN = 'Bulgarian',
  BURMESE = 'Burmese',
  CATALAN = 'Catalan',
  CHINESE = 'Chinese',
  CROATIAN = 'Croatian',
  CZECH = 'Czech',
  DANISH = 'Danish',
  DUTCH = 'Dutch',
  ESTONIAN = 'Estonian',
  FINNISH = 'Finnish',
  FRENCH = 'French',
  GEORGIAN = 'Georgian',
  GERMAN = 'German',
  GREEK = 'Greek',
  GUJARATI = 'Gujarati',
  HINDI = 'Hindi',
  HUNGARIAN = 'Hungarian',
  ICELANDIC = 'Icelandic',
  INDONESIAN = 'Indonesian',
  ITALIAN = 'Italian',
  JAPANESE = 'Japanese',
  KANNADA = 'Kannada',
  KAZAKH = 'Kazakh',
  KOREAN = 'Korean',
  LATVIAN = 'Latvian',
  LITHUANIAN = 'Lithuanian',
  MACEDONIAN = 'Macedonian',
  MALAY = 'Malay',
  MALAYALAM = 'Malayalam',
  MARATHI = 'Marathi',
  MONGOLIAN = 'Mongolian',
  NORWEGIAN = 'Norwegian',
  PERSIAN = 'Persian',
  POLISH = 'Polish',
  PORTUGUESE = 'Portuguese',
  PUNJABI = 'Punjabi',
  ROMANIAN = 'Romanian',
  RUSSIAN = 'Russian',
  SERBIAN = 'Serbian',
  SLOVAK = 'Slovak',
  SLOVENIAN = 'Slovenian',
  SOMALI = 'Somali',
  SPANISH = 'Spanish',
  SWAHILI = 'Swahili',
  SWEDISH = 'Swedish',
  TAGALOG = 'Tagalog',
  TAMIL = 'Tamil',
  TELUGU = 'Telugu',
  THAI = 'Thai',
  TURKISH = 'Turkish',
  UKRAINIAN = 'Ukrainian',
  URDU = 'Urdu',
  VIETNAMESE = 'Vietnamese'
}

const SENDING_WINDOWS = {
  "business-hours": {
    label: "Business Hours (9 AM - 5 PM)",
    startTime: "09:00",
    endTime: "17:00",
    activeDays: ["monday", "tuesday", "wednesday", "thursday", "friday"]
  },
  "extended": {
    label: "Extended Hours (8 AM - 8 PM)",
    startTime: "08:00",
    endTime: "20:00",
    activeDays: ["monday", "tuesday", "wednesday", "thursday", "friday"]
  },
  "custom-hours": {
    label: "Custom Hours",
    startTime: "09:00",
    endTime: "17:00",
    activeDays: ["monday", "tuesday", "wednesday", "thursday", "friday"]
  }
}

export default function ConfigurationPage() {
  const router = useRouter()
  const params = useParams()
  const [isMounted, setIsMounted] = useState(false)
  
  const campaignId = params.campaignId as string
  const { navigateToPreviousStep } = useCampaignNavigation()
  const { setCurrentStep, steps } = useCampaignCreationStore()
  
  const [formData, setFormData] = useState({
    dailyLimit: 50,
    startDate: new Date().toISOString().split('T')[0],
    timeZone: "est",
    sendingWindow: "business-hours" as keyof typeof SENDING_WINDOWS,
    language: SupportedLanguage.ENGLISH,
    timing: {
      startTime: "09:00",
      endTime: "17:00",
      activeDays: ["monday", "tuesday", "wednesday", "thursday", "friday"],
      isActive: true
    },
    advancedSettings: {
      aiResponses: false,
      trackEngagement: false,
    },
    prompts: {
      generalPrompt: "",
      replyPrompt: "",
      messagePrompt: ""
    }
  })
  
  const [isProcessing, setIsProcessing] = useState(false)
  const [showIcpForm, setShowIcpForm] = useState(false)
  const [icpFormCompleted, setIcpFormCompleted] = useState(false)
  
  // Hooks
  const syncConfigMutation = useSyncCampaignConfig()
  const updateStatusMutation = useUpdateCampaignStatus()
  const queryClient = useQueryClient()
  
  // Get campaign data to check clustering configuration
  const { data: campaign } = useCampaign(campaignId)
  
  // Get campaign daily limit
  const { data: dailyLimitData, isLoading: dailyLimitLoading, error: dailyLimitError } = useCampaignDailyLimit(campaignId)
  
  const { data: icpSubmissions, isLoading: icpLoading } = useIcpSubmissions(campaignId)
  
  // Get personalization progress if clustering is enabled
  const { data: personalizationProgress } = usePersonalizationProgress(
    campaign?.personalizationJobId || null, 
    !!campaign?.personalizationJobId && !!campaign?.config?.clustering
  )
  
  // Check if clustering is enabled
  const isClusteringEnabled = campaign?.config?.clustering || false
  
  // Check if personalization is completed (100% progress)
  const isPersonalizationCompleted = personalizationProgress?.status === 'completed' && personalizationProgress?.progress === 100
  
  // Check if launch button should be disabled
  const isLaunchDisabled = isClusteringEnabled && !isPersonalizationCompleted
  
  // Check if campaign can be launched (not clustering or personalization completed)
  const canLaunchCampaign = !isClusteringEnabled || isPersonalizationCompleted
  
  // Check if ICP form is completed for this campaign - using API data
  useEffect(() => {
    if (icpSubmissions && icpSubmissions.length > 0) {
      setIcpFormCompleted(true)
    } else {
      setIcpFormCompleted(false)
    }
  }, [icpSubmissions])

  // Load prompts from ICP step data (store first, then API fallback)
  useEffect(() => {
    // Wait for component to mount and store to hydrate
    if (!isMounted) {
      console.log('⏳ Waiting for component to mount...')
      return
    }

    // Only load prompts if they're currently empty (don't overwrite user edits)
    const currentPromptsEmpty = 
      !formData.prompts.generalPrompt && 
      !formData.prompts.replyPrompt && 
      !formData.prompts.messagePrompt

    if (!currentPromptsEmpty) {
      console.log('✅ Prompts already populated, skipping load')
      return // Don't overwrite if user has already edited prompts
    }

    console.log('🔍 Checking for prompts...', {
      hasStoreData: !!steps.icp?.formData,
      storeDataKeys: steps.icp?.formData ? Object.keys(steps.icp.formData) : [],
      storePrompts: steps.icp?.formData ? {
        hasGeneral: !!steps.icp.formData.generalPrompt,
        hasReply: !!steps.icp.formData.replyPrompt,
        hasMessage: !!steps.icp.formData.messagePrompt,
        generalPromptLength: steps.icp.formData.generalPrompt?.length || 0,
        replyPromptLength: steps.icp.formData.replyPrompt?.length || 0,
        messagePromptLength: steps.icp.formData.messagePrompt?.length || 0,
        // Also check formResponse nested structure
        hasFormResponse: !!steps.icp.formData.formResponse,
        formResponseHasPrompts: steps.icp.formData.formResponse ? {
          hasGeneral: !!steps.icp.formData.formResponse.generalPrompt,
          hasReply: !!steps.icp.formData.formResponse.replyPrompt,
          hasMessage: !!steps.icp.formData.formResponse.messagePrompt
        } : null
      } : null,
      hasApiData: !!(icpSubmissions && icpSubmissions.length > 0),
      apiSubmissionsLength: icpSubmissions?.length || 0,
      apiPrompts: icpSubmissions && icpSubmissions.length > 0 ? {
        hasGeneral: !!icpSubmissions[0].generalPrompt,
        hasReply: !!icpSubmissions[0].replyPrompt,
        hasMessage: !!icpSubmissions[0].messagePrompt,
        generalPromptLength: icpSubmissions[0].generalPrompt?.length || 0,
        replyPromptLength: icpSubmissions[0].replyPrompt?.length || 0,
        messagePromptLength: icpSubmissions[0].messagePrompt?.length || 0
      } : null
    })

    // Priority 1: Check Zustand store first (fastest)
    const icpStepData = steps.icp?.formData
    
    // Check both top-level and nested formResponse for prompts
    const storeGeneralPrompt = icpStepData?.generalPrompt || icpStepData?.formResponse?.generalPrompt
    const storeReplyPrompt = icpStepData?.replyPrompt || icpStepData?.formResponse?.replyPrompt
    const storeMessagePrompt = icpStepData?.messagePrompt || icpStepData?.formResponse?.messagePrompt
    
    const storeHasPrompts = storeGeneralPrompt || storeReplyPrompt || storeMessagePrompt
    
    if (storeHasPrompts) {
      console.log('📝 Loading prompts from Zustand store:', {
        source: icpStepData?.generalPrompt ? 'top-level' : 'formResponse',
        generalPrompt: storeGeneralPrompt ? `${storeGeneralPrompt.substring(0, 50)}...` : 'empty',
        replyPrompt: storeReplyPrompt ? `${storeReplyPrompt.substring(0, 50)}...` : 'empty',
        messagePrompt: storeMessagePrompt ? `${storeMessagePrompt.substring(0, 50)}...` : 'empty'
      })
      setFormData(prev => ({
        ...prev,
        prompts: {
          generalPrompt: storeGeneralPrompt || "",
          replyPrompt: storeReplyPrompt || "",
          messagePrompt: storeMessagePrompt || ""
        }
      }))
      return
    }

    // Priority 2: Fallback to API data if store doesn't have prompts
    if (icpSubmissions && icpSubmissions.length > 0) {
      const latestSubmission = icpSubmissions[0] // Get the most recent submission
      const apiHasPrompts = latestSubmission.generalPrompt || latestSubmission.replyPrompt || latestSubmission.messagePrompt
      
      if (apiHasPrompts) {
        console.log('📝 Loading prompts from API (fallback):', {
          generalPrompt: latestSubmission.generalPrompt ? `${latestSubmission.generalPrompt.substring(0, 50)}...` : 'empty',
          replyPrompt: latestSubmission.replyPrompt ? `${latestSubmission.replyPrompt.substring(0, 50)}...` : 'empty',
          messagePrompt: latestSubmission.messagePrompt ? `${latestSubmission.messagePrompt.substring(0, 50)}...` : 'empty'
        })
        setFormData(prev => ({
          ...prev,
          prompts: {
            generalPrompt: latestSubmission.generalPrompt || "",
            replyPrompt: latestSubmission.replyPrompt || "",
            messagePrompt: latestSubmission.messagePrompt || ""
          }
        }))
        return
      }
    }

    console.log('⚠️ No prompts found in store or API data', {
      storeData: steps.icp?.formData,
      storeDataStringified: JSON.stringify(steps.icp?.formData, null, 2),
      apiSubmissions: icpSubmissions,
      apiSubmissionsStringified: icpSubmissions ? JSON.stringify(icpSubmissions[0], null, 2) : null
    })
  }, [steps.icp, icpSubmissions, isMounted])
  
  useEffect(() => {
    setIsMounted(true)
    setCurrentStep("configuration")
  }, [setCurrentStep])

  // Update timing when sending window changes
  useEffect(() => {
    const windowConfig = SENDING_WINDOWS[formData.sendingWindow]
    if (windowConfig) {
      setFormData(prev => ({
        ...prev,
        timing: {
          startTime: windowConfig.startTime,
          endTime: windowConfig.endTime,
          activeDays: windowConfig.activeDays,
          isActive: true
        }
      }))
    }
  }, [formData.sendingWindow])

  // Update daily limit when API data is available
  useEffect(() => {
    if (dailyLimitData?.totalDailyLimit !== undefined) {
      setFormData(prev => ({
        ...prev,
        dailyLimit: dailyLimitData.totalDailyLimit
      }))
    }
  }, [dailyLimitData?.totalDailyLimit])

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

  const handleSaveAsDraft = async () => {
    setIsProcessing(true)
    
    try {
      // Save campaign configuration
      await syncConfigMutation.mutateAsync({
        id: campaignId,
        data: {
          dailyLimit: formData.dailyLimit,
          startDate: formData.startDate,
          timeZone: formData.timeZone,
          sendingWindow: formData.sendingWindow,
          language: formData.language,
          aiResponses: formData.advancedSettings.aiResponses,
          trackEngagement: formData.advancedSettings.trackEngagement,
          timing: formData.timing
        }
      })
      
      // Update campaign status to draft
      await updateStatusMutation.mutateAsync({
        id: campaignId,
        status: CampaignStatus.DRAFT
      })
      
      toast.success('Campaign saved as draft successfully!')
      router.push('/campaigns')
    } catch (error) {
      console.error('❌ Error saving as draft:', error)
      toast.error('Failed to save campaign as draft')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleLaunchCampaign = async () => {
    setIsProcessing(true)
    
    try {
      // First save the configuration
      await syncConfigMutation.mutateAsync({
        id: campaignId,
        data: {
          dailyLimit: formData.dailyLimit,
          startDate: formData.startDate,
          timeZone: formData.timeZone,
          sendingWindow: formData.sendingWindow,
          language: formData.language,
          aiResponses: formData.advancedSettings.aiResponses,
          trackEngagement: formData.advancedSettings.trackEngagement,
          timing: formData.timing
        }
      })
      
      // Determine the status based on clustering configuration
      let targetStatus: CampaignStatus
      
      if (isClusteringEnabled) {
        // If clustering is enabled, set status to paused until personalization is complete
        targetStatus = CampaignStatus.PAUSED
        toast.info('Campaign launched but paused until personalization is complete')
      } else {
        // If clustering is disabled, set status to running
        targetStatus = CampaignStatus.RUNNING
        toast.success('Campaign launched successfully!')
      }
      
      // Update campaign status
      await updateStatusMutation.mutateAsync({
        id: campaignId,
        status: targetStatus
      })
      
      // Invalidate campaign queries to refetch updated data
      queryClient.invalidateQueries({ queryKey: campaignKeys.detail(campaignId) })
      queryClient.invalidateQueries({ queryKey: campaignKeys.lists() })
      
      router.push('/campaigns')
    } catch (error) {
      console.error('❌ Error launching campaign:', error)
      toast.error('Failed to launch campaign')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleDayToggle = (day: string) => {
    setFormData(prev => ({
      ...prev,
      timing: {
        ...prev.timing,
        activeDays: prev.timing.activeDays.includes(day)
          ? prev.timing.activeDays.filter(d => d !== day)
          : [...prev.timing.activeDays, day]
      }
    }))
  }

  // Handle AI response toggle with ICP validation
  const handleAiResponseToggle = (checked: boolean) => {
    if (checked && !icpFormCompleted) {
      // Show ICP form first
      setShowIcpForm(true)
      return
    }
    
    // Allow toggle if ICP is completed or disabling
    setFormData(prev => ({
      ...prev,
      advancedSettings: { ...prev.advancedSettings, aiResponses: checked }
    }))
  }
  
  // Handle ICP form completion
  const handleIcpFormComplete = () => {
    setShowIcpForm(false)
    setIcpFormCompleted(true)
    // Enable AI responses after ICP completion
    setFormData(prev => ({
      ...prev,
      advancedSettings: { ...prev.advancedSettings, aiResponses: true }
    }))
    toast.success('ICP form completed! AI responses are now enabled.')
  }

  if (!isMounted) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="w-full p-6">
      {/* Header */}
      <div className="mb-8">
        <Link href="/campaigns" className="flex items-center text-sm text-gray-600 hover:text-gray-900 mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Campaigns
        </Link>
        <h1 className="text-2xl font-bold">Configure Campaign Settings</h1>
        <p className="text-gray-600 mt-2">Step 4 of 4: Set up your campaign parameters and launch</p>
      </div>

      {/* Progress */}
      <div className="mb-8">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>Step 4 of 4</span>
          <span>100%</span>
        </div>
        <Progress value={100} className="h-2" />
        <div className="flex justify-between mt-2 text-xs text-gray-500">
          <span>Create</span>
          <span>Channels</span>
          <span>ICP</span>
          <span>Upload</span>
          <span>Config</span>
        </div>
      </div>

      {/* Content */}
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Campaign Settings
            </CardTitle>
            <CardDescription>
              Configure the basic parameters for your campaign.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="daily-limit">Daily Contact Limit</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="daily-limit"
                    type="number"
                    placeholder="50"
                    min="1"
                    max="1000"
                    value={dailyLimitLoading ? "Loading..." : (dailyLimitData?.totalDailyLimit || formData.dailyLimit)}
                    disabled={true}
                    className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none bg-gray-50"
                  />
                  <span className="text-sm text-gray-500">(Auto-calculated)</span>
                  {dailyLimitLoading && <Loader2 className="h-4 w-4 animate-spin text-gray-400" />}
                </div>
                {dailyLimitError && (
                  <div className="text-xs text-red-600 mt-1">
                    Error loading daily limit: {dailyLimitError.message}
                  </div>
                )}
                {dailyLimitData?.connectedEmailAccounts && dailyLimitData.connectedEmailAccounts.length > 0 && (
                  <div className="text-xs text-gray-600 mt-1">
                    Based on {dailyLimitData.totalConnectedAccounts} connected email account{dailyLimitData.totalConnectedAccounts !== 1 ? 's' : ''}
                  </div>
                )}
                {dailyLimitData?.totalDailyLimit === 0 && (
                  <div className="text-xs text-gray-600 mt-1">
                    No email channels connected to this campaign. Standard daily limit of 50 will be applied.
                  </div>
                )}
                {dailyLimitData?.connectedEmailAccounts && dailyLimitData.connectedEmailAccounts.length > 0 && (
                  <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                    <div className="text-sm font-medium text-gray-700 mb-2">Connected Email Accounts</div>
                    <div className="space-y-2">
                      {dailyLimitData.connectedEmailAccounts.map((account, index) => (
                        <div key={index} className="flex items-center justify-between text-xs">
                          <span className="text-gray-600">{account.email}</span>
                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-1 rounded-full text-xs ${
                              account.isAvailable ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                            }`}>
                              {account.isAvailable ? 'Available' : 'Unavailable'}
                            </span>
                            <span className="text-gray-500">
                              {account.emailsSent}/{account.dailyLimit} sent
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              
              {/* Daily Limit Summary */}
              {dailyLimitData && (
                <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="text-sm font-medium text-blue-700 mb-2">Daily Limit Summary</div>
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <span className="text-gray-600">Total Daily Limit:</span>
                      <span className="ml-2 font-medium text-blue-700">{dailyLimitData.totalDailyLimit}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Connected Accounts:</span>
                      <span className="ml-2 font-medium text-blue-700">{dailyLimitData.totalConnectedAccounts}</span>
                    </div>
                    {dailyLimitData.date && (
                      <div className="col-span-2">
                        <span className="text-gray-600">Last Updated:</span>
                        <span className="ml-2 font-medium text-blue-700">
                          {new Date(dailyLimitData.date).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}
              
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
              <Label htmlFor="language">Campaign Language</Label>
              <Select value={formData.language} onValueChange={(value) => setFormData(prev => ({ ...prev, language: value as SupportedLanguage }))}>
                <SelectTrigger id="language">
                  <SelectValue placeholder="Select language" />
                </SelectTrigger>
                <SelectContent className="max-h-60">
                  {Object.values(SupportedLanguage).map((language) => (
                    <SelectItem key={language} value={language}>
                      {language}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Sending Schedule
            </CardTitle>
            <CardDescription>
              Configure when your campaign should send messages.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="sending-window">Sending Window</Label>
              <Select value={formData.sendingWindow} onValueChange={(value) => setFormData(prev => ({ ...prev, sendingWindow: value as keyof typeof SENDING_WINDOWS }))}>
                <SelectTrigger id="sending-window">
                  <SelectValue placeholder="Select time window" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="business-hours">Business Hours (9 AM - 5 PM)</SelectItem>
                  <SelectItem value="extended">Extended Hours (8 AM - 8 PM)</SelectItem>
                  <SelectItem value="custom-hours">Custom Hours</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {formData.sendingWindow === "custom-hours" && (
              <div className="space-y-4 p-4 border border-gray-200 rounded-lg bg-gray-50">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="start-time">Start Time</Label>
                    <Input
                      id="start-time"
                      type="time"
                      value={formData.timing.startTime}
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        timing: { ...prev.timing, startTime: e.target.value }
                      }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="end-time">End Time</Label>
                    <Input
                      id="end-time"
                      type="time"
                      value={formData.timing.endTime}
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        timing: { ...prev.timing, endTime: e.target.value }
                      }))}
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <Label>Active Days</Label>
                  <div className="grid grid-cols-2 gap-3">
                    {DAYS_OF_WEEK.map((day) => (
                      <div key={day.value} className="flex items-center space-x-2">
                        <Checkbox
                          id={day.value}
                          checked={formData.timing.activeDays.includes(day.value)}
                          onCheckedChange={() => handleDayToggle(day.value)}
                        />
                        <Label htmlFor={day.value} className="text-sm font-normal">
                          {day.label}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {formData.sendingWindow !== "custom-hours" && (
              <div className="p-4 border border-gray-200 rounded-lg bg-gray-50">
                <div className="text-sm text-gray-600">
                  <strong>Current Schedule:</strong> {SENDING_WINDOWS[formData.sendingWindow].label}
                  <br />
                  <strong>Time:</strong> {formData.timing.startTime} - {formData.timing.endTime}
                  <br />
                  <strong>Days:</strong> {formData.timing.activeDays.map(day => 
                    DAYS_OF_WEEK.find(d => d.value === day)?.label
                  ).join(', ')}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5" />
              AI Prompts
            </CardTitle>
            <CardDescription>
              Configure AI prompts for your campaign. These are automatically populated from your ICP form submission.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="general-prompt">General Instructions</Label>
              <Textarea
                id="general-prompt"
                placeholder="General instructions for AI behavior and response handling..."
                value={formData.prompts.generalPrompt}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  prompts: { ...prev.prompts, generalPrompt: e.target.value }
                }))}
                rows={4}
                className="resize-none"
              />
              <p className="text-xs text-gray-500">
                Define general agentic behavior and instructions for the AI system
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="reply-prompt">Reply Messages</Label>
              <Textarea
                id="reply-prompt"
                placeholder="Configure how the AI should respond to incoming messages and replies..."
                value={formData.prompts.replyPrompt}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  prompts: { ...prev.prompts, replyPrompt: e.target.value }
                }))}
                rows={4}
                className="resize-none"
              />
              <p className="text-xs text-gray-500">
                Configure how the AI should respond to incoming messages and replies
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="message-prompt">First Messages</Label>
              <Textarea
                id="message-prompt"
                placeholder="Set guidelines for generating initial outreach messages and personalization..."
                value={formData.prompts.messagePrompt}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  prompts: { ...prev.prompts, messagePrompt: e.target.value }
                }))}
                rows={4}
                className="resize-none"
              />
              <p className="text-xs text-gray-500">
                Set guidelines for generating initial outreach messages and personalization
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Advanced Settings</CardTitle>
            <CardDescription>
              Configure advanced options for better campaign performance.
              {!icpFormCompleted && (
                <span className="text-amber-600 ml-2">
                  ICP form required for AI responses
                </span>
              )}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Label htmlFor="ai-responses">Enable AI responses (Coming Soon)</Label>
                  {!icpFormCompleted && (
                    <Badge variant="secondary" className="text-xs">
                      ICP Required
                    </Badge>
                  )}
                </div>
                <Switch
                  id="ai-responses"
                  checked={formData.advancedSettings.aiResponses}
                  onCheckedChange={handleAiResponseToggle}
                  // disabled={!icpFormCompleted && formData.advancedSettings.aiResponses}
                  disabled={true}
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
          </CardContent>
        </Card>

        {/* Clustering Information */}
        {isClusteringEnabled && (
          <div className="mt-4 p-4 border border-amber-200 rounded-lg bg-amber-50">
            <div className="flex items-start space-x-2">
              <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5" />
              <div className="text-sm text-amber-800">
                <strong>Clustering Enabled:</strong> This campaign uses AI clustering for personalized messaging.
                {personalizationProgress && (
                  <div className="mt-2">
                    <div className="flex items-center justify-between mb-1">
                      <span>Personalization Progress:</span>
                      <span className="font-medium">{personalizationProgress.progress}%</span>
                    </div>
                    <Progress value={personalizationProgress.progress} className="h-2" />
                    <div className="text-xs mt-1">
                      Status: {personalizationProgress.status === 'completed' ? '✅ Complete' : 
                               personalizationProgress.status === 'in_progress' ? '🔄 In Progress' : 
                               personalizationProgress.status === 'pending' ? '⏳ Pending' : '❌ Failed'}
                    </div>
                    {personalizationProgress.status === 'in_progress' && (
                      <div className="text-xs mt-1 text-amber-700">
                        {personalizationProgress.phaseMessage}
                      </div>
                    )}
                  </div>
                )}
                {!isPersonalizationCompleted && (
                  <div className="mt-2 text-xs text-amber-700">
                    The campaign will be paused until personalization is 100% complete. 
                    You can resume it from the campaign dashboard once ready.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between pt-6">
            <Button variant="outline" onClick={navigateToPreviousStep}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Previous
            </Button>
          
          <div className="flex gap-3">
            <Button 
              onClick={handleSaveAsDraft}
              disabled={isProcessing || syncConfigMutation.isPending}
              variant="outline"
              className="min-w-[120px]"
            >
              {isProcessing || syncConfigMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save as Draft
                </>
              )}
            </Button>
            
            <Button 
              onClick={handleLaunchCampaign}
              disabled={isProcessing || syncConfigMutation.isPending || updateStatusMutation.isPending || isLaunchDisabled}
              className="min-w-[120px]"
            >
              {isProcessing || syncConfigMutation.isPending || updateStatusMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Launching...
                </>
              ) : (
                <>
                  {isClusteringEnabled ? <Pause className="mr-2 h-4 w-4" /> : <Play className="mr-2 h-4 w-4" />}
                  {isClusteringEnabled ? 'Launch & Pause' : 'Launch Campaign'}
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Note */}
        <div className="flex items-start space-x-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <AlertCircle className="h-4 w-4 text-blue-600 mt-0.5" />
          <div className="text-sm text-blue-800">
            <strong>Note:</strong> You can modify these settings later from the campaign dashboard.
          </div>
        </div>
      </div>

      {showIcpForm && (
        <CustomForm
          onFormClose={() => setShowIcpForm(false)}
          onFormComplete={handleIcpFormComplete}
          isOpen={showIcpForm}
          campaignId={campaignId}
          onOpenChange={setShowIcpForm}
          existingResponses={icpSubmissions}
          submissionId={icpSubmissions?.[0]?.id}
        />
      )}
    </div>
  )
} 