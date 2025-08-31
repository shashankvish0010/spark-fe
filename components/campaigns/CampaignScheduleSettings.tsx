"use client"

import React, { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Save, Loader2 } from "lucide-react"
import { useUpdateCampaignTiming } from "@/src/features/campaign-settings"

interface CampaignScheduleSettingsProps {
  campaign: any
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

export function CampaignScheduleSettings({ campaign }: CampaignScheduleSettingsProps) {
  const [formData, setFormData] = useState({
    timeZone: "est",
    sendingWindow: "business-hours" as keyof typeof SENDING_WINDOWS,
    timing: {
      startTime: "09:00",
      endTime: "17:00",
      activeDays: ["monday", "tuesday", "wednesday", "thursday", "friday"],
      isActive: true
    },
  })

  // Use the new hook
  const updateTiming = useUpdateCampaignTiming(campaign?.id || '')

  // Populate form when campaign data loads
  useEffect(() => {
    if (campaign) {
      setFormData({
        timeZone: campaign.config?.timeZone || "est",
        sendingWindow: (campaign.config?.sendingWindow as keyof typeof SENDING_WINDOWS) || "business-hours",
        timing: campaign.config?.timing || {
          startTime: "09:00",
          endTime: "17:00",
          activeDays: ["monday", "tuesday", "wednesday", "thursday", "friday"],
          isActive: true
        },
      })
    }
  }, [campaign])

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

  const handleSave = async () => {
    if (!campaign?.id) {
      console.error('Campaign ID is required')
      return
    }

    try {
      await updateTiming.mutateAsync({
        timeZone: formData.timeZone,
        sendingWindow: formData.sendingWindow,
        timing: formData.timing,
      })
    } catch (error) {
      // Error handling is done in the hook
      console.error('Failed to update timing settings:', error)
    }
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

        {/* Current Schedule Summary */}
        <div className="p-4 bg-blue-50 rounded-xl">
          <h4 className="font-medium text-blue-900 mb-2">Current Schedule</h4>
          <div className="space-y-2 text-sm text-blue-800">
            <div>Time Zone: <span className="font-medium capitalize">{formData.timeZone}</span></div>
            <div>Window: <span className="font-medium">{SENDING_WINDOWS[formData.sendingWindow].label}</span></div>
            {formData.sendingWindow === "custom-hours" && (
              <>
                <div>Time: <span className="font-medium">{formData.timing.startTime} - {formData.timing.endTime}</span></div>
                <div>Days: <span className="font-medium">{formData.timing.activeDays.map(day => day.charAt(0).toUpperCase() + day.slice(1)).join(', ')}</span></div>
              </>
            )}
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex justify-end">
        <Button 
          onClick={handleSave} 
          disabled={updateTiming.isPending} 
          className="rounded-xl bg-yellow-500 hover:bg-yellow-600"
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
