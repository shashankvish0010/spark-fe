"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Checkbox } from "@/components/ui/checkbox"
import { ArrowLeft, ArrowRight, Loader2, AlertCircle, Play, Save, Clock, Calendar, Pause, CheckCircle, Settings } from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"
import { useSyncCampaignConfig, useUpdateCampaignStatus, CampaignStatus, campaignKeys, useCampaign, usePersonalizationProgress, useCampaignDailyLimit } from "@/features/campaigns"
import { useCampaignOfferExists } from "@/src/features/ai"
import { useQueryClient } from "@tanstack/react-query"
import { useCampaignNavigation } from "@/src/hooks/use-campaign-navigation"
import { useCampaignCreationStore } from "@/stores/campaign-creation-store"
import { SupportedLanguage } from "@/src/types/language"

const DAYS_OF_WEEK = [
  { value: "monday", label: "Monday" },
  { value: "tuesday", label: "Tuesday" },
  { value: "wednesday", label: "Wednesday" },
  { value: "thursday", label: "Thursday" },
  { value: "friday", label: "Friday" },
  { value: "saturday", label: "Saturday" },
  { value: "sunday", label: "Sunday" },
]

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
  })
  
  const [isProcessing, setIsProcessing] = useState(false)
  
  // Hooks
  const syncConfigMutation = useSyncCampaignConfig()
  const updateStatusMutation = useUpdateCampaignStatus()
  const queryClient = useQueryClient()
  
  // Get campaign data
  const { data: campaign } = useCampaign(campaignId)
  
  // Get campaign daily limit
  const { data: dailyLimitData, isLoading: dailyLimitLoading, error: dailyLimitError } = useCampaignDailyLimit(campaignId)
  
  // Check if campaign has an associated offer using the new API
  const { data: campaignOfferData, isLoading: isLoadingOfferCheck } = useCampaignOfferExists(campaignId)
  const hasAssociatedOffer = campaignOfferData?.exists ?? false
  
  // Get personalization progress if campaign has associated offer
  const { data: personalizationProgress } = usePersonalizationProgress(
    campaign?.personalizationJobId || null, 
    !!campaign?.personalizationJobId && hasAssociatedOffer
  )
  
  // Check if personalization is completed (100% progress)
  const isPersonalizationCompleted = personalizationProgress?.status === 'completed' && personalizationProgress?.progress === 100
  
  // Check if campaign is completed
  const isCampaignCompleted = campaign?.status === CampaignStatus.COMPLETED
  
  // Check if launch button should be disabled (if offer is associated, wait for personalization, or if completed)
  const isLaunchDisabled = isCampaignCompleted || (hasAssociatedOffer && !isPersonalizationCompleted)
  
  // Check if campaign can be launched (not associated with offer or personalization completed, and not completed)
  const canLaunchCampaign = !isCampaignCompleted && (!hasAssociatedOffer || isPersonalizationCompleted)
  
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
      
      // Determine the status based on offer association
      let targetStatus: CampaignStatus
      
      if (hasAssociatedOffer) {
        // If campaign has associated offer, set status to paused until personalization is complete
        targetStatus = CampaignStatus.PAUSED
        toast.info('Campaign launched but paused until personalization is complete')
      } else {
        // If no offer is associated, set status to running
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
    // Allow toggle if ICP is completed or disabling
    setFormData(prev => ({
      ...prev,
      advancedSettings: { ...prev.advancedSettings, aiResponses: checked }
    }))
  }
  
  // Handle ICP form completion
  const handleIcpFormComplete = () => {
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
    <div className="w-full max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="mb-6">
        <Link href="/campaigns" className="flex items-center text-sm text-gray-600 hover:text-gray-900 mb-3">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Campaigns
        </Link>
        <h1 className="text-xl font-bold">Configure Campaign Settings</h1>
        <p className="text-gray-600 text-sm mt-2">Step 3 of 3: Set up your campaign parameters and launch</p>
      </div>

      {/* Progress */}
      <div className="mb-6">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span className="font-medium">Step 3 of 3</span>
          <span className="font-medium">100%</span>
        </div>
        <Progress value={100} className="h-2" />
        <div className="flex justify-between mt-3 text-xs text-gray-500">
          <span>Create</span>
          <span>Channels</span>
          <span>Upload</span>
          <span>Config</span>
        </div>
      </div>

      {/* Content */}
      <div className="space-y-4">
        <Card className="border shadow-sm">
          <CardHeader className="p-5">
            <CardTitle className="flex items-center gap-2 text-lg">
              <div className="p-2 rounded-lg bg-primary/10">
                <Calendar className="h-4 w-4 text-primary" />
              </div>
              Campaign Settings
            </CardTitle>
            <CardDescription className="text-sm">
              Configure the basic parameters for your campaign.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5 pt-0 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="daily-limit" className="text-sm font-medium">Daily Contact Limit</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="daily-limit"
                    type="number"
                    placeholder="50"
                    min="1"
                    max="1000"
                    value={dailyLimitLoading ? "Loading..." : (dailyLimitData?.totalDailyLimit || formData.dailyLimit)}
                    disabled={true}
                    className="h-10 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none bg-gray-50"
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
                <Label htmlFor="start-date" className="text-sm font-medium">Start Date</Label>
                <Input
                  id="start-date"
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
                  className="h-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="time-zone" className="text-sm font-medium">Time Zone</Label>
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
              <Label htmlFor="language" className="text-sm font-medium">Campaign Language</Label>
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

        <Card className="border shadow-sm">
          <CardHeader className="p-5">
            <CardTitle className="flex items-center gap-2 text-lg">
              <div className="p-2 rounded-lg bg-primary/10">
                <Clock className="h-4 w-4 text-primary" />
              </div>
              Sending Schedule
            </CardTitle>
            <CardDescription className="text-sm">
              Configure when your campaign should send messages.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5 pt-0 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="sending-window" className="text-sm font-medium">Sending Window</Label>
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
                    <Label htmlFor="start-time" className="text-sm font-medium">Start Time</Label>
                    <Input
                      id="start-time"
                      type="time"
                      value={formData.timing.startTime}
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        timing: { ...prev.timing, startTime: e.target.value }
                      }))}
                      className="h-10"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="end-time" className="text-sm font-medium">End Time</Label>
                    <Input
                      id="end-time"
                      type="time"
                      value={formData.timing.endTime}
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        timing: { ...prev.timing, endTime: e.target.value }
                      }))}
                      className="h-10"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <Label className="text-sm font-medium">Active Days</Label>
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

        <Card className="border shadow-sm">
          <CardHeader className="p-5">
            <CardTitle className="flex items-center gap-2 text-lg">
              <div className="p-2 rounded-lg bg-primary/10">
                <Settings className="h-4 w-4 text-primary" />
              </div>
              Advanced Settings
            </CardTitle>
            <CardDescription className="text-sm">
              Configure advanced options for better campaign performance.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5 pt-0 space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Label htmlFor="ai-responses" className="text-sm font-medium">Enable AI responses (Coming Soon)</Label>
                </div>
                <Switch
                  id="ai-responses"
                  checked={formData.advancedSettings.aiResponses}
                  onCheckedChange={handleAiResponseToggle}
                  disabled={true}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="track-engagement" className="text-sm font-medium">Track engagement</Label>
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

        {/* Offer Association Information */}
        {hasAssociatedOffer && (
          <div className="mt-4 p-4 border border-amber-200 rounded-lg bg-amber-50">
            <div className="flex items-start space-x-2">
              <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5" />
              <div className="text-sm text-amber-800">
                <strong>Offer Associated:</strong> This campaign has an associated offer for personalized messaging.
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
            <Button variant="outline" onClick={navigateToPreviousStep} className="h-10 font-medium">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Previous
            </Button>
          
          <div className="flex gap-3">
            <Button 
              onClick={handleSaveAsDraft}
              disabled={isProcessing || syncConfigMutation.isPending}
              variant="outline"
              className="min-w-[120px] h-10 font-medium"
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
              className={`min-w-[120px] h-10 font-medium shadow-sm ${
                isCampaignCompleted 
                  ? 'bg-green-600 hover:bg-green-700 text-white' 
                  : ''
              }`}
            >
              {isProcessing || syncConfigMutation.isPending || updateStatusMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Launching...
                </>
              ) : isCampaignCompleted ? (
                <>
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Completed
                </>
              ) : (
                <>
                  {hasAssociatedOffer ? <Pause className="mr-2 h-4 w-4" /> : <Play className="mr-2 h-4 w-4" />}
                  {hasAssociatedOffer ? 'Launch & Pause' : 'Launch Campaign'}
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
    </div>
  )
} 