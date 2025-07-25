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
import { Separator } from "@/components/ui/separator"
import { ArrowLeft, ArrowRight, Loader2, AlertCircle, Play, Save } from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"
import { useSyncCampaignConfig, useUpdateCampaignStatus, CampaignStatus } from "@/features/campaigns"

export default function ConfigurationPage() {
  const router = useRouter()
  const params = useParams()
  const [isMounted, setIsMounted] = useState(false)
  
  const campaignId = params.campaignId as string
  
  const [formData, setFormData] = useState({
    dailyLimit: 50,
    startDate: new Date().toISOString().split('T')[0],
    timeZone: "est",
    sendingWindow: "business-hours",
    advancedSettings: {
      autoStopOnReply: true,
      channelSpacing: true,
      personalization: true,
      trackEngagement: true,
    }
  })
  
  const [isProcessing, setIsProcessing] = useState(false)
  
  // Hooks
  const syncConfigMutation = useSyncCampaignConfig()
  const updateStatusMutation = useUpdateCampaignStatus()
  
  useEffect(() => {
    setIsMounted(true)
  }, [])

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
          autoStopOnReply: formData.advancedSettings.autoStopOnReply,
          channelSpacing: formData.advancedSettings.channelSpacing,
          personalization: formData.advancedSettings.personalization,
          trackEngagement: formData.advancedSettings.trackEngagement,
        }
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
          autoStopOnReply: formData.advancedSettings.autoStopOnReply,
          channelSpacing: formData.advancedSettings.channelSpacing,
          personalization: formData.advancedSettings.personalization,
          trackEngagement: formData.advancedSettings.trackEngagement,
        }
      })
      
      // Then update status to running
      await updateStatusMutation.mutateAsync({
        id: campaignId,
        status: CampaignStatus.RUNNING
      })
      
      toast.success('Campaign launched successfully!')
      router.push('/campaigns')
    } catch (error) {
      console.error('❌ Error launching campaign:', error)
      toast.error('Failed to launch campaign')
    } finally {
      setIsProcessing(false)
    }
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
            <CardTitle>Campaign Settings</CardTitle>
            <CardDescription>
              Configure the basic parameters for your campaign.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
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
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Advanced Settings</CardTitle>
            <CardDescription>
              Configure advanced options for better campaign performance.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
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
          </CardContent>
        </Card>

        <div className="flex items-start space-x-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <AlertCircle className="h-4 w-4 text-blue-600 mt-0.5" />
          <div className="text-sm text-blue-800">
            <strong>Note:</strong> You can modify these settings later from the campaign dashboard.
          </div>
        </div>

        {/* Navigation */}
        <div className="flex justify-between pt-6">
          <Link href={`/campaigns/create/upload-lead/${campaignId}`}>
            <Button variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Previous
            </Button>
          </Link>
          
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
              disabled={isProcessing || syncConfigMutation.isPending || updateStatusMutation.isPending}
              className="min-w-[120px]"
            >
              {isProcessing || syncConfigMutation.isPending || updateStatusMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Launching...
                </>
              ) : (
                <>
                  <Play className="mr-2 h-4 w-4" />
                  Launch Campaign
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
} 