"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { ArrowRight, Loader2, Plus, Target, Users, Upload, Settings } from "lucide-react"
import { useCreateCampaign, CreateCampaignRequest } from "@/features/campaigns"
import { toast } from "sonner"
import Link from "next/link"

export default function CreateCampaignPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const createCampaignMutation = useCreateCampaign()

  const [formData, setFormData] = useState({
    name: "",
    description: "",
  })

  // Get sequenceId from URL if present
  const sequenceId = searchParams.get('sequenceId')

  const handleStartCampaign = async () => {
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
      const campaignId = responseData?.campaignId || responseData?.id
      
      if (!campaignId) {
        throw new Error('Campaign ID not received from server')
      }

      console.log('✅ Campaign created, redirecting to channels step')
      
      // Remove sequenceId from URL and redirect to next step
      const url = new URL(window.location.href)
      url.searchParams.delete('sequenceId')
      window.history.replaceState({}, '', url.toString())
      
      router.push(`/campaigns/create/channels/${campaignId}`)
    } catch (error) {
      console.error('❌ Error creating campaign:', error)
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
      toast.error(`Failed to create campaign: ${errorMessage}`)
    }
  }

  return (
    <div className="w-full max-w-7xl mx-auto p-6 ">
      {/* Header */}
      <div className="mb-8">
        <Link href="/campaigns" className="flex items-center text-sm text-gray-600 hover:text-gray-900 mb-4">
          ← Back to Campaigns
        </Link>
        <p className="text-gray-600 text-xl mt-2">Set up your multi-channel outreach campaign in 5 simple steps</p>
      </div>

      {/* Progress Overview */}
      <div className="mb-8">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>Campaign Setup</span>
          <span>0%</span>
        </div>
        <Progress value={0} className="h-2" />
        <div className="flex justify-between mt-4 text-xs text-gray-500">
          <span>Create</span>
          <span>Channels</span>
          <span>ICP</span>
          <span>Upload</span>
          <span>Config</span>
        </div>
      </div>

      {/* Campaign Creation Card */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5 text-blue-600" />
            Campaign Details
          </CardTitle>
          <CardDescription>
            {sequenceId 
              ? "A sequence has been pre-selected for this campaign. Start by giving your campaign a name and description."
              : "Start by giving your campaign a name and description, then we'll guide you through the setup process."
            }
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="campaign-name">Campaign Name *</Label>
            <Input
              id="campaign-name"
              placeholder="Enter campaign name"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="campaign-description">Description</Label>
            <Textarea
              id="campaign-description"
              placeholder="Describe your campaign goals and target audience"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              rows={3}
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
            className="w-full"
            size="lg"
          >
            {createCampaignMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating Campaign...
              </>
            ) : (
              <>
                Start Campaign Setup
                <ArrowRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Steps Overview */}
      <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex text-xl items-center gap-2">
              <Users className="h-5 w-5 text-blue-600" />
              1. Connect Channels
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600">
              Connect your email, LinkedIn, and SMS accounts to enable multi-channel outreach.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex text-xl items-center gap-2">
              <Target className="h-5 w-5 text-green-600" />
              2. Define ICP
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600">
              Tell us about your ideal customer profile to optimize your campaign targeting.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex text-xl items-center gap-2">
              <Upload className="h-5 w-5 text-purple-600" />
              3. Upload Leads
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600">
              Upload your lead list or create a custom sequencer for your outreach sequence.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex text-xl items-center gap-2">
              <Settings className="h-5 w-5 text-orange-600" />
              4. Configure Settings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600">
              Set up campaign parameters, timing, and advanced settings for optimal performance.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
} 