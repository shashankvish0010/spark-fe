"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Plus, MoreHorizontal, Users, Calendar, Workflow, Play, Pause, Loader2, Mail, MessageSquare, Smartphone } from "lucide-react"
import { useCampaigns, CampaignStatus, CampaignChannel, useUpdateCampaignStatus, useDeleteCampaign, Campaign } from "@/features/campaigns"
import { useConnectedAccounts } from "@/features/user-accounts"
import { toast } from "sonner"
import Link from "next/link"

export default function CampaignsPage() {
  const router = useRouter()
  const [isMounted, setIsMounted] = useState(false)
  const [activeTab, setActiveTab] = useState("all")

  const { data: campaigns = [], isLoading, error } = useCampaigns()
  const updateStatusMutation = useUpdateCampaignStatus()
  const deleteCampaignMutation = useDeleteCampaign()
  const { data: connectedAccounts } = useConnectedAccounts()

  useEffect(() => {
    setIsMounted(true)
  }, [])

  const getChannelIcon = (channel: CampaignChannel) => {
    switch (channel) {
      case CampaignChannel.EMAIL:
        return <Mail className="h-3 w-3" />
      case CampaignChannel.LINKEDIN:
        return <MessageSquare className="h-3 w-3" />
      case CampaignChannel.SMS:
        return <Smartphone className="h-3 w-3" />
      default:
        return <Mail className="h-3 w-3" />
    }
  }

  const getChannelColor = (channel: CampaignChannel) => {
    switch (channel) {
      case CampaignChannel.EMAIL:
        return "bg-blue-100 text-blue-800 border-blue-200"
      case CampaignChannel.LINKEDIN:
        return "bg-blue-100 text-blue-800 border-blue-200"
      case CampaignChannel.SMS:
        return "bg-green-100 text-green-800 border-green-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const getChannelDisplayName = (channel: CampaignChannel) => {
    switch (channel) {
      case CampaignChannel.EMAIL:
        return "EMAIL"
      case CampaignChannel.LINKEDIN:
        return "LINKEDIN"
      case CampaignChannel.SMS:
        return "SMS"
      default:
        return String(channel).toUpperCase()
    }
  }

  const handleStatusChange = async (campaignId: string, newStatus: CampaignStatus) => {
    try {
      await updateStatusMutation.mutateAsync({ id: campaignId, status: newStatus })
      // The success message is handled by the mutation hook
    } catch (error) {
      // Error message is handled by the mutation hook
      console.error('Failed to update campaign status:', error)
    }
  }

  const handleDeleteCampaign = async (campaignId: string) => {
    try {
      await deleteCampaignMutation.mutateAsync(campaignId)
      // Success message is handled by the mutation hook
    } catch (error) {
      // Error message is handled by the mutation hook
      console.error('Failed to delete campaign:', error)
    }
  }

  const handleEditCampaign = (campaignId: string) => {
    router.push(`/campaigns/${campaignId}/edit`)
  }

  // Filter campaigns based on active tab
  const filteredCampaigns = campaigns.filter((campaign: Campaign) => {
    if (activeTab === "all") return true
    return campaign.status === activeTab
  })

  // Get connected channels status for a campaign
  const getConnectedChannelsStatus = (campaign: Campaign) => {
    const config = campaign.config || {}
    console.log('🔍 Campaign config for', campaign.name, ':', config)
    return {
      email: config.emailConnected || false,
      linkedin: config.linkedinConnected || false,
      sms: config.smsConnected || false,
    }
  }

  // Get available channels for display
  const getAvailableChannels = (campaign: Campaign) => {
    const connectedStatus = getConnectedChannelsStatus(campaign)
    console.log('🔍 Connected status for', campaign.name, ':', connectedStatus)
    const channels: CampaignChannel[] = []
    
    if (connectedStatus.email) channels.push(CampaignChannel.EMAIL)
    if (connectedStatus.linkedin) channels.push(CampaignChannel.LINKEDIN)
    if (connectedStatus.sms) channels.push(CampaignChannel.SMS)
    
    console.log('🔍 Available channels for', campaign.name, ':', channels)
    return channels
  }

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
          {filteredCampaigns.map((campaign: Campaign) => {
            const availableChannels = getAvailableChannels(campaign)
            const connectedStatus = getConnectedChannelsStatus(campaign)
            
            return (
              <Card key={campaign.id} className="overflow-hidden">
                <CardHeader className="pb-4">
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex-1 min-w-0">
                      <CardTitle className="truncate h-max">{campaign.name}</CardTitle>
                      <CardDescription className="mt-2 line-clamp-2">{campaign.description}</CardDescription>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="shrink-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleEditCampaign(campaign.id)}>Edit</DropdownMenuItem>
                        <DropdownMenuItem>Duplicate</DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleDeleteCampaign(campaign.id)}
                          className="text-red-600"
                        >
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardHeader>
                <CardContent className="pb-4">
                  <div className="flex flex-wrap gap-2 mb-4">
                    <Badge
                      variant={
                        campaign.status === "running" ? "default" : campaign.status === "paused" ? "secondary" : "outline"
                      }
                    >
                      {campaign.status === "running" ? "Running" : campaign.status === "paused" ? "Paused" : "Draft"}
                    </Badge>
                    {availableChannels.length > 0 ? (
                      availableChannels.map((channel: CampaignChannel) => (
                        <Badge
                          key={channel}
                          variant="outline"
                          className={`flex items-center gap-1.5 ${getChannelColor(channel)}`}
                        >
                          {getChannelIcon(channel)}
                          <span>{getChannelDisplayName(channel)}</span>
                        </Badge>
                      ))
                    ) : (
                      <Badge variant="outline" className="text-gray-500">
                        No Channels
                      </Badge>
                    )}
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-gray-500" />
                        <span>{campaign.metrics?.leadsCount ?? 0} total leads</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-gray-500" />
                        <span>
                          {campaign.config?.startDate 
                            ? new Date(campaign.config.startDate).toLocaleDateString()
                            : campaign.createdAt 
                            ? new Date(campaign.createdAt).toLocaleDateString()
                            : "N/A"
                          }
                        </span>
                      </div>
                    </div>

                    {/* Campaign Stats */}
                    {campaign.metrics?.leadsCount && campaign.metrics.leadsCount > 0 && (
                      <div className="flex items-center justify-between text-xs text-gray-600 bg-gray-50 px-3 py-2 rounded">
                        <div className="flex items-center gap-1">
                          <span>Sent:</span>
                          <span className="font-medium">{campaign.metrics?.sentCount ?? 0}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span>Replies:</span>
                          <span className="font-medium">{campaign.metrics?.repliesCount ?? 0}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span>Open Rate:</span>
                          <span className="font-medium">{campaign.metrics?.openRate ?? 0}%</span>
                        </div>
                      </div>
                    )}

                    {/* Sequencer - Always show this row */}
                    <div className="flex items-center gap-2 text-sm">
                      <Workflow className="h-4 w-4 text-gray-500" />
                      <span className="text-gray-500">
                        Custom Sequencer
                      </span>
                    </div>

                    {/* Progress - Always show this row */}
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Progress</span>
                        <span>{campaign.metrics?.progress ?? 0}%</span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-600 rounded-full transition-all duration-300"
                          style={{ width: `${campaign.metrics?.progress ?? 0}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Additional metrics row */}
                    <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t">
                      <div className="flex items-center gap-1">
                        <span>Daily Limit:</span>
                        <span>{campaign.config?.dailyLimit ?? "N/A"}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span>Time Zone:</span>
                        <span className="uppercase">{campaign.config?.timeZone || "N/A"}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="pt-4 pb-6">
                  <div className="flex flex-col gap-3 w-full">
                    <Button variant="outline" className="w-full" asChild>
                      <Link href={`/campaigns/${campaign.id}/dashboard`}>View Campaign Dashboard</Link>
                    </Button>
                    {campaign.status === "running" ? (
                      <Button 
                        variant="outline" 
                        className="w-full"
                        onClick={() => handleStatusChange(campaign.id, CampaignStatus.PAUSED)}
                        disabled={updateStatusMutation.isPending}
                      >
                        {updateStatusMutation.isPending ? (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                          <Pause className="mr-2 h-4 w-4" />
                        )}
                        Pause Campaign
                      </Button>
                    ) : campaign.status === "paused" ? (
                      <Button 
                        variant="outline" 
                        className="w-full"
                        onClick={() => handleStatusChange(campaign.id, CampaignStatus.RUNNING)}
                        disabled={updateStatusMutation.isPending}
                      >
                        {updateStatusMutation.isPending ? (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                          <Play className="mr-2 h-4 w-4" />
                        )}
                        Resume Campaign
                      </Button>
                    ) : (
                      <Button 
                        className="w-full"
                        onClick={() => handleStatusChange(campaign.id, CampaignStatus.RUNNING)}
                        disabled={updateStatusMutation.isPending}
                      >
                        {updateStatusMutation.isPending ? (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                          <Play className="mr-2 h-4 w-4" />
                        )}
                        Launch Campaign
                      </Button>
                    )}
                  </div>
                </CardFooter>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
