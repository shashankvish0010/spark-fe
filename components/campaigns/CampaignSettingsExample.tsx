"use client"

import React, { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Save, Loader2, Calendar, Clock, Globe, Mail, MessageSquare, Linkedin } from "lucide-react"
import {
  useUpdateCampaignGeneral,
  useUpdateCampaignChannels,
  useUpdateCampaignTiming,
  useUpdateCampaignAdvanced,
  useBatchUpdateCampaignSettings,
  type CampaignGeneralSettings,
  type CampaignChannelsSettings,
  type CampaignTimingSettings,
  type CampaignAdvancedSettings,
} from "@/src/features/campaign-settings"

interface CampaignSettingsExampleProps {
  campaign: any
}

export function CampaignSettingsExample({ campaign }: CampaignSettingsExampleProps) {
  // Form states
  const [generalSettings, setGeneralSettings] = useState<CampaignGeneralSettings>({
    name: '',
    description: '',
    startDate: '',
  })

  const [channelSettings, setChannelSettings] = useState<CampaignChannelsSettings>({
    email: [],
    sms: [],
    linkedin: [],
  })

  const [timingSettings, setTimingSettings] = useState<CampaignTimingSettings>({
    timeZone: 'UTC',
    sendingWindow: 'business-hours',
    timing: {
      startTime: '09:00',
      endTime: '17:00',
      activeDays: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
      isActive: true,
    },
    isActive: true,
  })

  const [advancedSettings, setAdvancedSettings] = useState<CampaignAdvancedSettings>({
    aiResponses: true,
    trackEngagement: true,
  })

  // Hooks
  const updateGeneral = useUpdateCampaignGeneral(campaign?.id || '')
  const updateChannels = useUpdateCampaignChannels(campaign?.id || '')
  const updateTiming = useUpdateCampaignTiming(campaign?.id || '')
  const updateAdvanced = useUpdateCampaignAdvanced(campaign?.id || '')
  const batchUpdate = useBatchUpdateCampaignSettings(campaign?.id || '')

  // Populate forms when campaign data loads
  useEffect(() => {
    if (campaign) {
      setGeneralSettings({
        name: campaign.name || '',
        description: campaign.description || '',
        startDate: campaign.config?.startDate || '',
      })

      setChannelSettings({
        email: campaign.config?.channels?.email || [],
        sms: campaign.config?.channels?.sms || [],
        linkedin: campaign.config?.channels?.linkedin || [],
      })

      setTimingSettings({
        timeZone: campaign.config?.timeZone || 'UTC',
        sendingWindow: campaign.config?.sendingWindow || 'business-hours',
        timing: {
          startTime: campaign.config?.timing?.startTime || '09:00',
          endTime: campaign.config?.timing?.endTime || '17:00',
          activeDays: campaign.config?.timing?.activeDays || ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
          isActive: campaign.config?.timing?.isActive ?? true,
        },
        isActive: campaign.config?.isActive ?? true,
      })

      setAdvancedSettings({
        aiResponses: campaign.config?.aiResponses ?? true,
        trackEngagement: campaign.config?.trackEngagement ?? true,
      })
    }
  }, [campaign])

  // Handle individual saves
  const handleSaveGeneral = async () => {
    if (!campaign?.id) return
    try {
      await updateGeneral.mutateAsync(generalSettings)
    } catch (error) {
      console.error('Failed to update general settings:', error)
    }
  }

  const handleSaveChannels = async () => {
    if (!campaign?.id) return
    try {
      await updateChannels.mutateAsync(channelSettings)
    } catch (error) {
      console.error('Failed to update channel settings:', error)
    }
  }

  const handleSaveTiming = async () => {
    if (!campaign?.id) return
    try {
      await updateTiming.mutateAsync(timingSettings)
    } catch (error) {
      console.error('Failed to update timing settings:', error)
    }
  }

  const handleSaveAdvanced = async () => {
    if (!campaign?.id) return
    try {
      await updateAdvanced.mutateAsync(advancedSettings)
    } catch (error) {
      console.error('Failed to update advanced settings:', error)
    }
  }

  // Handle batch save
  const handleBatchSave = async () => {
    if (!campaign?.id) return
    try {
      await batchUpdate.batchUpdate({
        general: generalSettings,
        channels: channelSettings,
        timing: timingSettings,
        advanced: advancedSettings,
      })
    } catch (error) {
      console.error('Failed to batch update settings:', error)
    }
  }

  // Helper functions
  const handleChannelChange = (channelType: keyof CampaignChannelsSettings, value: string[]) => {
    setChannelSettings(prev => ({
      ...prev,
      [channelType]: value
    }))
  }

  const handleActiveDayToggle = (day: string) => {
    setTimingSettings(prev => ({
      ...prev,
      timing: {
        ...prev.timing!,
        activeDays: prev.timing!.activeDays!.includes(day)
          ? prev.timing!.activeDays!.filter(d => d !== day)
          : [...prev.timing!.activeDays!, day]
      }
    }))
  }

  if (!campaign?.id) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-gray-500">Campaign ID is required to load settings.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* General Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            General Settings
          </CardTitle>
          <CardDescription>Basic campaign information and configuration</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="campaign-name">Campaign Name</Label>
              <Input
                id="campaign-name"
                value={generalSettings.name}
                onChange={(e) => setGeneralSettings(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Enter campaign name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="start-date">Start Date</Label>
              <Input
                id="start-date"
                type="date"
                value={generalSettings.startDate}
                onChange={(e) => setGeneralSettings(prev => ({ ...prev, startDate: e.target.value }))}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={generalSettings.description}
              onChange={(e) => setGeneralSettings(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Enter campaign description"
              rows={3}
            />
          </div>
        </CardContent>
        <CardFooter>
          <Button 
            onClick={handleSaveGeneral} 
            disabled={updateGeneral.isPending}
            className="w-full md:w-auto"
          >
            {updateGeneral.isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Save General Settings
              </>
            )}
          </Button>
        </CardFooter>
      </Card>

      {/* Channel Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            Communication Channels
          </CardTitle>
          <CardDescription>Configure which channels to use for this campaign</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="email-enabled"
                checked={channelSettings.email && channelSettings.email.length > 0}
                onCheckedChange={(checked) => handleChannelChange('email', checked ? ['primary'] : [])}
              />
              <Label htmlFor="email-enabled">Enable Email</Label>
            </div>
            
            <div className="flex items-center space-x-2">
              <Checkbox
                id="sms-enabled"
                checked={channelSettings.sms && channelSettings.sms.length > 0}
                onCheckedChange={(checked) => handleChannelChange('sms', checked ? ['primary'] : [])}
              />
              <Label htmlFor="sms-enabled">Enable SMS</Label>
            </div>
            
            <div className="flex items-center space-x-2">
              <Checkbox
                id="linkedin-enabled"
                checked={channelSettings.linkedin && channelSettings.linkedin.length > 0}
                onCheckedChange={(checked) => handleChannelChange('linkedin', checked ? ['primary'] : [])}
              />
              <Label htmlFor="linkedin-enabled">Enable LinkedIn</Label>
            </div>
          </div>
        </CardContent>
        <CardFooter>
          <Button 
            onClick={handleSaveChannels} 
            disabled={updateChannels.isPending}
            className="w-full md:w-auto"
          >
            {updateChannels.isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Save Channel Settings
              </>
            )}
          </Button>
        </CardFooter>
      </Card>

      {/* Timing Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Timing & Scheduling
          </CardTitle>
          <CardDescription>Configure when and how often to send messages</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="timezone">Time Zone</Label>
              <Select
                value={timingSettings.timeZone}
                onValueChange={(value) => setTimingSettings(prev => ({ ...prev, timeZone: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select timezone" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="UTC">UTC</SelectItem>
                  <SelectItem value="EST">Eastern Time</SelectItem>
                  <SelectItem value="PST">Pacific Time</SelectItem>
                  <SelectItem value="GMT">GMT</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="sending-window">Sending Window</Label>
              <Select
                value={timingSettings.sendingWindow}
                onValueChange={(value) => setTimingSettings(prev => ({ ...prev, sendingWindow: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select window" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="business-hours">Business Hours</SelectItem>
                  <SelectItem value="all-day">All Day</SelectItem>
                  <SelectItem value="custom">Custom</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="start-time">Start Time</Label>
              <Input
                id="start-time"
                type="time"
                value={timingSettings.timing?.startTime}
                onChange={(e) => setTimingSettings(prev => ({
                  ...prev,
                  timing: { ...prev.timing!, startTime: e.target.value }
                }))}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="end-time">End Time</Label>
              <Input
                id="end-time"
                type="time"
                value={timingSettings.timing?.endTime}
                onChange={(e) => setTimingSettings(prev => ({
                  ...prev,
                  timing: { ...prev.timing!, endTime: e.target.value }
                }))}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Active Days</Label>
            <div className="flex flex-wrap gap-2">
              {['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map((day) => (
                <Button
                  key={day}
                  variant={timingSettings.timing?.activeDays?.includes(day) ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleActiveDayToggle(day)}
                  className="capitalize"
                >
                  {day.slice(0, 3)}
                </Button>
              ))}
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="campaign-active"
              checked={timingSettings.isActive}
              onCheckedChange={(checked) => setTimingSettings(prev => ({ ...prev, isActive: Boolean(checked) }))}
            />
            <Label htmlFor="campaign-active">Campaign is active</Label>
          </div>
        </CardContent>
        <CardFooter>
          <Button 
            onClick={handleSaveTiming} 
            disabled={updateTiming.isPending}
            className="w-full md:w-auto"
          >
            {updateTiming.isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Save Timing Settings
              </>
            )}
          </Button>
        </CardFooter>
      </Card>

      {/* Advanced Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            Advanced Settings
          </CardTitle>
          <CardDescription>Advanced campaign configuration options</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Mail className="h-5 w-5 text-purple-600" />
                </div>
                <div className="space-y-0.5">
                  <div className="text-sm font-medium text-gray-900">AI Responses (Coming Soon)</div>
                  <p className="text-sm text-gray-500">
                    Enable AI-powered response generation
                  </p>
                </div>
              </div>
              <Checkbox
                checked={Boolean(advancedSettings.aiResponses)}
                onCheckedChange={(checked) => setAdvancedSettings(prev => ({ ...prev, aiResponses: Boolean(checked) }))}
                disabled
              />
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <MessageSquare className="h-5 w-5 text-orange-600" />
                </div>
                <div className="space-y-0.5">
                  <div className="text-sm font-medium text-gray-900">Track Engagement</div>
                  <p className="text-sm text-gray-500">
                    Monitor opens, clicks, and other engagement metrics
                  </p>
                </div>
              </div>
              <Checkbox
                checked={Boolean(advancedSettings.trackEngagement)}
                onCheckedChange={(checked) => setAdvancedSettings(prev => ({ ...prev, trackEngagement: Boolean(checked) }))}
              />
            </div>
          </div>
        </CardContent>
        <CardFooter>
          <Button 
            onClick={handleSaveAdvanced} 
            disabled={updateAdvanced.isPending}
            className="w-full md:w-auto"
          >
            {updateAdvanced.isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Save Advanced Settings
              </>
            )}
          </Button>
        </CardFooter>
      </Card>

      {/* Batch Save Button */}
      <Card>
        <CardContent className="p-6">
          <div className="text-center">
            <p className="text-sm text-gray-600 mb-4">
              Save all settings at once for better performance
            </p>
            <Button 
              onClick={handleBatchSave} 
              disabled={batchUpdate.isLoading}
              size="lg"
              className="w-full md:w-auto"
            >
              {batchUpdate.isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving All Settings...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Save All Settings
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
