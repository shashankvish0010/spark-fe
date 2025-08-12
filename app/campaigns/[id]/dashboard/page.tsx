"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { 
  ArrowLeft,
  Mail,
  MessageSquare,
  Smartphone,
  Users,
  Settings,
  TrendingUp,
  TrendingDown,
  Download,
  RefreshCw,
  Eye,
  MousePointer,
  Reply,
  UserCheck,
  Send,
  CheckCircle,
  XCircle,
  Clock,
  Calendar,
  Phone,
  BarChart3,
  Activity,
  Target,
  Zap,
  ArrowUpRight,
  ArrowDownRight,
  Minus
} from "lucide-react"
import Link from "next/link"
import { useCampaignChannelsProgress } from "@/features/campaigns"
import { CampaignChannelsProgressResponse, CampaignStatus, campaignCalls } from "@/src/features/campaigns/calls"
import { useQuery } from "@tanstack/react-query"
import { campaignKeys } from "@/features/campaigns"

// Utility functions
const formatNumber = (num: number) => {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M'
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K'
  return num.toString()
}

const formatPercentage = (num: number) => {
  return num.toFixed(1) + '%'
}

const getTrendIcon = (current: number, previous: number) => {
  if (current > previous) return <ArrowUpRight className="h-4 w-4 text-green-500" />
  if (current < previous) return <ArrowDownRight className="h-4 w-4 text-red-500" />
  return <Minus className="h-4 w-4 text-gray-400" />
}

const getTrendColor = (current: number, previous: number) => {
  if (current > previous) return "text-green-600"
  if (current < previous) return "text-red-600"
  return "text-gray-600"
}

const getChannelIcon = (channel: string) => {
  switch (channel) {
    case "email":
      return <Mail className="h-5 w-5" />
    case "linkedin":
      return <MessageSquare className="h-5 w-5" />
    case "sms":
      return <Smartphone className="h-5 w-5" />
    default:
      return <Mail className="h-5 w-5" />
  }
}

const getChannelColor = (channel: string) => {
  switch (channel) {
    case "email":
      return "bg-blue-50 text-blue-700 border-blue-200"
    case "linkedin":
      return "bg-blue-50 text-blue-700 border-blue-200"
    case "sms":
      return "bg-green-50 text-green-700 border-green-200"
    default:
      return "bg-gray-50 text-gray-700 border-gray-200"
  }
}

