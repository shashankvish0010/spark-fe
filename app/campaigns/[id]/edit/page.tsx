"use client"

import { useState, useEffect } from "react"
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
} from "lucide-react"
import Link from "next/link"
import { useCampaign, useUpdateCampaign, useDeleteCampaign, useUpdateCampaignStatus } from "@/src/features/campaigns"
import { UpdateCampaignRequest, CampaignChannel, CampaignStatus } from "@/src/features/campaigns"
import { toast } from "sonner"
import { Slider } from "@/components/ui/slider"
import ChatbotSimulator from "@/components/ChatbotSimulator"

export default function EditCampaignPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const { data: campaignResponse, isLoading, error } = useCampaign(params.id)
  const updateCampaignMutation = useUpdateCampaign()
  const deleteCampaignMutation = useDeleteCampaign()
  const updateStatusMutation = useUpdateCampaignStatus()

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    channels: [] as CampaignChannel[],
    connectedChannels: {
      email: false,
      linkedin: false,
      sms: false,
    },
    dailyLimit: 50,
    startDate: "",
    timeZone: "est",
    sendingWindow: "business-hours",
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
        channels: campaign.channels || [],
        connectedChannels: campaign.connectedChannels || {
          email: false,
          linkedin: false,
          sms: false,
        },
        dailyLimit: campaign.dailyLimit || 50,
        startDate: campaign.startDate ? campaign.startDate.split('T')[0] : "",
        timeZone: campaign.timeZone || "est",
        sendingWindow: campaign.sendingWindow || "business-hours",
        advancedSettings: campaign.advancedSettings || {
          autoStopOnReply: true,
          channelSpacing: true,
          personalization: true,
          trackEngagement: true,
        },
      })
    }
  }, [campaign])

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
    
    if (isCurrentlySelected) {
      // Remove channel
      setFormData(prev => ({
        ...prev,
        channels: prev.channels.filter(c => c !== channel),
        connectedChannels: {
          ...prev.connectedChannels,
          [channel]: false
        }
      }))
    } else {
      // Add channel
      setFormData(prev => ({
        ...prev,
        channels: [...prev.channels, channel],
        connectedChannels: {
          ...prev.connectedChannels,
          [channel]: true
        }
      }))
    }
  }

  const handleSave = async () => {
    if (!campaign) return

    setIsSaving(true)
    
    const updateData: UpdateCampaignRequest = {
      id: campaign.id,
      ...formData,
    }

    try {
      await updateCampaignMutation.mutateAsync({ id: campaign.id, data: updateData })
      toast.success("Campaign updated successfully!")
      router.push(`/campaigns/${campaign.id}/dashboard`)
    } catch (error) {
      toast.error("Failed to update campaign")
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
      case "email": return <Mail className="h-4 w-4" />
      case "linkedin": return <MessageSquare className="h-4 w-4" />
      case "sms": return <Smartphone className="h-4 w-4" />
      default: return <Mail className="h-4 w-4" />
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link href={`/campaigns/${campaign.id}/dashboard`}>
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold">Edit Campaign</h1>
            <p className="text-gray-600">Modify campaign settings and configuration</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className={getStatusColor(campaign.status)}>
            {campaign.status.toUpperCase()}
          </Badge>
          {campaign.status === "running" && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleStatusChange(CampaignStatus.PAUSED)}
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
            >
              <Play className="h-4 w-4 mr-2" />
              Start
            </Button>
          )}
          <Button
            variant="destructive"
            size="sm"
            onClick={() => setIsDeleteDialogOpen(true)}
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Delete
          </Button>
        </div>
      </div>

      <Tabs defaultValue="general" className="space-y-6">
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="channels">Channels</TabsTrigger>
          <TabsTrigger value="simulator">Simulator</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
          <TabsTrigger value="advanced">Advanced</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Campaign Information</CardTitle>
              <CardDescription>Basic details about your campaign</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Campaign Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  placeholder="Enter campaign name"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleInputChange("description", e.target.value)}
                  placeholder="Describe your campaign goals and target audience"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startDate">Start Date</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => handleInputChange("startDate", e.target.value)}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="dailyLimit">Daily Limit</Label>
                  <Input
                    id="dailyLimit"
                    type="number"
                    value={formData.dailyLimit}
                    onChange={(e) => handleInputChange("dailyLimit", parseInt(e.target.value) || 0)}
                    placeholder="50"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="channels" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Communication Channels</CardTitle>
              <CardDescription>Select and configure the channels for your outreach</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {Object.values(CampaignChannel).map((channel) => (
                  <Card 
                    key={channel}
                    className={`cursor-pointer transition-all ${
                      formData.channels.includes(channel)
                        ? "ring-2 ring-blue-500 bg-blue-50"
                        : "hover:bg-gray-50"
                    }`}
                    onClick={() => handleChannelToggle(channel)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center space-x-3">
                        {getChannelIcon(channel)}
                        <div className="flex-1">
                          <h3 className="font-medium capitalize">{channel}</h3>
                          <p className="text-sm text-gray-500">
                            {channel === "email" && "Email outreach"}
                            {channel === "linkedin" && "LinkedIn messaging"}
                            {channel === "sms" && "SMS messaging"}
                          </p>
                        </div>
                        {formData.channels.includes(channel) && (
                          <CheckCircle className="h-5 w-5 text-green-500" />
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              
              {formData.channels.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Select at least one channel to continue</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="simulator" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>AI Message Simulator</CardTitle>
              <CardDescription>Test and optimize your campaign messages with AI assistance</CardDescription>
            </CardHeader>
            <CardContent>
              <ChatbotSimulator 
                availableChannels={formData.channels.filter(channel => 
                  channel === "email" || channel === "linkedin" || channel === "sms"
                ) as Array<"email" | "linkedin" | "sms">}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Timing & Schedule</CardTitle>
              <CardDescription>Configure when and how your campaign runs</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="timeZone">Time Zone</Label>
                  <Select
                    value={formData.timeZone}
                    onValueChange={(value) => handleInputChange("timeZone", value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="est">Eastern Time (EST)</SelectItem>
                      <SelectItem value="cst">Central Time (CST)</SelectItem>
                      <SelectItem value="mst">Mountain Time (MST)</SelectItem>
                      <SelectItem value="pst">Pacific Time (PST)</SelectItem>
                      <SelectItem value="utc">UTC</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="sendingWindow">Sending Window</Label>
                  <Select
                    value={formData.sendingWindow}
                    onValueChange={(value) => handleInputChange("sendingWindow", value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="business-hours">Business Hours (9 AM - 5 PM)</SelectItem>
                      <SelectItem value="extended-hours">Extended Hours (8 AM - 8 PM)</SelectItem>
                      <SelectItem value="all-day">All Day (24/7)</SelectItem>
                      <SelectItem value="custom">Custom</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="advanced" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Advanced Settings</CardTitle>
              <CardDescription>Fine-tune your campaign behavior</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Auto-stop on Reply</Label>
                    <p className="text-sm text-gray-500">
                      Automatically stop outreach when a prospect replies
                    </p>
                  </div>
                  <Switch
                    checked={formData.advancedSettings.autoStopOnReply}
                    onCheckedChange={(checked) => handleAdvancedSettingChange("autoStopOnReply", checked)}
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Channel Spacing</Label>
                    <p className="text-sm text-gray-500">
                      Add delays between different channel touches
                    </p>
                  </div>
                  <Switch
                    checked={formData.advancedSettings.channelSpacing}
                    onCheckedChange={(checked) => handleAdvancedSettingChange("channelSpacing", checked)}
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Personalization</Label>
                    <p className="text-sm text-gray-500">
                      Enable dynamic personalization in messages
                    </p>
                  </div>
                  <Switch
                    checked={formData.advancedSettings.personalization}
                    onCheckedChange={(checked) => handleAdvancedSettingChange("personalization", checked)}
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Track Engagement</Label>
                    <p className="text-sm text-gray-500">
                      Monitor opens, clicks, and other engagement metrics
                    </p>
                  </div>
                  <Switch
                    checked={formData.advancedSettings.trackEngagement}
                    onCheckedChange={(checked) => handleAdvancedSettingChange("trackEngagement", checked)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Save/Cancel Actions */}
      <div className="flex items-center justify-between pt-6 border-t">
        <Link href={`/campaigns/${campaign.id}/dashboard`}>
          <Button variant="outline">Cancel</Button>
        </Link>
        <Button onClick={handleSave} disabled={isSaving}>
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
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Campaign</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{campaign.name}"? This action cannot be undone.
              All campaign data, including metrics and lead interactions, will be permanently removed.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Delete Campaign
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
} 