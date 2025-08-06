"use client"

import React, { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  ArrowLeft,
  Save,
  Mail,
  MessageSquare,
  Smartphone,
  Calendar,
  Clock,
  Settings,
  Users,
  Workflow,
  CheckCircle,
  AlertCircle,
  Loader2,
  Trash2,
  Play,
  Pause,
  Square,
  Zap,
  Target,
  Shield,
  Sparkles,
  X,
} from "lucide-react"
import Link from "next/link"
import { useCampaign, useUpdateCampaign, useDeleteCampaign, useUpdateCampaignStatus, useUpdateCampaignConfig } from "@/src/features/campaigns"
import { UpdateCampaignRequest, CampaignChannel, CampaignStatus } from "@/src/features/campaigns"
import { toast } from "sonner"
import { Slider } from "@/components/ui/slider"
import { Pill } from "@/components/ui/pill"
import { useConnectedAccounts } from "@/src/features/user-accounts"
import { RichTextEditor, HTMLPreview } from "@/components/ui/rich-text-editor"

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

export default function EditCampaignPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const resolvedParams = React.use(params)
  const { data: campaignResponse, isLoading, error } = useCampaign(resolvedParams.id)
  const updateCampaignMutation = useUpdateCampaign()
  const deleteCampaignMutation = useDeleteCampaign()
  const updateStatusMutation = useUpdateCampaignStatus()
  const updateCampaignConfigMutation = useUpdateCampaignConfig()

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  
  // Channel accounts state
  const [selectedChannelAccounts, setSelectedChannelAccounts] = useState<{
    email: string[]
    linkedin: string[]
    sms: string[]
  }>({
    email: [],
    linkedin: [],
    sms: []
  })
  
  // Track originally enabled channels
  const [originallyEnabledChannels, setOriginallyEnabledChannels] = useState<{
    email: boolean
    linkedin: boolean
    sms: boolean
  }>({
    email: false,
    linkedin: false,
    sms: false
  })
  
  // Connected accounts hook
  const { data: connectedAccounts, isLoading: isLoadingAccounts } = useConnectedAccounts()
  
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    channels: [] as CampaignChannel[],
    dailyLimit: 50,
    startDate: "",
    timeZone: "est",
    sendingWindow: "business-hours" as keyof typeof SENDING_WINDOWS,
    timing: {
      startTime: "09:00",
      endTime: "17:00",
      activeDays: ["monday", "tuesday", "wednesday", "thursday", "friday"],
      isActive: true
    },
    advancedSettings: {
      autoStopOnReply: true,
      channelSpacing: true,
      personalization: true,
      trackEngagement: true,
    },
  })

  const campaign = campaignResponse
  
  // Populate form when campaign data loads
  useEffect(() => {
    if (campaign) {
      setFormData({
        name: campaign.name || "",
        description: campaign.description || "",
        channels: campaign.config?.channels || [],
        dailyLimit: campaign.config?.dailyLimit || 50,
        startDate: campaign.config?.startDate ? new Date(campaign.config.startDate).toISOString().split('T')[0] : "",
        timeZone: campaign.config?.timeZone || "est",
        sendingWindow: (campaign.config?.sendingWindow as keyof typeof SENDING_WINDOWS) || "business-hours",
        timing: campaign.config?.timing || {
          startTime: "09:00",
          endTime: "17:00",
          activeDays: ["monday", "tuesday", "wednesday", "thursday", "friday"],
          isActive: true
        },
        advancedSettings: {
          autoStopOnReply: true,
          channelSpacing: true,
          personalization: campaign.config?.aiResponses ?? true,
          trackEngagement: campaign.config?.trackEngagement ?? true,
        },
      })
    }
  }, [campaign])

  // Initialize selectedChannelAccounts from campaign data
  useEffect(() => {
    if (campaign && connectedAccounts) {
      // Check which channels are enabled in the campaign using connectedChannels
      const connectedChannels = campaign.config?.connectedChannels || { email: false, linkedin: false, sms: false }
      const hasEmail = connectedChannels.email === true
      const hasLinkedin = connectedChannels.linkedin === true
      const hasSms = connectedChannels.sms === true
      
      // Set originally enabled channels
      setOriginallyEnabledChannels({
        email: hasEmail,
        linkedin: hasLinkedin,
        sms: hasSms
      })
      
      // Initialize with all available accounts for the channels that are enabled
      const initialChannelAccounts = {
        email: hasEmail ? (connectedAccounts.email || []) : [],
        linkedin: hasLinkedin ? (connectedAccounts.linkedin || []) : [],
        sms: hasSms ? (connectedAccounts.sms || []) : []
      }
      setSelectedChannelAccounts(initialChannelAccounts)
    }
  }, [campaign, connectedAccounts])

  // Update formData.channels when selectedChannelAccounts changes
  useEffect(() => {
    // Only include channels that have at least one account connected
    const activeChannels: CampaignChannel[] = []
    if (selectedChannelAccounts.email.length > 0) activeChannels.push(CampaignChannel.EMAIL)
    if (selectedChannelAccounts.linkedin.length > 0) activeChannels.push(CampaignChannel.LINKEDIN)
    if (selectedChannelAccounts.sms.length > 0) activeChannels.push(CampaignChannel.SMS)
    
    setFormData(prev => ({
      ...prev,
      channels: activeChannels
    }))
  }, [selectedChannelAccounts])

  // Update timing when sending window changes
  useEffect(() => {
    const windowConfig = SENDING_WINDOWS[formData.sendingWindow]
    if (windowConfig && formData.sendingWindow !== "custom-hours") {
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

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleAdvancedSettingChange = (setting: string, value: boolean) => {
    setFormData(prev => ({
      ...prev,
      advancedSettings: {
        ...prev.advancedSettings,
        [setting]: value
      }
    }))
  }

  const handleChannelToggle = (channel: CampaignChannel) => {
    const isCurrentlySelected = formData.channels.includes(channel)
    
    if (isCurrentlySelected && formData.channels.length > 1) {
      // Remove channel only if there's more than one selected
      setFormData(prev => ({
        ...prev,
        channels: prev.channels.filter(c => c !== channel)
      }))
    } else if (!isCurrentlySelected) {
      // Add channel
      setFormData(prev => ({
        ...prev,
        channels: [...prev.channels, channel]
      }))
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

  // Channel account management functions
  const handleChannelAccountToggle = (channelType: 'email' | 'linkedin' | 'sms', checked: boolean) => {
    if (checked) {
      // Connect all available accounts for this channel
      const availableAccounts = connectedAccounts?.[channelType] || []
      if (availableAccounts.length > 0) {
        setSelectedChannelAccounts(prev => ({
          ...prev,
          [channelType]: availableAccounts
        }))
        toast.success(`${channelType} accounts connected successfully!`)
      } else {
        // If no accounts are available but we want to enable the channel,
        // we can still enable it with an empty array to show it as connected
        setSelectedChannelAccounts(prev => ({
          ...prev,
          [channelType]: []
        }))
        toast.info(`No ${channelType} accounts available, but channel is enabled`)
      }
    } else {
      // Disconnect all accounts for this channel and remove it from the campaign
      setSelectedChannelAccounts(prev => ({
        ...prev,
        [channelType]: []
      }))
      // Also update originallyEnabledChannels to reflect the disabled state
      setOriginallyEnabledChannels(prev => ({
        ...prev,
        [channelType]: false
      }))
      toast.success(`${channelType} channel removed from campaign`)
    }
  }

  const handleRemoveChannelAccount = (channelType: 'email' | 'linkedin' | 'sms', account: string) => {
    setSelectedChannelAccounts(prev => ({
      ...prev,
      [channelType]: prev[channelType].filter(acc => acc !== account)
    }))
    toast.success(`${account} removed from ${channelType} channel`)
  }

  const handleSave = async () => {
    if (!campaign) return

    setIsSaving(true)
    
    // Determine which channels are active based on selected accounts
    // Only include channels that have at least one account connected
    const activeChannels: CampaignChannel[] = []
    if (selectedChannelAccounts.email.length > 0) activeChannels.push(CampaignChannel.EMAIL)
    if (selectedChannelAccounts.linkedin.length > 0) activeChannels.push(CampaignChannel.LINKEDIN)
    if (selectedChannelAccounts.sms.length > 0) activeChannels.push(CampaignChannel.SMS)
    
    // Create connectedChannels object based on selected accounts
    // Only set to true if there are actual accounts connected
    const connectedChannels = {
      email: selectedChannelAccounts.email.length > 0,
      linkedin: selectedChannelAccounts.linkedin.length > 0,
      sms: selectedChannelAccounts.sms.length > 0
    }
    
    const updateData: UpdateCampaignRequest = {
      name: formData.name,
      description: formData.description,
      channels: activeChannels,
      connectedChannels: connectedChannels,
      dailyLimit: formData.dailyLimit,
      startDate: formData.startDate,
      timeZone: formData.timeZone,
      sendingWindow: formData.sendingWindow,
      advancedSettings: {
        autoStopOnReply: formData.advancedSettings.autoStopOnReply,
        channelSpacing: formData.advancedSettings.channelSpacing,
        personalization: formData.advancedSettings.personalization,
        trackEngagement: formData.advancedSettings.trackEngagement
      },
      timing: formData.timing,
    }

    // Config data for aiResponses and trackEngagement
    const configData = {
      aiResponses: formData.advancedSettings.personalization, // personalization field maps to aiResponses
      trackEngagement: formData.advancedSettings.trackEngagement,
      dailyLimit: formData.dailyLimit
    }

    try {
      // Update general campaign data
      const result = await updateCampaignMutation.mutateAsync({ id: campaign.id, data: updateData })
      
      // Update campaign config (aiResponses and trackEngagement)
      await updateCampaignConfigMutation.mutateAsync({ id: campaign.id, data: configData })
      
      toast.success("Campaign updated successfully!")
      router.push(`/campaigns`)
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to update campaign"
      toast.error(`Update failed: ${errorMessage}`)
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!campaign) return

    try {
      await deleteCampaignMutation.mutateAsync(campaign.id)
      toast.success("Campaign deleted successfully!")
      router.push("/campaigns")
    } catch (error) {
      toast.error("Failed to delete campaign")
    }
  }

  const handleStatusChange = async (newStatus: CampaignStatus) => {
    if (!campaign) return

    try {
      await updateStatusMutation.mutateAsync({ id: campaign.id, status: newStatus })
      toast.success(`Campaign ${newStatus} successfully!`)
    } catch (error) {
      toast.error(`Failed to ${newStatus} campaign`)
    }
  }

  const getChannelIcon = (channel: string) => {
    switch (channel) {
      case "email": return <Mail className="h-5 w-5" />
      case "linkedin": return <MessageSquare className="h-5 w-5" />
      case "sms": return <Smartphone className="h-5 w-5" />
      default: return <Mail className="h-5 w-5" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "running": return "bg-green-100 text-green-800 border-green-200"
      case "paused": return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "draft": return "bg-gray-100 text-gray-800 border-gray-200"
      case "completed": return "bg-blue-100 text-blue-800 border-blue-200"
      default: return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  // Check if start date is editable (not past or current date)
  const isStartDateEditable = () => {
    if (!campaign?.createdAt) return true
    
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const createdAt = new Date(campaign.createdAt)
    createdAt.setHours(0, 0, 0, 0)
    
    // If campaign was created in the past (createdAt < today), disable editing
    if (createdAt < today) {
      return false
    }
    
    return true
  }

  // Get the reason why start date is not editable
  const getStartDateDisabledReason = () => {
    if (!campaign?.createdAt) return null
    
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const createdAt = new Date(campaign.createdAt)
    createdAt.setHours(0, 0, 0, 0)
    
    if (createdAt < today) {
      return `Start date cannot be changed as the campaign was created on ${formatStartDate(campaign.createdAt)}`
    }
    
    return null
  }

  // Format start date for display
  const formatStartDate = (dateString: string) => {
    if (!dateString) return ""
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    })
  }

  // Format datetime for display
  const formatDateTime = (dateString: string) => {
    if (!dateString) return ""
    const date = new Date(dateString)
    return date.toLocaleString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (error || !campaign) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Campaign Not Found</h2>
          <p className="text-gray-600 mb-4">The campaign you're looking for doesn't exist or has been deleted.</p>
          <Link href="/campaigns">
            <Button>Back to Campaigns</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between bg-white rounded-2xl p-6 shadow-sm border">
        <div className="flex items-center space-x-4">
          <Link href="/campaigns">
            <Button variant="ghost" size="icon" className="rounded-xl">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Edit Campaign</h1>
            <p className="text-gray-600">Modify campaign settings and configuration</p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <Badge variant="outline" className={`${getStatusColor(campaign.status)} rounded-xl px-3 py-1`}>
            {campaign.status?.toUpperCase()}
          </Badge>
          {campaign.status === "running" && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleStatusChange(CampaignStatus.PAUSED)}
              className="rounded-xl"
            >
              <Pause className="h-4 w-4 mr-2" />
              Pause
            </Button>
          )}
          {campaign.status === "paused" && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleStatusChange(CampaignStatus.RUNNING)}
              className="rounded-xl"
            >
              <Play className="h-4 w-4 mr-2" />
              Resume
            </Button>
          )}
          {campaign.status === "draft" && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleStatusChange(CampaignStatus.RUNNING)}
              className="rounded-xl"
            >
              <Play className="h-4 w-4 mr-2" />
              Start
            </Button>
          )}
          <Button
            variant="destructive"
            size="sm"
            onClick={() => setIsDeleteDialogOpen(true)}
            className="rounded-xl"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Delete
          </Button>
        </div>
      </div>

      <Tabs defaultValue="general" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 bg-gray-100 p-1 rounded-2xl">
          <TabsTrigger value="general" className="rounded-xl data-[state=active]:bg-white">General</TabsTrigger>
          <TabsTrigger value="channels" className="rounded-xl data-[state=active]:bg-white">Channels</TabsTrigger>
          <TabsTrigger value="settings" className="rounded-xl data-[state=active]:bg-white">Schedule</TabsTrigger>
          <TabsTrigger value="advanced" className="rounded-xl data-[state=active]:bg-white">Advanced</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-6">
          <Card className="border-0 shadow-sm bg-white rounded-2xl">
            <CardHeader className="p-8 pb-6">
              <CardTitle className="text-xl font-semibold text-gray-900">Campaign Information</CardTitle>
              <CardDescription>Basic details about your campaign</CardDescription>
            </CardHeader>
            <CardContent className="px-8 pb-8 space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm font-medium text-gray-700">Campaign Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  placeholder="Enter campaign name"
                  className="rounded-xl border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description" className="text-sm font-medium text-gray-700">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleInputChange("description", e.target.value)}
                  placeholder="Describe your campaign goals and target audience"
                  rows={3}
                  className="rounded-xl border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="startDate" className="text-sm font-medium text-gray-700">Start Date</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => handleInputChange("startDate", e.target.value)}
                    disabled={!isStartDateEditable()}
                    className="rounded-xl border-gray-200 focus:border-blue-500 focus:ring-blue-500 disabled:bg-gray-50"
                  />
                  {formData.startDate && (
                    <p className="text-xs text-gray-600">
                      Current start date: {formatStartDate(formData.startDate)}
                    </p>
                  )}
                  {campaign?.createdAt && (
                    <p className="text-xs text-gray-500">
                      Created: {formatDateTime(campaign.createdAt)}
                    </p>
                  )}
                  {!isStartDateEditable() && getStartDateDisabledReason() && (
                    <p className="text-xs text-amber-600">
                      {getStartDateDisabledReason()}
                    </p>
                  )}
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="dailyLimit" className="text-sm font-medium text-gray-700">Daily Limit</Label>
                  <Input
                    id="dailyLimit"
                    type="number"
                    value={formData.dailyLimit}
                    onChange={(e) => handleInputChange("dailyLimit", parseInt(e.target.value) || 0)}
                    placeholder="50"
                    className="rounded-xl border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="channels" className="space-y-6">
          <Card className="border-0 shadow-sm bg-white rounded-2xl">
            <CardHeader className="p-8 pb-6">
              <CardTitle className="text-xl font-semibold text-gray-900">Communication Channels</CardTitle>
              <CardDescription>Manage the channels and accounts used for this campaign</CardDescription>
            </CardHeader>
            <CardContent className="px-8 pb-8 space-y-6">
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
                        <div className="font-medium">Email</div>
                        <div className="text-sm text-gray-500">Connect your email accounts for outreach</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {selectedChannelAccounts.email.length > 0 ? (
                        <div className="flex items-center space-x-2 text-green-600">
                          <CheckCircle className="h-4 w-4" />
                          <span className="text-sm font-medium">{selectedChannelAccounts.email.length} connected</span>
                        </div>
                      ) : originallyEnabledChannels.email ? (
                        <div className="flex items-center space-x-2 text-green-600">
                          <CheckCircle className="h-4 w-4" />
                          <span className="text-sm font-medium">Enabled</span>
                        </div>
                      ) : connectedAccounts?.email && connectedAccounts.email.length > 0 ? (
                        <div className="flex items-center space-x-2 text-blue-600">
                          <span className="text-sm font-medium">{connectedAccounts.email.length} available</span>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-2 text-gray-500">
                          <span className="text-sm">No accounts</span>
                        </div>
                      )}
                      <Checkbox 
                        checked={Boolean(selectedChannelAccounts.email.length > 0 || originallyEnabledChannels.email)} 
                        onCheckedChange={(checked) => handleChannelAccountToggle('email', Boolean(checked))}
                        disabled={isLoadingAccounts}
                      />
                    </div>
                  </div>
                  {/* Show available accounts */}
                  {connectedAccounts?.email && connectedAccounts.email.length > 0 && selectedChannelAccounts.email.length === 0 && !originallyEnabledChannels.email && (
                    <div className="mt-3 pt-3 border-t">
                      <div className="space-y-2">
                        <div className="text-sm font-medium text-gray-700">Available accounts:</div>
                        <div className="flex flex-wrap gap-2">
                          {connectedAccounts.email.map((account) => (
                            <Badge key={account} variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                              {account}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {selectedChannelAccounts.email.length > 0 && (
                    <div className="mt-3 pt-3 border-t">
                      <div className="space-y-2">
                        <div className="text-sm font-medium text-green-700">Connected accounts:</div>
                        <div className="flex flex-wrap gap-2">
                          {selectedChannelAccounts.email.map((account) => (
                            <div key={account} className="inline-flex items-center gap-1 px-2 py-1 rounded-full border text-xs font-medium shadow-sm transition-all duration-200 hover:shadow-md hover:scale-105 bg-blue-50 text-blue-700 border-blue-200">
                              <span className="truncate max-w-[120px]">{account}</span>
                              <button
                                onClick={() => handleRemoveChannelAccount('email', account)}
                                className="flex-shrink-0 ml-1 p-0.5 rounded-full hover:bg-red-100 hover:text-red-700 transition-colors focus:outline-none focus:ring-1 focus:ring-red-300"
                                type="button"
                                aria-label="Remove"
                              >
                                <X className="h-3 w-3" />
                              </button>
                        </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {originallyEnabledChannels.email && selectedChannelAccounts.email.length === 0 && (
                    <div className="mt-3 pt-3 border-t">
                      <div className="space-y-2">
                        <div className="text-sm font-medium text-amber-700">Channel enabled but no accounts connected</div>
                        <p className="text-xs text-amber-600">This channel was enabled in the campaign but no accounts are currently connected.</p>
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
                        <div className="font-medium">LinkedIn</div>
                        <div className="text-sm text-gray-500">Automate LinkedIn outreach and connections</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {selectedChannelAccounts.linkedin.length > 0 ? (
                        <div className="flex items-center space-x-2 text-green-600">
                          <CheckCircle className="h-4 w-4" />
                          <span className="text-sm font-medium">{selectedChannelAccounts.linkedin.length} connected</span>
                        </div>
                      ) : originallyEnabledChannels.linkedin ? (
                        <div className="flex items-center space-x-2 text-green-600">
                          <CheckCircle className="h-4 w-4" />
                          <span className="text-sm font-medium">Enabled</span>
                        </div>
                      ) : connectedAccounts?.linkedin && connectedAccounts.linkedin.length > 0 ? (
                        <div className="flex items-center space-x-2 text-blue-600">
                          <span className="text-sm font-medium">{connectedAccounts.linkedin.length} available</span>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-2 text-gray-500">
                          <span className="text-sm">No accounts</span>
                        </div>
                      )}
                      <Checkbox 
                        checked={Boolean(selectedChannelAccounts.linkedin.length > 0 || originallyEnabledChannels.linkedin)} 
                        onCheckedChange={(checked) => handleChannelAccountToggle('linkedin', Boolean(checked))}
                        disabled={isLoadingAccounts}
                      />
                    </div>
                  </div>
                  {/* Show available accounts */}
                  {connectedAccounts?.linkedin && connectedAccounts.linkedin.length > 0 && selectedChannelAccounts.linkedin.length === 0 && !originallyEnabledChannels.linkedin && (
                    <div className="mt-3 pt-3 border-t">
                      <div className="space-y-2">
                        <div className="text-sm font-medium text-gray-700">Available accounts:</div>
                        <div className="flex flex-wrap gap-2">
                          {connectedAccounts.linkedin.map((account) => (
                            <Badge key={account} variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                              {account}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {selectedChannelAccounts.linkedin.length > 0 && (
                    <div className="mt-3 pt-3 border-t">
                      <div className="space-y-2">
                        <div className="text-sm font-medium text-green-700">Connected accounts:</div>
                        <div className="flex flex-wrap gap-2">
                          {selectedChannelAccounts.linkedin.map((account) => (
                            <div key={account} className="inline-flex items-center gap-1 px-2 py-1 rounded-full border text-xs font-medium shadow-sm transition-all duration-200 hover:shadow-md hover:scale-105 bg-blue-50 text-blue-700 border-blue-200">
                              <span className="truncate max-w-[120px]">{account}</span>
                              <button
                                onClick={() => handleRemoveChannelAccount('linkedin', account)}
                                className="flex-shrink-0 ml-1 p-0.5 rounded-full hover:bg-red-100 hover:text-red-700 transition-colors focus:outline-none focus:ring-1 focus:ring-red-300"
                                type="button"
                                aria-label="Remove"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                </div>
              )}

                  {originallyEnabledChannels.linkedin && selectedChannelAccounts.linkedin.length === 0 && (
                    <div className="mt-3 pt-3 border-t">
                      <div className="space-y-2">
                        <div className="text-sm font-medium text-amber-700">Channel enabled but no accounts connected</div>
                        <p className="text-xs text-amber-600">This channel was enabled in the campaign but no accounts are currently connected.</p>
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
                        <div className="font-medium">SMS</div>
                        <div className="text-sm text-gray-500">Send text messages for direct outreach</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {selectedChannelAccounts.sms.length > 0 ? (
                        <div className="flex items-center space-x-2 text-green-600">
                          <CheckCircle className="h-4 w-4" />
                          <span className="text-sm font-medium">{selectedChannelAccounts.sms.length} connected</span>
                        </div>
                      ) : originallyEnabledChannels.sms ? (
                        <div className="flex items-center space-x-2 text-green-600">
                          <CheckCircle className="h-4 w-4" />
                          <span className="text-sm font-medium">Enabled</span>
                        </div>
                      ) : connectedAccounts?.sms && connectedAccounts.sms.length > 0 ? (
                        <div className="flex items-center space-x-2 text-blue-600">
                          <span className="text-sm font-medium">{connectedAccounts.sms.length} available</span>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-2 text-gray-500">
                          <span className="text-sm">No accounts</span>
                        </div>
                      )}
                      <Checkbox 
                        checked={Boolean(selectedChannelAccounts.sms.length > 0 || originallyEnabledChannels.sms)} 
                        onCheckedChange={(checked) => handleChannelAccountToggle('sms', Boolean(checked))}
                        disabled={isLoadingAccounts}
                      />
                    </div>
                  </div>
                  {/* Show available accounts */}
                  {connectedAccounts?.sms && connectedAccounts.sms.length > 0 && selectedChannelAccounts.sms.length === 0 && !originallyEnabledChannels.sms && (
                    <div className="mt-3 pt-3 border-t">
                      <div className="space-y-2">
                        <div className="text-sm font-medium text-gray-700">Available numbers:</div>
                  <div className="flex flex-wrap gap-2">
                          {connectedAccounts.sms.map((account) => (
                            <Badge key={account} variant="outline" className="bg-green-50 text-green-700 border-green-200">
                              {account}
                      </Badge>
                    ))}
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {selectedChannelAccounts.sms.length > 0 && (
                    <div className="mt-3 pt-3 border-t">
                      <div className="space-y-2">
                        <div className="text-sm font-medium text-green-700">Connected numbers:</div>
                        <div className="flex flex-wrap gap-2">
                          {selectedChannelAccounts.sms.map((account) => (
                            <div key={account} className="inline-flex items-center gap-1 px-2 py-1 rounded-full border text-xs font-medium shadow-sm transition-all duration-200 hover:shadow-md hover:scale-105 bg-green-50 text-green-700 border-green-200">
                              <span className="truncate max-w-[120px]">{account}</span>
                              <button
                                onClick={() => handleRemoveChannelAccount('sms', account)}
                                className="flex-shrink-0 ml-1 p-0.5 rounded-full hover:bg-red-100 hover:text-red-700 transition-colors focus:outline-none focus:ring-1 focus:ring-red-300"
                                type="button"
                                aria-label="Remove"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {originallyEnabledChannels.sms && selectedChannelAccounts.sms.length === 0 && (
                    <div className="mt-3 pt-3 border-t">
                      <div className="space-y-2">
                        <div className="text-sm font-medium text-amber-700">Channel enabled but no accounts connected</div>
                        <p className="text-xs text-amber-600">This channel was enabled in the campaign but no accounts are currently connected.</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Summary */}
              {(Object.values(selectedChannelAccounts).some(channels => channels.length > 0) || 
                Object.values(originallyEnabledChannels).some(enabled => enabled)) && (
                <div className="mt-6 p-4 bg-blue-50 rounded-2xl">
                  <div className="flex items-center space-x-2 mb-3">
                    <CheckCircle className="h-5 w-5 text-blue-600" />
                    <span className="font-medium text-blue-900">Connected Channels Summary</span>
                  </div>
                  <div className="space-y-2">
                    {(selectedChannelAccounts.email.length > 0 || originallyEnabledChannels.email) && (
                      <div className="flex items-center space-x-2">
                        <Mail className="h-4 w-4 text-blue-600" />
                        <span className="text-sm text-blue-800">
                          Email: {selectedChannelAccounts.email.length > 0 
                            ? `${selectedChannelAccounts.email.length} account${selectedChannelAccounts.email.length !== 1 ? 's' : ''}`
                            : 'Enabled (no accounts connected)'
                          }
                        </span>
                      </div>
                    )}
                    {(selectedChannelAccounts.linkedin.length > 0 || originallyEnabledChannels.linkedin) && (
                      <div className="flex items-center space-x-2">
                        <MessageSquare className="h-4 w-4 text-blue-600" />
                        <span className="text-sm text-blue-800">
                          LinkedIn: {selectedChannelAccounts.linkedin.length > 0 
                            ? `${selectedChannelAccounts.linkedin.length} account${selectedChannelAccounts.linkedin.length !== 1 ? 's' : ''}`
                            : 'Enabled (no accounts connected)'
                          }
                        </span>
                      </div>
                    )}
                    {(selectedChannelAccounts.sms.length > 0 || originallyEnabledChannels.sms) && (
                      <div className="flex items-center space-x-2">
                        <Smartphone className="h-4 w-4 text-green-600" />
                        <span className="text-sm text-green-800">
                          SMS: {selectedChannelAccounts.sms.length > 0 
                            ? `${selectedChannelAccounts.sms.length} number${selectedChannelAccounts.sms.length !== 1 ? 's' : ''}`
                            : 'Enabled (no accounts connected)'
                          }
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <Card className="border-0 shadow-sm bg-white rounded-2xl">
            <CardHeader className="p-8 pb-6">
              <CardTitle className="text-xl font-semibold text-gray-900">Timing & Schedule</CardTitle>
              <CardDescription>Configure when and how your campaign runs</CardDescription>
            </CardHeader>
            <CardContent className="px-8 pb-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="timeZone" className="text-sm font-medium text-gray-700">Time Zone</Label>
                  <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
                    <span className="text-gray-600 capitalize">{formData.timeZone}</span>
                  </div>
                  <p className="text-xs text-gray-500">Time zone cannot be changed after campaign creation</p>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="sendingWindow" className="text-sm font-medium text-gray-700">Sending Window</Label>
                  <Select
                    value={formData.sendingWindow}
                    onValueChange={(value) => handleInputChange("sendingWindow", value)}
                  >
                    <SelectTrigger className="rounded-xl border-gray-200 focus:border-blue-500 focus:ring-blue-500">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="business-hours">Business Hours (9 AM - 5 PM)</SelectItem>
                      <SelectItem value="extended">Extended Hours (8 AM - 8 PM)</SelectItem>
                      <SelectItem value="custom-hours">Custom Hours</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {formData.sendingWindow === "custom-hours" && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-sm font-medium text-gray-700">Start Time</Label>
                      <Input
                        type="time"
                        value={formData.timing.startTime}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          timing: { ...prev.timing, startTime: e.target.value }
                        }))}
                        className="rounded-xl border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-medium text-gray-700">End Time</Label>
                      <Input
                        type="time"
                        value={formData.timing.endTime}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          timing: { ...prev.timing, endTime: e.target.value }
                        }))}
                        className="rounded-xl border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Label className="text-sm font-medium text-gray-700">Active Days</Label>
                    <div className="grid grid-cols-7 gap-2">
                      {DAYS_OF_WEEK.map((day) => (
                        <div key={day.value} className="flex flex-col items-center space-y-2">
                          <Checkbox
                            id={day.value}
                            checked={formData.timing.activeDays.includes(day.value)}
                            onCheckedChange={() => handleDayToggle(day.value)}
                            className="rounded-lg"
                          />
                          <Label htmlFor={day.value} className="text-xs text-gray-600 cursor-pointer">
                            {day.label.slice(0, 3)}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="advanced" className="space-y-6">
          <Card className="border-0 shadow-sm bg-white rounded-2xl">
            <CardHeader className="p-8 pb-6">
              <CardTitle className="text-xl font-semibold text-gray-900">Advanced Settings</CardTitle>
              <CardDescription>Fine-tune your campaign behavior</CardDescription>
            </CardHeader>
            <CardContent className="px-8 pb-8 space-y-6">
              <div className="space-y-4">
                {/* <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <Shield className="h-5 w-5 text-green-600" />
                    </div>
                  <div className="space-y-0.5">
                      <Label className="text-sm font-medium text-gray-900">Auto-stop on Reply</Label>
                    <p className="text-sm text-gray-500">
                      Automatically stop outreach when a prospect replies
                    </p>
                    </div>
                  </div>
                  <Switch
                    checked={formData.advancedSettings.autoStopOnReply}
                    onCheckedChange={(checked) => handleAdvancedSettingChange("autoStopOnReply", checked)}
                  />
                </div> */}

                {/* <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Clock className="h-5 w-5 text-blue-600" />
                    </div>
                  <div className="space-y-0.5">
                      <Label className="text-sm font-medium text-gray-900">Channel Spacing</Label>
                    <p className="text-sm text-gray-500">
                      Add delays between different channel touches
                    </p>
                    </div>
                  </div>
                  <Switch
                    checked={formData.advancedSettings.channelSpacing}
                    onCheckedChange={(checked) => handleAdvancedSettingChange("channelSpacing", checked)}
                  />
                </div> */}

                <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <Sparkles className="h-5 w-5 text-purple-600" />
                    </div>
                  <div className="space-y-0.5">
                      <Label className="text-sm font-medium text-gray-900">AI Response</Label>
                    <p className="text-sm text-gray-500">
                      Enable AI-powered response generation
                    </p>
                    </div>
                  </div>
                  <Checkbox
                    checked={Boolean(formData.advancedSettings.personalization)}
                    onCheckedChange={(checked) => handleAdvancedSettingChange("personalization", Boolean(checked))}
                  />
                </div>

                <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-orange-100 rounded-lg">
                      <Target className="h-5 w-5 text-orange-600" />
                    </div>
                  <div className="space-y-0.5">
                      <Label className="text-sm font-medium text-gray-900">Track Engagement</Label>
                    <p className="text-sm text-gray-500">
                      Monitor opens, clicks, and other engagement metrics
                    </p>
                    </div>
                  </div>
                  <Checkbox
                    checked={Boolean(formData.advancedSettings.trackEngagement)}
                    onCheckedChange={(checked) => handleAdvancedSettingChange("trackEngagement", Boolean(checked))}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Save/Cancel Actions */}
      <div className="flex items-center justify-between pt-6 border-t bg-white rounded-2xl p-6 shadow-sm">
        <Link href="/campaigns">
          <Button variant="outline" className="rounded-xl">
            Cancel
          </Button>
        </Link>
        <Button onClick={handleSave} disabled={isSaving} className="rounded-xl bg-blue-600 hover:bg-blue-700">
          {isSaving ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" />
              Save Changes
            </>
          )}
        </Button>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">Delete Campaign</DialogTitle>
            <DialogDescription className="text-gray-600">
              Are you sure you want to delete "{campaign.name}"? This action cannot be undone.
              All campaign data, including metrics and lead interactions, will be permanently removed.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete} className="rounded-xl">
              Delete Campaign
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
} 
 