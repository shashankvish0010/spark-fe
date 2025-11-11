"use client"

import React, { useEffect, useState } from 'react'
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ModernProgressBar } from "@/components/ui/ModernProgressBar"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Plus, MoreHorizontal, Users, Calendar, Workflow, Play, Pause, Loader2, Mail, MessageSquare, Smartphone, Eye, RefreshCw, BarChart3, CheckCircle } from "lucide-react"
import { Campaign, CampaignStatus, CampaignChannel, useUpdateCampaignStatus, useDeleteCampaign, usePersonalizationProgress, useCampaignProgress, useCampaignDailyLimit, useCampaignAnalytics, useCampaignLeadStates } from "@/features/campaigns"
import { useCampaignOfferExists } from "@/src/features/ai"
import { DeleteCampaignDialog } from "@/components/campaigns/DeleteCampaignDialog"
import Link from "next/link"
import { toast } from "sonner"
import { MdCampaign } from "react-icons/md";

interface CampaignCardProps {
  campaign: Campaign
  onViewPersonalizedLeads?: (campaign: Campaign) => void
}

export function CampaignCard({ campaign, onViewPersonalizedLeads }: CampaignCardProps) {
  const router = useRouter()
  const updateStatusMutation = useUpdateCampaignStatus()
  const deleteCampaignMutation = useDeleteCampaign()
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  
  // Check if campaign has associated offer using the new API
  const { data: campaignOfferData } = useCampaignOfferExists(campaign.id)
  const hasAssociatedOffer = (campaignOfferData as any)?.exists ?? false
  
  // Get personalization job ID for this campaign (if campaign has associated offer)
  const personalizationJobId = hasAssociatedOffer ? (campaign.personalizationJobId || null) : null
  
  // Only enable personalization progress polling when campaign has associated offer and personalization is not completed
  const shouldPollPersonalization = !!personalizationJobId && hasAssociatedOffer
  const { data: personalizationProgress } = usePersonalizationProgress(personalizationJobId, shouldPollPersonalization)

  // Get campaign daily limit
  const { data: dailyLimitData, isLoading: dailyLimitLoading, error: dailyLimitError } = useCampaignDailyLimit(campaign.id)

  // Get campaign progress data for progress bar percentage only
  // Only enable progress polling when campaign is running to avoid unnecessary API calls
  // For completed campaigns, we'll fetch progress once to get final stats
  const { data: campaignProgress, error: progressError, isLoading: progressLoading, refetch: refetchProgress } = useCampaignProgress(
    campaign.id, 
    campaign.status === 'running'
  )
  
  // Fetch progress once for completed campaigns to get final stats
  useEffect(() => {
    if (campaign.status === 'completed' && !campaignProgress) {
      refetchProgress()
    }
  }, [campaign.status, campaignProgress, refetchProgress])

  // Get campaign analytics data for stats (Sent, Replies, Reply Rate)
  const { data: analyticsData, isLoading: analyticsLoading } = useCampaignAnalytics(
    campaign.id,
    true // Always fetch analytics when component mounts
  )

  // Get campaign lead states to calculate reply rate based on leads
  const { data: leadStatesData } = useCampaignLeadStates(
    campaign.id,
    {
      limit: 5000, // Fetch all leads to calculate accurate reply rate
    }
  )


  // Determine which progress data to use
  const getProgressData = () => {
    // Use real-time progress data if available and campaign is active
    if (campaignProgress && (campaign.status === 'running' || campaign.status === 'paused' || campaign.status === 'completed')) {
      console.log('Using real-time progress data:', campaignProgress)
      
      // Use overallPercentage from enhancedProgress, fallback to progress.percentage
      const percentage = campaignProgress.enhancedProgress?.overallPercentage ?? campaignProgress.progress?.percentage ?? 0
      
      // Calculate total sent (sum of all sent actions)
      const totalSent = 
        (campaignProgress.progress?.emailsSent || 0) +
        (campaignProgress.progress?.linkedinMessagesSent || 0) +
        (campaignProgress.progress?.linkedinConnectionsSent || 0) +
        (campaignProgress.progress?.linkedinInMailsSent || 0)
      
      // Calculate total replies (sum of all replies)
      const totalReplies = 
        (campaignProgress.progress?.repliesReceived || 0) +
        (campaignProgress.progress?.linkedinRepliesReceived || 0)
      
      return {
        percentage: Math.min(100, percentage),
        totalLeads: campaignProgress.progress?.totalLeads || 0,
        processedLeads: campaignProgress.progress?.processedLeads || 0,
        emailsSent: campaignProgress.progress?.emailsSent || 0,
        emailsFailed: campaignProgress.progress?.emailsFailed || 0,
        emailsDelivered: campaignProgress.progress?.emailsDelivered || 0,
        emailsOpened: campaignProgress.progress?.emailsOpened || 0,
        emailsClicked: campaignProgress.performance?.clickRate || 0,
        repliesReceived: totalReplies,
        totalSent: totalSent,
        openRate: campaignProgress.performance?.openRate || 0,
        clickRate: campaignProgress.performance?.clickRate || 0,
        replyRate: 0, // Reply rate will be taken from analyticsTotals
        bounceRate: campaignProgress.performance?.bounceRate || 0,
        isRealTime: campaign.status === 'running'
      }
    }
    
    // Fall back to campaign metrics
    console.log('Using fallback campaign metrics:', campaign.metrics)
    
    // Calculate percentage from metrics if not provided
    let fallbackPercentage = campaign.metrics?.progress ?? 0
    if (fallbackPercentage === 0 && campaign.metrics?.leadsCount && campaign.metrics?.sentCount) {
      fallbackPercentage = (campaign.metrics.sentCount / campaign.metrics.leadsCount) * 100
    }
    
    return {
      percentage: fallbackPercentage,
      totalLeads: campaign.metrics?.leadsCount ?? 0,
      processedLeads: campaign.metrics?.sentCount ?? 0,
      emailsSent: campaign.metrics?.sentCount ?? 0,
      emailsFailed: 0,
      emailsDelivered: 0,
      emailsOpened: 0,
      emailsClicked: 0,
      repliesReceived: campaign.metrics?.repliesCount ?? 0,
      totalSent: campaign.metrics?.sentCount ?? 0, // Fallback to sentCount for metrics
      openRate: campaign.metrics?.openRate ?? 0,
      clickRate: 0,
      replyRate: 0, // Reply rate will be taken from analyticsTotals
      bounceRate: 0,
      isRealTime: false
    }
  }

  const progressData = getProgressData()

  // Calculate analytics totals (sum across all dates) for stats display
  const analyticsTotals = React.useMemo(() => {
    if (!analyticsData?.analytics || analyticsData.analytics.length === 0) {
      return {
        totalSent: 0,
        totalReplies: 0,
        replyRate: 0,
      }
    }

    const totals = analyticsData.analytics.reduce((acc, day) => ({
      emailsSent: acc.emailsSent + (day.emailsSent || 0),
      linkedInMessagesSent: acc.linkedInMessagesSent + (day.linkedInMessagesSent || 0),
      linkedInConnectionsSent: acc.linkedInConnectionsSent + (day.linkedInConnectionsSent || 0),
      inMailsSent: acc.inMailsSent + (day.inMailsSent || 0),
      emailReplies: acc.emailReplies + (day.emailReplies || 0),
      linkedInReplies: acc.linkedInReplies + (day.linkedInReplies || 0),
    }), {
      emailsSent: 0,
      linkedInMessagesSent: 0,
      linkedInConnectionsSent: 0,
      inMailsSent: 0,
      emailReplies: 0,
      linkedInReplies: 0,
    })

    const totalSent = totals.emailsSent + totals.linkedInMessagesSent + totals.linkedInConnectionsSent + totals.inMailsSent
    const totalReplies = totals.emailReplies + totals.linkedInReplies

    // Calculate reply rate based on leads (not messages sent)
    // A lead has replied if repliedAt is not empty or replyChannel is 'email' or 'linkedin'
    const leads = leadStatesData?.leads || []
    const totalLeads = progressData?.totalLeads || 0
    const leadsWithReplies = leads.filter(lead => {
      const hasRepliedAt = lead.repliedAt && lead.repliedAt.trim() !== '' && lead.repliedAt !== '0'
      const hasReplyChannel = lead.replyChannel === 'email' || lead.replyChannel === 'linkedin'
      return hasRepliedAt || hasReplyChannel
    }).length
    const replyRate = totalLeads > 0 ? (leadsWithReplies / totalLeads) * 100 : 0

    return {
      totalSent,
      totalReplies,
      replyRate,
    }
  }, [analyticsData, leadStatesData, progressData])

  // Determine if refresh button should be enabled
  const isRefreshEnabled = campaign.status === 'running'
  
  // Determine if auto-refresh should be shown
  const showAutoRefresh = campaign.status === 'running'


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

  const handleDeleteCampaign = () => {
    setIsDeleteDialogOpen(true)
  }

  const handleConfirmDelete = async () => {
    try {
      await deleteCampaignMutation.mutateAsync(campaign.id)
      setIsDeleteDialogOpen(false)
      router.push("/campaigns")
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
    <Card className="overflow-hidden hover:shadow-lg transition-all duration-200 border border-gray-200">
      <CardHeader className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <div className="p-2 rounded-lg bg-primary/10 shrink-0">
              <MdCampaign className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <CardTitle className="text-base font-semibold text-gray-900 truncate">{campaign.name}</CardTitle>
              <CardDescription className="mt-1 text-sm line-clamp-2">{campaign.description}</CardDescription>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => handleEditCampaign(campaign.id)}>Edit</DropdownMenuItem>
              {/* <DropdownMenuItem>Duplicate</DropdownMenuItem> */}
              <DropdownMenuItem 
                onClick={handleDeleteCampaign}
                className="text-red-600"
              >
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      
      <CardContent className="px-4 py-3">
        <div className="flex flex-wrap gap-1.5 mb-3">
          <Badge
            variant={
              campaign.status === "running" ? "default" : campaign.status === "paused" ? "secondary" : "outline"
            }
            className="text-xs"
          >
            {campaign.status.charAt(0).toUpperCase() + campaign.status.slice(1)}
          </Badge>
          {availableChannels.length > 0 ? (
            availableChannels.map((channel: CampaignChannel) => (
              <Badge
                key={channel}
                variant="outline"
                className={`flex items-center gap-1 text-xs ${getChannelColor(channel)}`}
              >
                {getChannelIcon(channel)}
                <span>{getChannelDisplayName(channel)}</span>
              </Badge>
            ))
          ) : (
            <Badge variant="outline" className="text-xs text-gray-500">
              No Channels
            </Badge>
          )}
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-gray-400" />
              <span className="font-medium">{progressData.totalLeads}</span>
              <span className="text-gray-400">leads</span>
              {progressData.isRealTime && (
                <span className="text-green-600 text-xs animate-pulse">• LIVE</span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-gray-400" />
              <span className="text-gray-500">
                {campaign.config?.startDate 
                  ? new Date(campaign.config.startDate).toLocaleDateString()
                  : campaign.createdAt 
                  ? new Date(campaign.createdAt).toLocaleDateString()
                  : "N/A"
                }
              </span>
            </div>
          </div>

          {/* Campaign Stats - Using Analytics API */}
          {progressData.totalLeads > 0 && (
            <div className="flex items-center justify-between text-sm bg-gray-50 px-3 py-1.5 rounded-md">
              <div className="flex items-center gap-0.5">
                <span className="text-xs text-gray-500">Sent</span>
                <span className="font-semibold text-gray-900">{analyticsTotals.totalSent}</span>
                {campaign.status === 'running' && (
                  <span className="text-green-600 text-xs">LIVE</span>
                )}
              </div>
              <div className="h-10 w-px bg-gray-200" />
              <div className="flex items-center gap-0.5">
                <span className="text-xs text-gray-500">Replies</span>
                <span className="font-semibold text-gray-900">{analyticsTotals.totalReplies}</span>
              </div>
              <div className="h-10 w-px bg-gray-200" />
              <div className="flex items-center gap-0.5">
                <span className="text-xs text-gray-500">Reply Rate</span>
                <span className="font-semibold text-primary">{analyticsTotals.replyRate.toFixed(1)}%</span>
              </div>
            </div>
          )}

          {/* Progress - Always show this row */}
          <div className="space-y-1.5">
            <ModernProgressBar
              value={progressData.percentage}
              max={100}
              variant={campaign.status === 'completed' ? "success" : progressData.isRealTime ? "primary" : "default"}
              size="md"
              showAnimation={progressData.isRealTime}
              showLabel={true}
              label={campaign.status === 'completed' ? "Final Progress" : "Progress"}
              showPercentage={true}
              showIcon={progressData.isRealTime}
              status={campaign.status === 'completed' ? "success" : progressData.isRealTime ? "loading" : undefined}
              animated={progressData.isRealTime}
              striped={progressData.isRealTime}
            />
            {progressData.isRealTime && campaignProgress && (
              <div className="text-xs text-gray-500">
                {campaignProgress.progress.processedLeads} of {campaignProgress.progress.totalLeads} leads processed
              </div>
            )}
            {campaign.status === 'completed' && campaignProgress && (
              <div className="text-xs text-gray-500">
                Final: {campaignProgress.progress.processedLeads}/{campaignProgress.progress.totalLeads} processed
              </div>
            )}
            {progressError && (progressData.isRealTime || campaign.status === 'completed') && (
              <div className="text-xs text-red-500">
                Error loading progress data
              </div>
            )}
            
            {/* Manual refresh button */}
            <div className="flex items-center justify-between mt-2">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => refetchProgress()}
                      disabled={progressLoading || !isRefreshEnabled}
                      className={`h-8 text-xs px-2.5 font-medium ${isRefreshEnabled ? 'text-primary hover:text-primary/80 hover:bg-primary/10' : 'text-gray-400 cursor-not-allowed'}`}
                    >
                      {progressLoading ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                      ) : (
                        <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
                      )}
                      Refresh
                    </Button>
                  </TooltipTrigger>
                  {!isRefreshEnabled && (
                    <TooltipContent>
                      <p className="text-xs">
                        {campaign.status === 'completed' ? 'Campaign completed - showing final stats' : 
                         campaign.status === 'paused' ? 'Campaign paused - refresh disabled' : 
                         campaign.status === 'draft' ? 'Campaign draft - refresh disabled' : 'Refresh disabled for this campaign status'}
                      </p>
                    </TooltipContent>
                  )}
                </Tooltip>
              </TooltipProvider>
              {showAutoRefresh ? (
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <span>
                    Auto: {campaignProgress?.status === 'in_progress' ? '8s' : '15s'}
                  </span>
                  {progressData.isRealTime && (
                    <div className="flex gap-1">
                      <div className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse"></div>
                      <div className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                      <div className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-xs text-gray-400">
                  {campaign.status === 'completed' ? 'Completed' : 
                   campaign.status === 'paused' ? 'Paused' : 
                   campaign.status === 'draft' ? 'Draft' : 'No refresh'}
                </div>
              )}
            </div>
                        
          </div>

          {/* Additional metrics row */}
          <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-gray-100">
            <div className="flex items-center gap-1.5">
              <span>Daily Limit:</span>
              <span className="font-medium text-gray-700">
                {dailyLimitLoading ? (
                  <Loader2 className="h-3 w-3 animate-spin text-gray-400" />
                ) : dailyLimitError ? (
                  <span className="text-red-500" title={dailyLimitError.message}>Error</span>
                ) : (
                  <span title={dailyLimitData ? `${dailyLimitData.totalConnectedAccounts} connected account${dailyLimitData.totalConnectedAccounts !== 1 ? 's' : ''}` : ''}>
                    {dailyLimitData?.totalDailyLimit ?? campaign.config?.dailyLimit ?? "N/A"}
                  </span>
                )}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span>Timezone:</span>
              <span className="font-medium text-gray-700 uppercase">{campaign.config?.timeZone || "N/A"}</span>
            </div>
          </div>
        </div>
      </CardContent>

      {/* AI Personalization Pill - Show when clustering is enabled */}
      {campaign.config?.clustering && (
        <div className="px-4 pb-3">
          <div className="flex items-center justify-between">
            <Badge className="bg-primary/10 text-primary border-primary/20 px-2.5 py-1 text-xs font-medium">
              <div className="w-1.5 h-1.5 bg-primary rounded-full mr-1.5 animate-pulse"></div>
              AI Personalized
            </Badge>
            
            {/* Action button to view leads */}
            {personalizationJobId && personalizationProgress && personalizationProgress.status === 'completed' && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.push(`/campaigns/${campaign.id}/leads`)}
                className="h-8 text-xs px-2.5 font-medium text-primary hover:text-primary/80 hover:bg-primary/10"
              >
                <Eye className="h-3.5 w-3.5 mr-1.5" />
                View Leads
              </Button>
            )}
          </div>
        </div>
      )}

                {/* Personalization Progress - Show when campaign has associated offer and personalization is in progress */}
          {hasAssociatedOffer && personalizationJobId && personalizationProgress && personalizationProgress.status !== 'completed' && (
            <div className="px-4 pb-3">
              <div className="space-y-2">
                <ModernProgressBar
                  value={personalizationProgress?.progress || 0}
                  max={100}
                  variant="info"
                  size="md"
                  showAnimation={true}
                  showLabel={true}
                  label="Personalization Progress"
                  showPercentage={true}
                  showIcon={true}
                  status="loading"
                  animated={true}
                  striped={true}
                />
                <div className="text-xs text-gray-500">
                  {personalizationProgress?.currentPhase || 'Initializing...'}
                </div>
            
            {/* Tier Distribution */}
            {personalizationProgress && (
              <div className="flex items-center gap-3 text-xs">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-gray-600">Tier 1: <span className="font-semibold text-gray-900">{personalizationProgress.tier1Leads}</span></span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                  <span className="text-gray-600">Tier 2: <span className="font-semibold text-gray-900">{personalizationProgress.tier2Leads}</span></span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                  <span className="text-gray-600">Tier 3: <span className="font-semibold text-gray-900">{personalizationProgress.tier3Leads}</span></span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <CardFooter className="p-4 bg-gray-50/50 border-t border-gray-100">
        <div className="flex flex-col gap-2 w-full">
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" className="w-full h-9 text-sm font-medium" asChild>
              <Link href={`/campaigns/${campaign.id}/dashboard`}>
                <BarChart3 className="h-4 w-4 mr-2" />
                Dashboard
              </Link>
            </Button>
            
            <Button variant="outline" className="w-full h-9 text-sm font-medium" asChild>
              <Link href={`/campaigns/${campaign.id}/leads`}>
                <Users className="h-4 w-4 mr-2" />
                Lead Journey
              </Link>
            </Button>
          </div>
          
          {campaign.status === "running" ? (
            <Button 
              variant="outline" 
              className="w-full h-9 text-sm font-medium"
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
              className="w-full h-9 text-sm font-medium"
              onClick={() => handleStatusChange(campaign.id, CampaignStatus.RUNNING)}
              disabled={updateStatusMutation.isPending || (campaign.config?.clustering && personalizationProgress && personalizationProgress.status !== 'completed')}
              title={campaign.config?.clustering && personalizationProgress && personalizationProgress.status !== 'completed' ? 
                'Campaign cannot be resumed until personalization is complete' : undefined}
            >
              {updateStatusMutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Play className="mr-2 h-4 w-4" />
              )}
              Resume Campaign
              {campaign.config?.clustering && personalizationProgress && personalizationProgress.status !== 'completed' && (
                <span className="ml-2 text-xs text-amber-600">(Waiting)</span>
              )}
            </Button>
          ) : campaign.status === "completed" ? (
            <Button 
              variant="outline" 
              className="w-full h-9 text-sm font-medium bg-green-50 border-green-200 text-green-700 hover:bg-green-100 hover:text-green-800"
              disabled={true}
            >
              <CheckCircle className="mr-2 h-4 w-4" />
              Completed
            </Button>
          ) : (
            <Button 
              className="w-full h-9 text-sm font-medium shadow-sm"
              onClick={() => handleStatusChange(campaign.id, CampaignStatus.RUNNING)}
              disabled={updateStatusMutation.isPending || (campaign.config?.clustering && personalizationProgress && personalizationProgress.status !== 'completed')}
              title={campaign.config?.clustering && personalizationProgress && personalizationProgress.status !== 'completed' ? 
                'Campaign cannot be launched until personalization is complete' : undefined}
            >
              {updateStatusMutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Play className="mr-2 h-4 w-4" />
              )}
              {campaign.config?.clustering ? 'Launch & Pause' : 'Launch Campaign'}
              {campaign.config?.clustering && personalizationProgress && personalizationProgress.status !== 'completed' && (
                <span className="ml-2 text-xs opacity-80">(Waiting)</span>
              )}
            </Button>
          )}
        </div>
      </CardFooter>

      <DeleteCampaignDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleConfirmDelete}
        isLoading={deleteCampaignMutation.isPending}
        campaignName={campaign.name}
      />
    </Card>
  )
} 