"use client"

import React, { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Save, Loader2 } from "lucide-react"
import { useUpdateCampaignGeneral } from "@/src/features/campaign-settings"

interface CampaignGeneralSettingsProps {
  campaign: any
}

export function CampaignGeneralSettings({ campaign }: CampaignGeneralSettingsProps) {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    startDate: "",
  })

  // Track original values to detect changes
  const [originalData, setOriginalData] = useState({
    name: "",
    description: "",
    startDate: "",
  })

  // Track if any changes have been made
  const [hasChanges, setHasChanges] = useState(false)

  // Use the new hook
  const updateGeneral = useUpdateCampaignGeneral(campaign?.id || '')

  // Populate form when campaign data loads
  useEffect(() => {
    if (campaign) {
      const initialData = {
        name: campaign.name || "",
        description: campaign.description || "",
        startDate: campaign.config?.startDate ? new Date(campaign.config.startDate).toISOString().split('T')[0] : "",
      }
      setFormData(initialData)
      setOriginalData(initialData)
      setHasChanges(false)
    }
  }, [campaign])

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  // Check for changes whenever formData changes
  useEffect(() => {
    const hasFormChanges = Object.keys(formData).some(key => 
      formData[key as keyof typeof formData] !== originalData[key as keyof typeof originalData]
    )
    setHasChanges(hasFormChanges)
  }, [formData, originalData])

  const handleSave = async () => {
    if (!campaign?.id) {
      console.error('Campaign ID is required')
      return
    }

    try {
      await updateGeneral.mutateAsync({
        name: formData.name,
        description: formData.description,
        startDate: formData.startDate,
      })
      
      // Update original data after successful save
      setOriginalData(formData)
      setHasChanges(false)
    } catch (error) {
      // Error handling is done in the hook
      console.error('Failed to update general settings:', error)
    }
  }

  // Check if start date is editable (not past or current date)
  const isStartDateEditable = () => {
    if (!campaign?.createdAt) return true
    
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const createdAt = new Date(campaign.createdAt)
    createdAt.setHours(0, 0, 0, 0)
    
    return createdAt >= today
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

  return (
    <Card>
      <CardHeader>
        <CardTitle>Campaign Information</CardTitle>
        <CardDescription>Basic details about your campaign</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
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
          <div className="p-4 bg-amber-50 rounded-xl">
              <div className="text-sm text-amber-800">
                <p>Note: Start date cannot be changed as the campaign was created in the past</p>
              </div>
            </div>
          {/* {formData.startDate && (
            <p className="text-xs text-gray-600">
              Current start date: {formatStartDate(formData.startDate)}
            </p>
          )}
          {campaign?.createdAt && (
            <p className="text-xs text-gray-500">
              Created: {formatDateTime(campaign.createdAt)}
            </p>
          )}
          {!isStartDateEditable() && (
            <p className="text-xs text-amber-600">
              Start date cannot be changed as the campaign was created in the past
            </p>
          )} */}
        </div>
      </CardContent>
      <CardFooter className="flex justify-end">
        <Button 
          onClick={handleSave} 
          disabled={updateGeneral.isPending || !hasChanges} 
          className="rounded-xl bg-yellow-500 hover:bg-yellow-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
        >
          {updateGeneral.isPending ? (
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
