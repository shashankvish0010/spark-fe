"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, Loader2 } from "lucide-react"
import { useCampaigns, Campaign } from "@/features/campaigns"
import { toast } from "sonner"
import { CampaignCard } from "@/components/CampaignCard"
import { useCampaignCreationStore } from "@/stores/campaign-creation-store"

export default function CampaignsPage() {
  const router = useRouter()
  const [isMounted, setIsMounted] = useState(false)
  const [activeTab, setActiveTab] = useState("all")
  
  const { data: campaigns = [], isLoading, error, refetch } = useCampaigns()
  const { resetCampaignCreation } = useCampaignCreationStore()

  const navigationTabs = [
    { value: "all", label: "All Campaigns" },
    { value: "running", label: "Running" },
    { value: "paused", label: "Paused" },
    { value: "draft", label: "Drafts" }
  ]

  useEffect(() => {
    setIsMounted(true)
    refetch()
  }, [refetch])

  // Filter campaigns based on active tab
  const filteredCampaigns = campaigns.filter((campaign: Campaign) => {
    if (activeTab === "all") return true
    return campaign.status === activeTab
  })

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <h3 className="text-lg font-semibold mb-2">Error loading campaigns</h3>
          <p className="text-gray-600">Please try again later</p>
        </div>
      </div>
    )
  }

  if (!isMounted) {
  return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
                  </div>
    )
  }
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
      <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          {navigationTabs.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <Button onClick={() => {
          resetCampaignCreation();
          // Clear URL parameters
          const url = new URL(window.location.href);
          url.searchParams.delete("sequenceId");
          window.history.replaceState({}, "", url.toString());

          router.push('/campaigns/create');
          toast.info("Campaign data cleared. Start fresh.");
        }}
      >
          <Plus className="mr-2 h-4 w-4" />
          New Campaign
        </Button>
        </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredCampaigns.map((campaign: Campaign) => (
            <CampaignCard
              key={campaign.id}
              campaign={campaign}
              onViewPersonalizedLeads={() => {}} // No longer needed
            />
          ))}
        </div>
      )}
    </div>
  )
}