export default function CampaignDashboardPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const resolvedParams = React.use(params)
  const campaignId = resolvedParams.id
  
  // Get campaign data for status first
  const { data: campaignData } = useQuery({
    queryKey: [...campaignKeys.detail(campaignId || ''), 'status'],
    queryFn: () => campaignCalls.getCampaignById(campaignId!),
    enabled: !!campaignId,
    staleTime: 30000, // 30 seconds
  });
  
  // Fetch campaign channels progress data only when campaign is running
  const { data: channelsProgress, isLoading, error, refetch } = useCampaignChannelsProgress(
    campaignId, 
    campaignData?.data?.status === CampaignStatus.RUNNING
  )
  
  // Mock previous week data for trend comparison (in real app, this would come from API)
  const previousWeekData = {
    overallReplyRate: 8.2,
    emailReplyRate: 7.8,
    linkedinReplyRate: 9.1,
    smsReplyRate: 6.5,
    totalOutreach: 2100,
    totalReplies: 172
  }

  if (isLoading || !channelsProgress) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">
            {campaignData?.data?.status === CampaignStatus.RUNNING 
              ? "Loading campaign data..." 
              : "Loading campaign status..."
            }
          </p>
        </div>
      </div>
    )
  }

  if (error || !channelsProgress) {
    // If campaign is not running, show a different message
    if (campaignData?.data?.status !== CampaignStatus.RUNNING) {
      return (
        <div className="text-center py-12">
          <div className="text-amber-600 mb-4">
            <Clock className="h-12 w-12 mx-auto" />
          </div>
          <h3 className="text-lg font-semibold mb-2">Campaign Not Running</h3>
          <p className="text-gray-600 mb-4">
            This campaign is currently {campaignData?.data?.status || 'inactive'}. 
            Real-time data will be available when the campaign is running.
          </p>
          <div className="space-y-4">
            <div className="text-sm text-gray-500">
              Campaign Status: <Badge variant="outline">{campaignData?.data?.status || 'Unknown'}</Badge>
            </div>
            <Button onClick={() => refetch()} variant="outline">
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh Status
            </Button>
          </div>
        </div>
      )
    }
    
    // If there's an error and campaign is running, show error state
    return (
      <div className="text-center py-12">
        <div className="text-red-600 mb-4">
          <XCircle className="h-12 w-12 mx-auto" />
        </div>
        <h3 className="text-lg font-semibold mb-2">Failed to load campaign data</h3>
        <p className="text-gray-600 mb-4">There was an error loading the campaign dashboard.</p>
        <Button onClick={() => refetch()} variant="outline">
          <RefreshCw className="h-4 w-4 mr-2" />
          Retry
        </Button>
      </div>
    )
  }

  const { data } = channelsProgress as unknown as CampaignChannelsProgressResponse
  const { overallMetrics, channelTotals, channels } = data

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/campaigns">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{data.campaignName}</h1>
            <p className="text-gray-600">Campaign Performance Dashboard</p>
            {campaignData?.data?.status === CampaignStatus.RUNNING ? (
              <div className="flex items-center space-x-2 mt-1">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm text-green-600 font-medium">Real-time updates active</span>
              </div>
            ) : (
              <div className="flex items-center space-x-2 mt-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                <span className="text-sm text-gray-500 font-medium">Static data - campaign not running</span>
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="icon" onClick={() => refetch()}>
            <RefreshCw className="h-4 w-4" />
          </Button>
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
          <Link href={`/campaigns/${campaignId}/edit`}>
            <Button variant="outline">
              <Settings className="mr-2 h-4 w-4" />
              Edit
            </Button>
          </Link>
        </div>
      </div>

      {/* Campaign Status Overview */}
      <Card className="border-0 shadow-sm bg-gradient-to-r from-blue-50 to-indigo-50">
        <CardContent className="p-6">
          <div className="grid gap-6 md:grid-cols-4">
            <div className="space-y-2">
              <div className="text-sm font-medium text-gray-600">Campaign Status</div>
              <div className="flex items-center space-x-2">
                <Badge 
                  variant={campaignData?.data?.status === CampaignStatus.RUNNING ? "default" : "secondary"} 
                  className="capitalize text-sm px-3 py-1"
                >
                  {campaignData?.data?.status || 'Loading...'}
                </Badge>
                {campaignData?.data?.status === CampaignStatus.RUNNING && (
                  <div className="flex items-center space-x-1 text-xs text-green-600">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span>Live</span>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-sm font-medium text-gray-600">Progress</div>
              <div className="flex items-center space-x-3">
                <span className="text-2xl font-bold text-gray-900">
                  {overallMetrics.progressPercentage.toFixed(1)}%
                </span>
                <Progress 
                  value={overallMetrics.progressPercentage} 
                  className="flex-1 h-2"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-sm font-medium text-gray-600">Total Leads</div>
              <div className="flex items-center space-x-2">
                <Users className="h-5 w-5 text-gray-500" />
                <span className="text-2xl font-bold text-gray-900">
                  {formatNumber(overallMetrics.totalLeads)}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-sm font-medium text-gray-600">Next Execution</div>
              <div className="flex items-center space-x-2">
                <Clock className="h-5 w-5 text-gray-500" />
                <span className="text-sm font-medium text-gray-900">
                  {new Date(data.nextExecutionTime).toLocaleTimeString()}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Key Performance Metrics */}
      <div className="grid gap-6 md:grid-cols-4">
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center space-x-2">
              <Target className="h-4 w-4" />
              <span>Overall Reply Rate</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600 mb-2">
              {formatPercentage(overallMetrics.overallReplyRate)}
            </div>
            <div className="flex items-center space-x-2 text-sm">
              {getTrendIcon(overallMetrics.overallReplyRate, previousWeekData.overallReplyRate)}
              <span className={getTrendColor(overallMetrics.overallReplyRate, previousWeekData.overallReplyRate)}>
                {overallMetrics.overallReplyRate > previousWeekData.overallReplyRate ? '+' : ''}
                {(overallMetrics.overallReplyRate - previousWeekData.overallReplyRate).toFixed(1)}%
              </span>
              <span className="text-gray-500">vs last week</span>
            </div>
            <div className="text-xs text-gray-500 mt-2">
              {formatNumber(overallMetrics.totalReplies)} replies from {formatNumber(overallMetrics.totalOutreach)} outreach
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center space-x-2">
              <Eye className="h-4 w-4" />
              <span>Open Rate</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600 mb-2">
              {formatPercentage(overallMetrics.openRate)}
            </div>
            <div className="text-sm text-gray-600 mb-2">
              {formatNumber(overallMetrics.emailsOpened)} of {formatNumber(overallMetrics.emailsDelivered)} delivered
            </div>
            <Progress 
              value={overallMetrics.openRate} 
              className="h-2"
            />
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center space-x-2">
              <MousePointer className="h-4 w-4" />
              <span>Click Rate</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-600 mb-2">
              {formatPercentage(overallMetrics.clickRate)}
            </div>
            <div className="text-sm text-gray-600 mb-2">
              {formatNumber(overallMetrics.emailsClicked)} clicks
            </div>
            <Progress 
              value={overallMetrics.clickRate} 
              className="h-2"
            />
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center space-x-2">
              <Zap className="h-4 w-4" />
              <span>Delivery Rate</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-600 mb-2">
              {formatPercentage(overallMetrics.deliveryRate)}
            </div>
            <div className="text-sm text-gray-600 mb-2">
              {formatNumber(overallMetrics.emailsDelivered)} delivered
            </div>
            <Progress 
              value={overallMetrics.deliveryRate} 
              className="h-2"
            />
          </CardContent>
        </Card>
      </div>

      {/* Channel Performance Tabs */}
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <BarChart3 className="h-5 w-5" />
            <span>Channel Performance</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="email" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="email" className="flex items-center space-x-2">
                <Mail className="h-4 w-4" />
                <span>Email</span>
                {channels.email.enabled && (
                  <Badge variant="secondary" className="ml-1">
                    {channels.email.totalLeads}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="linkedin" className="flex items-center space-x-2">
                <MessageSquare className="h-4 w-4" />
                <span>LinkedIn</span>
                {channels.linkedin.enabled && (
                  <Badge variant="secondary" className="ml-1">
                    {channels.linkedin.totalLeads}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="sms" className="flex items-center space-x-2">
                <Smartphone className="h-4 w-4" />
                <span>SMS</span>
                {channels.sms.enabled && (
                  <Badge variant="secondary" className="ml-1">
                    {channels.sms.totalLeads}
                  </Badge>
                )}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="email" className="mt-6">
              {channels.email.enabled ? (
                <div className="space-y-6">
                  {/* Email Performance Overview */}
                  <div className="grid gap-4 md:grid-cols-4">
                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">
                        {formatNumber(channelTotals.email.totalOutreach)}
                      </div>
                      <div className="text-sm text-gray-600">Total Sent</div>
                    </div>
                    <div className="text-center p-4 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">
                        {formatPercentage(channelTotals.email.averageReplyRate)}
                      </div>
                      <div className="text-sm text-gray-600">Reply Rate</div>
                    </div>
                    <div className="text-center p-4 bg-purple-50 rounded-lg">
                      <div className="text-2xl font-bold text-purple-600">
                        {formatNumber(channelTotals.email.totalReplies)}
                      </div>
                      <div className="text-sm text-gray-600">Total Replies</div>
                    </div>
                    <div className="text-center p-4 bg-orange-50 rounded-lg">
                      <div className="text-2xl font-bold text-orange-600">
                        {formatNumber(channelTotals.email.totalSteps)}
                      </div>
                      <div className="text-sm text-gray-600">Sequence Steps</div>
                    </div>
                  </div>

                  {/* Email Sequence Steps */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Sequence Progress</h3>
                    <div className="space-y-3">
                      {channels.email.steps.map((step: any, index: number) => (
                        <div key={step.stepId} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                              <span className="text-sm font-medium text-blue-600">{index + 1}</span>
                            </div>
                            <div>
                              <div className="font-medium">{step.stepName}</div>
                              <div className="text-sm text-gray-500">
                                {step.isFollowUp ? 'Follow-up' : 'Initial'} • {step.totalLeads} leads
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-medium">{step.percentage.toFixed(1)}%</div>
                            <div className="text-sm text-gray-500">
                              {step.outreachCount} sent
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Mail className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>Email channel is not enabled for this campaign</p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="linkedin" className="mt-6">
              {channels.linkedin.enabled ? (
                <div className="space-y-6">
                  {/* LinkedIn Performance Overview */}
                  <div className="grid gap-4 md:grid-cols-4">
                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">
                        {formatNumber(channelTotals.linkedin.totalOutreach)}
                      </div>
                      <div className="text-sm text-gray-600">Total Sent</div>
                    </div>
                    <div className="text-center p-4 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">
                        {formatPercentage(channelTotals.linkedin.averageReplyRate)}
                      </div>
                      <div className="text-sm text-gray-600">Reply Rate</div>
                    </div>
                    <div className="text-center p-4 bg-purple-50 rounded-lg">
                      <div className="text-2xl font-bold text-purple-600">
                        {formatNumber(channelTotals.linkedin.totalReplies)}
                      </div>
                      <div className="text-sm text-gray-600">Total Replies</div>
                    </div>
                    <div className="text-center p-4 bg-orange-50 rounded-lg">
                      <div className="text-2xl font-bold text-orange-600">
                        {formatNumber(channelTotals.linkedin.totalSteps)}
                      </div>
                      <div className="text-sm text-gray-600">Sequence Steps</div>
                    </div>
                  </div>

                  {/* LinkedIn Sequence Steps */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Sequence Progress</h3>
                    <div className="space-y-3">
                      {channels.linkedin.steps.map((step: any, index: number) => (
                        <div key={step.stepId} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                              <span className="text-sm font-medium text-blue-600">{index + 1}</span>
                            </div>
                            <div>
                              <div className="font-medium">{step.stepName}</div>
                              <div className="text-sm text-gray-500">
                                {step.isFollowUp ? 'Follow-up' : 'Initial'} • {step.totalLeads} leads
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-medium">{step.percentage.toFixed(1)}%</div>
                            <div className="text-sm text-gray-500">
                              {step.outreachCount} sent
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <MessageSquare className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>LinkedIn channel is not enabled for this campaign</p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="sms" className="mt-6">
              {channels.sms.enabled ? (
                <div className="space-y-6">
                  {/* SMS Performance Overview */}
                  <div className="grid gap-4 md:grid-cols-4">
                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">
                        {formatNumber(channelTotals.sms.totalOutreach)}
                      </div>
                      <div className="text-sm text-gray-600">Total Sent</div>
                    </div>
                    <div className="text-center p-4 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">
                        {formatPercentage(channelTotals.sms.averageReplyRate)}
                      </div>
                      <div className="text-sm text-gray-600">Reply Rate</div>
                    </div>
                    <div className="text-center p-4 bg-purple-50 rounded-lg">
                      <div className="text-2xl font-bold text-purple-600">
                        {formatNumber(channelTotals.sms.totalReplies)}
                      </div>
                      <div className="text-sm text-gray-600">Total Replies</div>
                    </div>
                    <div className="text-center p-4 bg-orange-50 rounded-lg">
                      <div className="text-2xl font-bold text-orange-600">
                        {formatNumber(channelTotals.sms.totalSteps)}
                      </div>
                      <div className="text-sm text-gray-600">Sequence Steps</div>
                    </div>
                  </div>

                  {/* SMS Sequence Steps */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Sequence Progress</h3>
                    <div className="space-y-3">
                      {channels.sms.steps.map((step: any, index: number) => (
                        <div key={step.stepId} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                              <span className="text-sm font-medium text-blue-600">{index + 1}</span>
                            </div>
                            <div>
                              <div className="font-medium">{step.stepName}</div>
                              <div className="text-sm text-gray-500">
                                {step.isFollowUp ? 'Follow-up' : 'Initial'} • {step.totalLeads} leads
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-medium">{step.percentage.toFixed(1)}%</div>
                            <div className="text-sm text-gray-500">
                              {step.outreachCount} sent
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Smartphone className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>SMS channel is not enabled for this campaign</p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Performance Insights */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Activity className="h-5 w-5" />
              <span>Performance Insights</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <TrendingUp className="h-5 w-5 text-green-600" />
                <div>
                  <div className="font-medium text-green-800">Strong Reply Rate</div>
                  <div className="text-sm text-green-600">
                    {formatPercentage(overallMetrics.overallReplyRate)} overall reply rate
                  </div>
                </div>
              </div>
              <Badge variant="secondary" className="bg-green-100 text-green-800">
                Excellent
              </Badge>
            </div>

            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <Eye className="h-5 w-5 text-blue-600" />
                <div>
                  <div className="font-medium text-blue-800">Good Open Rate</div>
                  <div className="text-sm text-blue-600">
                    {formatPercentage(overallMetrics.openRate)} email open rate
                  </div>
                </div>
              </div>
              <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                Good
              </Badge>
            </div>

            <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <Clock className="h-5 w-5 text-orange-600" />
                <div>
                  <div className="font-medium text-orange-800">Campaign Progress</div>
                  <div className="text-sm text-orange-600">
                    {overallMetrics.progressPercentage.toFixed(1)}% complete
                  </div>
                </div>
              </div>
              <Badge variant="secondary" className="bg-orange-100 text-orange-800">
                In Progress
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="h-5 w-5" />
              <span>Campaign Timeline</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <div>
                  <div className="font-medium">Campaign Started</div>
                  <div className="text-sm text-gray-500">
                    {new Date(data.lastUpdated).toLocaleDateString()}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <div>
                  <div className="font-medium">Next Execution</div>
                  <div className="text-sm text-gray-500">
                    {new Date(data.nextExecutionTime).toLocaleString()}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                <div>
                  <div className="font-medium">Estimated Completion</div>
                  <div className="text-sm text-gray-500">
                    {data.estimatedTimeRemaining > 0 
                      ? `${Math.ceil(data.estimatedTimeRemaining / 3600)} hours remaining`
                      : 'Calculating...'
                    }
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Last Updated */}
      <div className="text-center text-sm text-gray-500 py-4">
        <div className="mb-2">
          Last updated: {new Date(data.lastUpdated).toLocaleString()}
        </div>
        {campaignData?.data?.status === CampaignStatus.RUNNING ? (
          <div className="text-green-600">
            ✅ Real-time updates active - data refreshes every 8 seconds
          </div>
        ) : (
          <div className="text-amber-600">
            ⚠️ Static data mode - campaign is {campaignData?.data?.status || 'inactive'}
            <br />
            <span className="text-xs">No API polling until campaign is running</span>
          </div>
        )}
      </div>
    </div>
  )
}
