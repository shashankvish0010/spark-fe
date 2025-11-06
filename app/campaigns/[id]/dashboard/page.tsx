"use client"

import React, { useMemo } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Mail, MessageSquare, Send, Reply, Loader2, TrendingUp, Users, CheckCircle2 } from "lucide-react"
import { 
  CampaignStatus, 
  useCampaign, 
  useCampaignProgress, 
  useCampaignAnalytics,
  useCampaignLeadStates
} from "@/features/campaigns"
import { MetricCard } from "@/components/campaigns/MetricCard"
import { CampaignAnalyticsChart } from "@/components/campaigns/CampaignAnalyticsChart"

export default function CampaignDashboardPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const resolvedParams = React.use(params)
  const campaignId = resolvedParams.id
  
  // Fetch campaign data
  const { data: campaign, isLoading: campaignLoading } = useCampaign(campaignId)
  
  // Fetch campaign progress
  const { data: progressData, isLoading: progressLoading } = useCampaignProgress(
    campaignId,
    campaign?.status === 'running'
  )
  
  // Fetch analytics data
  const { data: analyticsData, isLoading: analyticsLoading } = useCampaignAnalytics(
    campaignId,
    true
  )

  // Get campaign lead states to calculate reply rate based on leads
  const { data: leadStatesData } = useCampaignLeadStates(
    campaignId,
    {
      limit: 5000, // Fetch all leads to calculate accurate reply rate
    }
  )
  
  // Determine active channels from campaign config
  const activeChannels = useMemo(() => {
    if (!campaign?.config) return { email: false, linkedin: false, sms: false }
    
    return {
      email: campaign.config.connectedChannels?.email || false,
      linkedin: campaign.config.connectedChannels?.linkedin || false,
      sms: campaign.config.connectedChannels?.sms || false
    }
  }, [campaign?.config])
  
  // Calculate totals from analytics API by summing across all dates
  const analyticsTotals = useMemo(() => {
    if (!analyticsData?.analytics || analyticsData.analytics.length === 0) {
      return {
        emailsSent: 0,
        linkedInConnectionsSent: 0,
        linkedInMessagesSent: 0,
        inMailsSent: 0,
        emailReplies: 0,
        linkedInReplies: 0,
        totalReplies: 0,
        connectionAccepted: 0,
        leadsCompleted: 0
      }
    }
    
    return analyticsData.analytics.reduce((totals, day) => ({
      emailsSent: totals.emailsSent + (day.emailsSent || 0),
      linkedInConnectionsSent: totals.linkedInConnectionsSent + (day.linkedInConnectionsSent || 0),
      linkedInMessagesSent: totals.linkedInMessagesSent + (day.linkedInMessagesSent || 0),
      inMailsSent: totals.inMailsSent + (day.inMailsSent || 0),
      emailReplies: totals.emailReplies + (day.emailReplies || 0),
      linkedInReplies: totals.linkedInReplies + (day.linkedInReplies || 0),
      totalReplies: totals.totalReplies + (day.emailReplies || 0) + (day.linkedInReplies || 0),
      connectionAccepted: totals.connectionAccepted + (day.connectionAccepted || 0),
      leadsCompleted: totals.leadsCompleted + (day.leadsCompleted || 0)
    }), {
      emailsSent: 0,
      linkedInConnectionsSent: 0,
      linkedInMessagesSent: 0,
      inMailsSent: 0,
      emailReplies: 0,
      linkedInReplies: 0,
      totalReplies: 0,
      connectionAccepted: 0,
      leadsCompleted: 0
    })
  }, [analyticsData])

  // Prepare metrics based on active channels using analytics data
  const metrics = useMemo(() => {
    const baseMetrics = []
    
    // Always show Total Leads (from progress API if available, otherwise from analytics or 0)
    const totalLeads = progressData?.progress?.totalLeads || 0
    baseMetrics.push({
      title: "Total Leads",
      value: totalLeads.toLocaleString(),
      icon: Users,
      iconColor: "text-gray-500"
    })
    
    // Email metrics
    if (activeChannels.email) {
      baseMetrics.push({
        title: "Emails Sent",
        value: analyticsTotals.emailsSent.toLocaleString(),
        icon: Mail,
        iconColor: "text-yellow-500"
      })
    }
    
    // LinkedIn metrics
    if (activeChannels.linkedin) {
      baseMetrics.push({
        title: "LinkedIn Connections",
        value: analyticsTotals.linkedInConnectionsSent.toLocaleString(),
        subtitle: "Connection requests sent",
        icon: Users,
        iconColor: "text-blue-500"
      })
      
      baseMetrics.push({
        title: "LinkedIn Messages",
        value: analyticsTotals.linkedInMessagesSent.toLocaleString(),
        subtitle: "Messages sent",
        icon: MessageSquare,
        iconColor: "text-blue-600"
      })
      
      if (analyticsTotals.inMailsSent > 0) {
        baseMetrics.push({
          title: "InMails Sent",
          value: analyticsTotals.inMailsSent.toLocaleString(),
          icon: Send,
          iconColor: "text-blue-700"
        })
      }
    }
    
    // Always show replies
    baseMetrics.push({
      title: "Replies Received",
      value: analyticsTotals.totalReplies.toLocaleString(),
      icon: Reply,
      iconColor: "text-green-500"
    })
    
    // Calculate reply rate based on leads (not messages sent)
    // A lead has replied if repliedAt is not empty or replyChannel is 'email' or 'linkedin'
    const leads = leadStatesData?.leads || []
    const leadsWithReplies = leads.filter(lead => {
      const hasRepliedAt = lead.repliedAt && lead.repliedAt.trim() !== '' && lead.repliedAt !== '0'
      const hasReplyChannel = lead.replyChannel === 'email' || lead.replyChannel === 'linkedin'
      return hasRepliedAt || hasReplyChannel
    }).length
    const replyRate = totalLeads > 0 ? (leadsWithReplies / totalLeads) * 100 : 0
    baseMetrics.push({
      title: "Reply Rate",
      value: `${replyRate.toFixed(1)}%`,
      icon: TrendingUp,
      iconColor: "text-purple-500"
    })
    
    return baseMetrics
  }, [analyticsTotals, activeChannels, progressData, leadStatesData])
  
  // Status badge
  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { label: string; className: string }> = {
      running: { label: 'Running', className: 'bg-green-100 text-green-800 border-green-300' },
      active: { label: 'Active', className: 'bg-green-100 text-green-800 border-green-300' },
      paused: { label: 'Paused', className: 'bg-yellow-100 text-yellow-800 border-yellow-300' },
      completed: { label: 'Completed', className: 'bg-blue-100 text-blue-800 border-blue-300' },
      draft: { label: 'Draft', className: 'bg-gray-100 text-gray-800 border-gray-300' },
    }
    
    const config = statusMap[status] || statusMap.draft
    return (
      <Badge className={`${config.className} px-3 py-1`}>
        {config.label}
      </Badge>
    )
  }
  
  if (campaignLoading || analyticsLoading) {
  return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-yellow-500 mx-auto mb-4" />
          <p className="text-gray-600">Loading dashboard...</p>
      </div>
    </div>
  )
}

  if (!campaign) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Campaign not found</p>
          <Button onClick={() => router.push('/campaigns')}>Back to Campaigns</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-[1400px] mx-auto space-y-6">
      {/* Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.push('/campaigns')}
                className="text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft className="h-4 w-4 mr-1" />
                Back
              </Button>
              {getStatusBadge(campaign.status)}
            </div>
            <h1 className="text-2xl font-semibold text-gray-900">{campaign.name}</h1>
            <p className="text-sm text-gray-600">Campaign Dashboard</p>
          </div>
        </div>

        {/* Metrics Grid - Dynamic based on channels */}
        <div className={`grid gap-4 ${
          metrics.length <= 4 ? 'grid-cols-4' : 
          metrics.length === 5 ? 'grid-cols-5' : 
          'grid-cols-6'
        }`}>
          {metrics.map((metric, index) => (
            <MetricCard key={index} {...metric} />
        ))}
      </div>

        {/* Analytics Chart */}
        <CampaignAnalyticsChart
          data={analyticsData?.analytics || []}
          isLoading={analyticsLoading}
          activeChannels={activeChannels}
        />
        
        {/* Note: Channel Breakdown section removed for cleaner, more focused dashboard */}
        {/* Uncomment below if you want to add it back in the future */}
        
        {/* 
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">Channel Breakdown</h2>
          <p className="text-sm text-gray-600">
            Detailed progress for each channel will appear here
          </p>
        </div>
        */}
      </div>
    </div>
  )
}
