"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Loader2, AlertCircle } from "lucide-react"
import Link from "next/link"
import { useCampaign, useDeleteCampaign } from "@/src/features/campaigns"
import { toast } from "sonner"
import { CampaignGeneralSettings } from "@/components/campaigns/CampaignGeneralSettings"
import { CampaignChannelsSettings } from "@/components/campaigns/CampaignChannelsSettings"
import { CampaignScheduleSettings } from "@/components/campaigns/CampaignScheduleSettings"
import { CampaignAdvancedSettings } from "@/components/campaigns/CampaignAdvancedSettings"
import { DeleteCampaignDialog } from "@/components/campaigns/DeleteCampaignDialog"

export default function EditCampaignPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const resolvedParams = React.use(params)
  const { data: campaignResponse, isLoading, error } = useCampaign(resolvedParams.id)
  const deleteCampaignMutation = useDeleteCampaign()

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [activeTab, setActiveTab] = useState("general")

  const campaign = campaignResponse

  const navigationTabs = [
    { value: "general", label: "General" },
    { value: "channels", label: "Channels" },
    { value: "schedule", label: "Schedule" },
    { value: "advanced", label: "Advanced" }
  ]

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

  // Render the appropriate section based on active tab
  const renderActiveSection = () => {
    if (!campaign) return null

    switch (activeTab) {
      case "general":
        return <CampaignGeneralSettings campaign={campaign} />
      case "channels":
        return <CampaignChannelsSettings campaign={campaign} />
      case "schedule":
        return <CampaignScheduleSettings campaignId={campaign.id} />
      case "advanced":
        return <CampaignAdvancedSettings campaign={campaign} />
      default:
        return <CampaignGeneralSettings campaign={campaign} />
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
    <div className="w-full mx-auto space-y-4">
      <div>
      <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          {navigationTabs.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      </div>

      {/* Content Section */}
      <div className="min-h-[600px]">
        {renderActiveSection()}
      </div>

      {/* Delete Confirmation Dialog */}
      <DeleteCampaignDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleDelete}
        campaignName={campaign.name}
        isLoading={deleteCampaignMutation.isPending}
      />
    </div>
  )
} 
 