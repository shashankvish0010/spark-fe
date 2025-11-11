"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { ArrowRight, Loader2, Plus, Target, Users, Upload, Settings, RefreshCw } from "lucide-react"
import { useCreateCampaign, CreateCampaignRequest } from "@/features/campaigns"
import { toast } from "sonner"
import Link from "next/link"
import { useCampaignCreationStore } from "@/stores/campaign-creation-store"
import { useCampaignNavigation } from "@/hooks/use-campaign-navigation"

export default function CreateCampaignPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const createCampaignMutation = useCreateCampaign()
  
  // Campaign creation store and navigation
  const {
    campaignId,
    campaignName,
    campaignDescription,
    setCampaignDetails,
    setCampaignId,
    markStepCompleted,
    setCurrentStep,
    isStepCompleted,
    getStepStatus,
    startNewCampaign,
  } = useCampaignCreationStore()
  
  const { getProgressPercentage } = useCampaignNavigation()

  // Initialize step in store
  useEffect(() => {
    setCurrentStep('create')
  }, [setCurrentStep])

  // Check if step is already completed and load data
  useEffect(() => {
    if (isStepCompleted('create') && campaignName && campaignDescription) {
      setFormData({
        name: campaignName,
        description: campaignDescription,
      })
    }
  }, [isStepCompleted, campaignName, campaignDescription])

  // Track form changes
  const handleFormChange = (field: 'name' | 'description', value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    
    // Mark step as changed if values differ from stored values
    if (field === 'name' && value !== campaignName) {
      // Don't mark as changed if it's the initial load
      if (campaignName !== '') {
        // This will be handled by the store when we implement change tracking
      }
    }
  }

  const [formData, setFormData] = useState({
    name: campaignName || "",
    description: campaignDescription || "",
  })

  // Get sequenceId from URL if present
  const sequenceId = searchParams.get('sequenceId')

  const handleStartCampaign = async () => {
    // If step is already completed and no changes, just navigate
    if (isStepCompleted('create') && !hasFormChanges()) {
      console.log('✅ Step completed, navigating to channels')
      router.push(`/campaigns/create/channels/${campaignId}`)
      return
    }

    if (!formData.name.trim()) {
      toast.error('Please enter a campaign name')
      return
    }

    try {
      const campaignData: CreateCampaignRequest = {
        name: formData.name,
        description: formData.description,
        ...(sequenceId && { sequenceId }) // Include sequenceId if present
      }

      console.log('📤 Creating initial campaign...')
      const response = await createCampaignMutation.mutateAsync(campaignData)
      
      const responseData = response?.data as any
      const newCampaignId = responseData?.campaignId || responseData?.id
      
      if (!newCampaignId) {
        throw new Error('Campaign ID not received from server')
      }

      console.log('✅ Campaign created, saving to store and redirecting to channels step')
      
      // Save campaign details to store
      setCampaignDetails(formData.name, formData.description)
      setCampaignId(newCampaignId)
      markStepCompleted('create', responseData)
      
      // Remove sequenceId from URL and redirect to next step
      const url = new URL(window.location.href)
      url.searchParams.delete('sequenceId')
      window.history.replaceState({}, '', url.toString())
      
      router.push(`/campaigns/create/channels/${newCampaignId}`)
    } catch (error) {
      console.error('❌ Error creating campaign:', error)
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
      toast.error(`Failed to create campaign: ${errorMessage}`)
    }
  }

  // Check if form has changes compared to stored values
  const hasFormChanges = () => {
    return formData.name !== campaignName || formData.description !== campaignDescription
  }

  return (
    <div className="w-full max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="mb-6">
        <Link href="/campaigns" className="flex items-center text-sm text-gray-600 hover:text-gray-900 mb-3">
          ← Back to Campaigns
        </Link>
        <p className="text-gray-600 text-base mt-2">Set up your multi-channel outreach campaign in 4 simple steps</p>
      </div>

      {/* Progress Overview */}
      <div className="mb-6">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span className="font-medium">Campaign Setup</span>
          <span className="font-medium">{Math.round(getProgressPercentage())}%</span>
        </div>
        <Progress value={getProgressPercentage()} className="h-2" />
        <div className="flex justify-between mt-3 text-xs text-gray-500">
          <span>Create</span>
          <span>Channels</span>
          <span>Upload</span>
          <span>Config</span>
        </div>
      </div>

      {/* Campaign Creation Card */}
      <Card className="mb-6 border shadow-sm">
        <CardHeader className="p-5">
          <CardTitle className="flex items-center gap-2 text-lg">
            <div className="p-2 rounded-lg bg-primary/10">
              <Plus className="h-4 w-4 text-primary" />
            </div>
            Campaign Details
          </CardTitle>
          <CardDescription className="text-sm">
            {sequenceId 
              ? "A sequence has been pre-selected for this campaign. Start by giving your campaign a name and description."
              : "Start by giving your campaign a name and description, then we'll guide you through the setup process."
            }
          </CardDescription>
        </CardHeader>
        <CardContent className="p-5 pt-0 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="campaign-name" className="text-sm font-medium">Campaign Name *</Label>
            <Input
              id="campaign-name"
              placeholder="Enter campaign name"
              value={formData.name}
              onChange={(e) => handleFormChange('name', e.target.value)}
              className="h-10"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="campaign-description" className="text-sm font-medium">Description</Label>
            <Textarea
              id="campaign-description"
              placeholder="Describe your campaign goals and target audience"
              value={formData.description}
              onChange={(e) => handleFormChange('description', e.target.value)}
              rows={3}
              className="resize-none"
            />
          </div>
          
          {sequenceId && (
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center gap-2 text-blue-700">
                <Settings className="h-4 w-4" />
                <span className="text-sm font-medium">Sequence pre-selected</span>
              </div>
              <p className="text-xs text-blue-600 mt-1">
                A sequence will be automatically associated with this campaign
              </p>
            </div>
          )}
          
          <Button 
            onClick={handleStartCampaign}
            disabled={createCampaignMutation.isPending || !formData.name.trim()}
            className="w-full h-11 font-medium shadow-sm"
          >
            {createCampaignMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating Campaign...
              </>
            ) : isStepCompleted('create') ? (
              <>
                Continue to Channels
                <ArrowRight className="ml-2 h-4 w-4" />
              </>
            ) : (
              <>
                Start Campaign Setup
                <ArrowRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
          
          {/* Start New Campaign Button */}
          {(campaignId || campaignName || campaignDescription) && (
            <Button 
              onClick={() => {
                startNewCampaign();
                
                // Clear URL parameters
                const url = new URL(window.location.href);
                url.searchParams.delete("sequenceId");
                window.history.replaceState({}, "", url.toString());
                
                toast.info("Campaign data cleared. Start fresh.");
              }}
              variant="outline"
              className="w-full h-9 font-medium"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Start New Campaign
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Steps Overview */}
      <div className="grid gap-4 grid-cols-1 md:grid-cols-3">
        <Card className="border shadow-sm">
          <CardHeader className="p-4">
            <CardTitle className="flex text-base items-center gap-2 font-semibold">
              <div className="p-1.5 rounded-lg bg-blue-50">
                <Users className="h-4 w-4 text-blue-600" />
              </div>
              1. Connect Channels
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <p className="text-sm text-gray-600">
              Connect your email, LinkedIn, and SMS accounts to enable multi-channel outreach.
            </p>
          </CardContent>
        </Card>

        <Card className="border shadow-sm">
          <CardHeader className="p-4">
            <CardTitle className="flex text-base items-center gap-2 font-semibold">
              <div className="p-1.5 rounded-lg bg-purple-50">
                <Upload className="h-4 w-4 text-purple-600" />
              </div>
              2. Upload Leads
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <p className="text-sm text-gray-600">
              Upload your lead list or create a custom sequencer for your outreach sequence.
            </p>
          </CardContent>
        </Card>

        <Card className="border shadow-sm">
          <CardHeader className="p-4">
            <CardTitle className="flex text-base items-center gap-2 font-semibold">
              <div className="p-1.5 rounded-lg bg-orange-50">
                <Settings className="h-4 w-4 text-orange-600" />
              </div>
              3. Configure Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <p className="text-sm text-gray-600">
              Set up campaign parameters, timing, and advanced settings for optimal performance.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
} 