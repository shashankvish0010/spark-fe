"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, Loader2 } from "lucide-react"
import { useCampaigns, Campaign, campaignKeys } from "@/features/campaigns"
import { useQueryClient } from "@tanstack/react-query"
import { useConnectedAccounts } from "@/features/user-accounts"
import { toast } from "sonner"
import Link from "next/link"
import { CampaignCard } from "@/components/CampaignCard"

export default function CampaignsPage() {
  const router = useRouter()
  const [isMounted, setIsMounted] = useState(false)
  const [activeTab, setActiveTab] = useState("all")
  
  const { data: campaigns = [], isLoading, error, refetch } = useCampaigns()
  const { data: connectedAccounts } = useConnectedAccounts()
  const queryClient = useQueryClient()

  useEffect(() => {
    setIsMounted(true)
    
    // Refetch campaigns when page is mounted to ensure we have the latest data
    // This is especially important after completing campaign creation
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
    <div className="space-y-6">
                          <div className="flex items-center justify-between">
      <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">All Campaigns</TabsTrigger>
          <TabsTrigger value="running">Running</TabsTrigger>
          <TabsTrigger value="paused">Paused</TabsTrigger>
          <TabsTrigger value="draft">Drafts</TabsTrigger>
        </TabsList>
      </Tabs>
      <Button onClick={() => router.push('/campaigns/create')}>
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
