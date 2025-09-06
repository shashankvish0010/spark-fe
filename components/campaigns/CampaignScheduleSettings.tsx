"use client"

import React, { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Switch } from "@/components/ui/switch"
import { Save, Loader2 } from "lucide-react"
import { useUpdateCampaignTiming } from "@/src/features/campaign-settings"
import { useCampaign } from "@/src/features/campaigns"

interface CampaignScheduleSettingsProps {
  campaignId: string
}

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

export function CampaignScheduleSettings({ campaignId }: CampaignScheduleSettingsProps) {
  // Fetch campaign data using the hook
  const { data: campaign, isLoading: isCampaignLoading, error: campaignError } = useCampaign(campaignId)
  
  // Convert time format from HH:mm:ss to HH:mm for time inputs
  const formatTimeForInput = (time: string) => {
    if (!time) return "09:00"
    return time.substring(0, 5) // Takes only HH:mm part
  }

  // Directly assign values from campaign data with optional chaining
  const formData = {
    timeZone: campaign?.config?.timeZone || "America/New_York",
    sendingWindow: (campaign?.config?.sendingWindow as keyof typeof SENDING_WINDOWS) || "custom-hours",
    timing: campaign?.config?.timing ? {
      startTime: formatTimeForInput(campaign.config.timing.startTime),
      endTime: formatTimeForInput(campaign.config.timing.endTime),
      activeDays: campaign.config.timing.activeDays || ["monday", "tuesday", "wednesday", "thursday", "friday"],
      isActive: campaign.config.timing.isActive !== undefined ? campaign.config.timing.isActive : true
    } : {
      startTime: "09:00",
      endTime: "17:00",
      activeDays: ["monday", "tuesday", "wednesday", "thursday", "friday"],
      isActive: true
    },
  }

  // Local state for form changes
  const [localFormData, setLocalFormData] = useState(formData)
  const [hasChanges, setHasChanges] = useState(false)
  
  // Use the timing update hook
  const updateTiming = useUpdateCampaignTiming(campaignId)

  // Update local form data when campaign data changes
  useEffect(() => {
    setLocalFormData(formData)
    setHasChanges(false)
  }, [campaign])

  // Update timing when sending window changes
  const handleSendingWindowChange = (newSendingWindow: keyof typeof SENDING_WINDOWS) => {
    const windowConfig = SENDING_WINDOWS[newSendingWindow]
    if (windowConfig && newSendingWindow !== "custom-hours") {
      setLocalFormData(prev => ({
        ...prev,
        sendingWindow: newSendingWindow,
        timing: {
          startTime: windowConfig.startTime,
          endTime: windowConfig.endTime,
          activeDays: windowConfig.activeDays,
          isActive: true
        }
      }))
    } else {
      setLocalFormData(prev => ({
        ...prev,
        sendingWindow: newSendingWindow
      }))
    }
  }

  // Check for changes whenever localFormData changes
  useEffect(() => {
    const hasFormChanges = 
      localFormData.timeZone !== formData.timeZone ||
      localFormData.sendingWindow !== formData.sendingWindow ||
      localFormData.timing.startTime !== formData.timing.startTime ||
      localFormData.timing.endTime !== formData.timing.endTime ||
      localFormData.timing.isActive !== formData.timing.isActive ||
      JSON.stringify(localFormData.timing.activeDays.sort()) !== JSON.stringify(formData.timing.activeDays.sort())
    
    setHasChanges(hasFormChanges)
  }, [localFormData, formData])

  const handleInputChange = (field: string, value: any) => {
    setLocalFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleDayToggle = (day: string) => {
    setLocalFormData(prev => ({
      ...prev,
      timing: {
        ...prev.timing,
        activeDays: prev.timing.activeDays.includes(day)
          ? prev.timing.activeDays.filter(d => d !== day)
          : [...prev.timing.activeDays, day]
      }
    }))
  }

  const handleSave = async () => {
    if (!campaignId) {
      console.error('Campaign ID is required')
      return
    }

    try {
      await updateTiming.mutateAsync({
        timeZone: localFormData.timeZone,
        sendingWindow: localFormData.sendingWindow,
        timing: localFormData.timing,
      })
      
      // Update local form data to match saved data
      setLocalFormData(formData)
      setHasChanges(false)
    } catch (error) {
      // Error handling is done in the hook
      console.error('Failed to update timing settings:', error)
    }
  }

  // Show loading state while campaign data is being fetched
  if (isCampaignLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Timing & Schedule</CardTitle>
          <CardDescription>Configure when and how your campaign runs</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin mr-2" />
            <span>Loading campaign data...</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  // Show error state if campaign data failed to load
  if (campaignError) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Timing & Schedule</CardTitle>
          <CardDescription>Configure when and how your campaign runs</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-center py-8 text-red-600">
            <span>Failed to load campaign data. Please try again.</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Timing & Schedule</CardTitle>
        <CardDescription>Configure when and how your campaign runs</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="timeZone" className="text-sm font-medium text-gray-700">Time Zone</Label>
            <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
              <span className="text-gray-600 capitalize">{localFormData.timeZone}</span>
            </div>
            <p className="text-xs text-gray-500">Time zone cannot be changed after campaign creation</p>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="sendingWindow" className="text-sm font-medium text-gray-700">Sending Window</Label>
            <Select
              value={localFormData.sendingWindow}
              onValueChange={(value) => handleSendingWindowChange(value as keyof typeof SENDING_WINDOWS)}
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

        {localFormData.sendingWindow === "custom-hours" && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">Start Time</Label>
                <Input
                  type="time"
                  value={localFormData.timing.startTime}
                  onChange={(e) => setLocalFormData(prev => ({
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
                  value={localFormData.timing.endTime}
                  onChange={(e) => setLocalFormData(prev => ({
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
                      checked={localFormData.timing.activeDays.includes(day.value)}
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

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <Label className="text-sm font-medium text-gray-700">Enable Scheduling</Label>
                <p className="text-xs text-gray-500">Turn on/off campaign scheduling</p>
              </div>
              <Switch
                checked={localFormData.timing.isActive}
                onCheckedChange={(checked) => setLocalFormData(prev => ({
                  ...prev,
                  timing: { ...prev.timing, isActive: checked }
                }))}
              />
            </div>
          </div>
        )}

        {/* Campaign Status & Details */}
        <div className="p-4 bg-gray-50 rounded-xl">
          <h4 className="font-medium text-gray-900 mb-3">Campaign Status</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Status:</span>
                <span className={`font-medium px-2 py-1 rounded-full text-xs ${
                  campaign?.status === 'running' 
                    ? 'bg-green-100 text-green-800' 
                    : campaign?.status === 'paused'
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  {campaign?.status ? campaign.status.charAt(0).toUpperCase() + campaign.status.slice(1) : 'Unknown'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Daily Limit:</span>
                <span className="font-medium">{campaign?.config?.dailyLimit || 'Not set'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Start Date:</span>
                <span className="font-medium">
                  {campaign?.config?.startDate 
                    ? new Date(campaign.config.startDate).toLocaleDateString()
                    : 'Not set'
                  }
                </span>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Next Execution:</span>
                <span className="font-medium text-xs">
                  {campaign?.nextExecutionTime 
                    ? new Date(campaign.nextExecutionTime).toLocaleString()
                    : 'Not scheduled'
                  }
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Last Execution:</span>
                <span className="font-medium text-xs">
                  {campaign?.lastExecutionTime 
                    ? new Date(campaign.lastExecutionTime).toLocaleString()
                    : 'Never'
                  }
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Language:</span>
                <span className="font-medium">{(campaign?.config as any)?.language || 'English'}</span>
              </div>
            </div>
          </div>
        </div>


        {/* Current Schedule Summary */}
        <div className="p-4 bg-blue-50 rounded-xl">
          <h4 className="font-medium text-blue-900 mb-2">Current Schedule</h4>
          <div className="space-y-2 text-sm text-blue-800">
            <div>Time Zone: <span className="font-medium">{localFormData.timeZone || 'Not set'}</span></div>
            <div>Window: <span className="font-medium">{SENDING_WINDOWS[localFormData.sendingWindow]?.label || 'Not set'}</span></div>
            {localFormData.sendingWindow === "custom-hours" && (
              <>
                <div>Time: <span className="font-medium">{localFormData.timing.startTime} - {localFormData.timing.endTime}</span></div>
                <div>Days: <span className="font-medium">{localFormData.timing.activeDays.length > 0 ? localFormData.timing.activeDays.map(day => day.charAt(0).toUpperCase() + day.slice(1)).join(', ') : 'No days selected'}</span></div>
              </>
            )}
            <div>Active: <span className={`font-medium ${localFormData.timing.isActive ? 'text-green-600' : 'text-red-600'}`}>
              {localFormData.timing.isActive ? 'Yes' : 'No'}
            </span></div>
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex justify-end">
        <Button 
          onClick={handleSave} 
          disabled={updateTiming.isPending || !hasChanges} 
          className="rounded-xl bg-yellow-500 hover:bg-yellow-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
        >
          {updateTiming.isPending ? (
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
      </CardFooter>
    </Card>
  )
}
