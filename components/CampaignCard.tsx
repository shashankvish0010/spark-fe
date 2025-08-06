"use client"

import React, { useState } from 'react'
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Plus, MoreHorizontal, Users, Calendar, Workflow, Play, Pause, Loader2, Mail, MessageSquare, Smartphone, Eye } from "lucide-react"
import { Campaign, CampaignStatus, CampaignChannel, useUpdateCampaignStatus, useDeleteCampaign, usePersonalizationProgress } from "@/features/campaigns"
import Link from "next/link"
import { toast } from "sonner"

interface CampaignCardProps {
  campaign: Campaign
  onViewPersonalizedLeads?: (campaign: Campaign) => void
}

export function CampaignCard({ campaign, onViewPersonalizedLeads }: CampaignCardProps) {
  const router = useRouter()
  const updateStatusMutation = useUpdateCampaignStatus()
  const deleteCampaignMutation = useDeleteCampaign()
  
  // Get personalization job ID for this campaign
  const getPersonalizationJobId = (campaign: Campaign): string | null => {
    if (!campaign.config?.clustering) return null
    return campaign.personalizationJobId || null
  }
  
  const personalizationJobId = getPersonalizationJobId(campaign)
  const { data: personalizationProgress } = usePersonalizationProgress(personalizationJobId, !!personalizationJobId)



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
    } catch (error) {
      console.error('Failed to update campaign status:', error)
    }
  }

  const handleDeleteCampaign = async (campaignId: string) => {
    try {
      await deleteCampaignMutation.mutateAsync(campaignId)
    } catch (error) {
      console.error('Failed to delete campaign:', error)
    }
  }

  const handleEditCampaign = (campaignId: string) => {
    router.push(`/campaigns/${campaignId}/edit`)
  }

  // Get available channels for display
  const getAvailableChannels = (campaign: Campaign) => {
    const channels: CampaignChannel[] = []
    if (campaign.config?.connectedChannels?.email == true) channels.push(CampaignChannel.EMAIL)
    if (campaign.config?.connectedChannels?.linkedin == true) channels.push(CampaignChannel.LINKEDIN)
    if (campaign.config?.connectedChannels?.sms == true) channels.push(CampaignChannel.SMS)
    return channels
  }

  const availableChannels = getAvailableChannels(campaign)

  return (
    <Card className="overflow-hidden">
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
              {/* <DropdownMenuItem>Duplicate</DropdownMenuItem> */}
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

      {/* AI Personalization Pill - Show when clustering is enabled */}
      {campaign.config?.clustering && (
        <div className="px-6 pb-3">
          <div className="flex items-center justify-between">
            <Badge className="bg-blue-50 text-blue-700 border-blue-200 px-3 py-1 text-xs font-medium">
              <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
              AI Personalized
            </Badge>
            
            {/* Action button to view leads */}
            {personalizationJobId && personalizationProgress?.status === 'completed' && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.push(`/campaigns/${campaign.id}/leads`)}
                className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
              >
                <Eye className="h-4 w-4 mr-1" />
                View Leads
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Personalization Progress - Show when job is running */}
      {campaign.config?.clustering && personalizationJobId && personalizationProgress?.status !== 'completed' && (
        <div className="px-6 pb-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Personalization Progress</span>
              <span className="font-medium">{personalizationProgress?.progress || 0}%</span>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-blue-600 rounded-full transition-all duration-300"
                style={{ width: `${personalizationProgress?.progress || 0}%` }}
              ></div>
            </div>
            <div className="text-xs text-gray-500">
              {personalizationProgress?.currentPhase || 'Initializing...'}
            </div>
            
            {/* Tier Distribution */}
            {personalizationProgress && (
              <div className="flex items-center space-x-4 text-xs">
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span>Tier 1: {personalizationProgress.tier1Leads}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                  <span>Tier 2: {personalizationProgress.tier2Leads}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                  <span>Tier 3: {personalizationProgress.tier3Leads}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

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
} 