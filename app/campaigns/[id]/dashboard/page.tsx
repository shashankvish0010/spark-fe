"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useDropzone } from "react-dropzone"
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
  Upload,
  FileText,
  Plus,
  BarChart3,
  Target,
  Activity,
  Loader2,
} from "lucide-react"
import Link from "next/link"
import { useCampaignAnalytics, useCampaignAnalyticsProgress } from "@/features/campaigns"

export default function CampaignDashboardPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const resolvedParams = React.use(params)
  const [activeTab, setActiveTab] = useState("overview")
  const [selectedNode, setSelectedNode] = useState<any>(null)
  const [selectedConnection, setSelectedConnection] = useState<any>(null)
  const [isNodeDialogOpen, setIsNodeDialogOpen] = useState(false)
  const [isConnectionDialogOpen, setIsConnectionDialogOpen] = useState(false)
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false)
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [uploadProgress, setUploadProgress] = useState(0)

  // Campaign analytics hooks
  const { 
    data: analytics, 
    isLoading: analyticsLoading, 
    error: analyticsError 
  } = useCampaignAnalytics(resolvedParams.id, true)

  // Real-time progress updates
  const { 
    data: overallProgress 
  } = useCampaignAnalyticsProgress(resolvedParams.id, undefined, true)

  // Email-specific progress
  const { 
    data: emailProgress 
  } = useCampaignAnalyticsProgress(resolvedParams.id, { channelType: 'email' }, true)

  // SMS-specific progress
  const { 
    data: smsProgress 
  } = useCampaignAnalyticsProgress(resolvedParams.id, { channelType: 'sms' }, true)

  const handleBack = () => {
    router.push(`/campaigns/${resolvedParams.id}`)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
      case 'running':
        return 'bg-green-100 text-green-800'
      case 'paused':
        return 'bg-yellow-100 text-yellow-800'
      case 'completed':
        return 'bg-blue-100 text-blue-800'
      case 'draft':
        return 'bg-gray-100 text-gray-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getChannelIcon = (channel: string) => {
    switch (channel) {
      case 'email':
        return <Mail className="h-4 w-4" />
      case 'sms':
        return <Smartphone className="h-4 w-4" />
      case 'linkedin':
        return <MessageSquare className="h-4 w-4" />
      default:
        return <MessageSquare className="h-4 w-4" />
    }
  }

  const getChannelColor = (channel: string) => {
    switch (channel) {
      case 'email':
        return 'border-blue-200 text-blue-700 bg-blue-50'
      case 'sms':
        return 'border-green-200 text-green-700 bg-green-50'
      case 'linkedin':
        return 'border-purple-200 text-purple-700 bg-purple-50'
      default:
        return 'border-gray-200 text-gray-700 bg-gray-50'
    }
  }

  const getChannelName = (channel: string) => {
    switch (channel) {
      case 'email':
        return 'Email'
      case 'sms':
        return 'SMS'
      case 'linkedin':
        return 'LinkedIn'
      default:
        return channel
    }
  }

  // Loading state
  if (analyticsLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
        <div className="max-w-7xl mx-auto flex items-center justify-center h-96">
          <div className="text-center">
            <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto mb-4" />
            <p className="text-lg text-gray-600">Loading campaign analytics...</p>
          </div>
        </div>
      </div>
    )
  }

  // Error state
  if (analyticsError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center">
            <XCircle className="h-12 w-12 text-red-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-red-900 mb-2">Error Loading Analytics</h2>
            <p className="text-red-700 mb-4">
              {analyticsError.message || 'Failed to load campaign analytics'}
            </p>
            <Button onClick={() => window.location.reload()} variant="outline">
              <RefreshCw className="h-4 w-4 mr-2" />
              Retry
            </Button>
          </div>
        </div>
      </div>
    )
  }

  // Use real data or fallback to empty state
  const campaignData = analytics ? {
    id: analytics.campaignId,
    name: analytics.campaignName,
    description: `Campaign ${analytics.currentPhase}`,
    status: analytics.status,
    leads: analytics.totalLeads,
    channels: ['email', 'sms'], // Based on available progress data
    progress: analytics.overallProgress,
    startDate: analytics.timing?.startedAt ? new Date(analytics.timing.startedAt).toLocaleDateString() : 'N/A',
    endDate: analytics.timing?.completedAt ? new Date(analytics.timing.completedAt).toLocaleDateString() : 'N/A',
    sequencer: analytics.currentPhase,
  } : {
    id: resolvedParams.id,
    name: 'Campaign',
    description: 'No data available',
    status: 'unknown',
    leads: 0,
    channels: [],
    progress: 0,
    startDate: 'N/A',
    endDate: 'N/A',
    sequencer: 'N/A',
  }

  // Channel metrics from real data
  const channelMetrics = {
    email: {
      status: analytics?.status || 'unknown',
      leadsProcessed: emailProgress?.reachedLeads || 0,
      totalLeads: analytics?.totalLeads || 0,
      progress: emailProgress?.progressPercentage || 0,
      totalReplies: emailProgress?.repliesReceived || 0,
      replyRate: analytics?.totalLeads ? ((emailProgress?.repliesReceived || 0) / analytics.totalLeads * 100).toFixed(1) : 0,
      positiveReplies: 0, // Not available in current API
      negativeReplies: 0, // Not available in current API
      openRate: 0, // Not available in current API
      delivered: emailProgress?.sentEmails || 0,
      failed: 0, // Not available in current API
      bounces: 0 // Not available in current API
    },
    sms: {
      status: analytics?.status || 'unknown',
      leadsProcessed: smsProgress?.reachedLeads || 0,
      totalLeads: analytics?.totalLeads || 0,
      progress: smsProgress?.progressPercentage || 0,
      totalReplies: smsProgress?.repliesReceived || 0,
      replyRate: analytics?.totalLeads ? ((smsProgress?.repliesReceived || 0) / analytics.totalLeads * 100).toFixed(1) : 0,
      positiveReplies: 0, // Not available in current API
      negativeReplies: 0, // Not available in current API
      deliveryRate: 98.5, // Not available in current API
      delivered: smsProgress?.sentSMS || 0,
      failed: 0 // Not available in current API
    }
  }

  // Combined metrics for comparison
  const combinedMetrics = {
    totalLeads: analytics?.totalLeads || 0,
    totalProcessed: (emailProgress?.reachedLeads || 0) + (smsProgress?.reachedLeads || 0),
    overallReplyRate: analytics?.totalLeads ? 
      (((emailProgress?.repliesReceived || 0) + (smsProgress?.repliesReceived || 0)) / analytics.totalLeads * 100).toFixed(1) : 0,
    channelPerformance: {
      email: parseFloat(channelMetrics.email.replyRate.toString()),
      sms: parseFloat(channelMetrics.sms.replyRate.toString()),
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <Button variant="outline" size="sm" onClick={handleBack} className="rounded-xl">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Campaign
              </Button>
              <div>
                <h1 className="text-4xl font-bold text-gray-900 mb-2">{campaignData.name}</h1>
                <p className="text-lg text-gray-600">{campaignData.description}</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Badge 
                variant={campaignData.status === "running" ? "default" : "secondary"} 
                className="capitalize px-4 py-2 text-sm font-medium rounded-xl"
              >
                {campaignData.status}
              </Badge>
              <Button variant="outline" size="sm" className="rounded-xl">
                <Settings className="h-4 w-4 mr-2" />
                Edit Campaign
              </Button>
            </div>
          </div>
        </div>

        {/* Campaign Overview */}
        <div className="grid gap-6 md:grid-cols-4">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 text-center">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Badge variant="outline" className="border-blue-200 text-blue-700 bg-blue-50 px-3 py-1 rounded-lg">
                {campaignData.status}
              </Badge>
            </div>
            <h3 className="text-sm font-medium text-gray-600 mb-2">Campaign Status</h3>
            <p className="text-2xl font-bold text-gray-900">{campaignData.status}</p>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 text-center">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mx-auto mb-4">
              <div className="text-2xl font-bold text-green-600">{campaignData.progress}%</div>
            </div>
            <h3 className="text-sm font-medium text-gray-600 mb-2">Overall Progress</h3>
            <Progress value={campaignData.progress} className="h-3 w-full" />
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 text-center">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Users className="h-6 w-6 text-purple-600" />
            </div>
            <h3 className="text-sm font-medium text-gray-600 mb-2">Total Leads</h3>
            <p className="text-2xl font-bold text-gray-900">{campaignData.leads}</p>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 text-center">
            <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center mx-auto mb-4">
              <div className="flex space-x-1">
                {campaignData.channels.map((channel) => (
                  <div key={channel} className="w-2 h-2 rounded-full bg-orange-500"></div>
                ))}
              </div>
            </div>
            <h3 className="text-sm font-medium text-gray-600 mb-2">Active Channels</h3>
            <div className="flex justify-center space-x-2">
              {campaignData.channels.map((channel) => (
                <Badge key={channel} variant="outline" className={getChannelColor(channel)}>
                  {getChannelIcon(channel)}
                  <span className="ml-1 capitalize text-xs">{getChannelName(channel)}</span>
                </Badge>
              ))}
            </div>
          </div>
        </div>

        {/* Channel Performance Cards */}
        <div className="space-y-6">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
              <BarChart3 className="h-5 w-5 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Channel Performance</h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Email Channel Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow duration-300">
              <div className="h-2 bg-gradient-to-r from-blue-500 to-blue-600"></div>
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                      <Mail className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">Email</h3>
                      <p className="text-sm text-gray-500">Primary Channel</p>
                    </div>
                  </div>
                  <Badge className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(channelMetrics.email.status)}`}>
                    {channelMetrics.email.status}
                  </Badge>
                </div>

                {/* Progress Section */}
                <div className="space-y-4 mb-6">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">Progress</span>
                    <span className="text-lg font-bold text-blue-600">{channelMetrics.email.progress}%</span>
                  </div>
                  <Progress value={channelMetrics.email.progress} className="h-3 w-full" />
                  <p className="text-xs text-gray-500 text-center">
                    {channelMetrics.email.leadsProcessed} of {channelMetrics.email.totalLeads} leads processed
                  </p>
                </div>

                {/* Key Metrics */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-blue-50 rounded-xl p-4 text-center">
                    <div className="text-2xl font-bold text-blue-600 mb-1">{channelMetrics.email.totalReplies}</div>
                    <div className="text-xs text-blue-600 font-medium">Total Replies</div>
                  </div>
                  <div className="bg-green-50 rounded-xl p-4 text-center">
                    <div className="text-2xl font-bold text-green-600 mb-1">{channelMetrics.email.replyRate}%</div>
                    <div className="text-xs text-green-600 font-medium">Reply Rate</div>
                  </div>
                </div>

                {/* Additional Metrics */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center py-2 border-b border-gray-100">
                    <span className="text-sm text-gray-600">Sent Emails</span>
                    <span className="text-sm font-semibold text-gray-900">{channelMetrics.email.delivered}</span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-sm text-gray-600">Replies</span>
                    <span className="text-sm font-semibold text-gray-900">{channelMetrics.email.totalReplies}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* SMS Channel Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow duration-300">
              <div className="h-2 bg-gradient-to-r from-green-500 to-green-600"></div>
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                      <Smartphone className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">SMS</h3>
                      <p className="text-sm text-gray-500">Mobile Channel</p>
                    </div>
                  </div>
                  <Badge className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(channelMetrics.sms.status)}`}>
                    {channelMetrics.sms.status}
                  </Badge>
                </div>

                {/* Progress Section */}
                <div className="space-y-4 mb-6">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">Progress</span>
                    <span className="text-lg font-bold text-green-600">{channelMetrics.sms.progress}%</span>
                  </div>
                  <Progress value={channelMetrics.sms.progress} className="h-3 w-full" />
                  <p className="text-xs text-gray-500 text-center">
                    {channelMetrics.sms.leadsProcessed} of {channelMetrics.sms.totalLeads} leads processed
                  </p>
                </div>

                {/* Key Metrics */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-green-50 rounded-xl p-4 text-center">
                    <div className="text-2xl font-bold text-green-600 mb-1">{channelMetrics.sms.totalReplies}</div>
                    <div className="text-xs text-green-600 font-medium">Total Replies</div>
                  </div>
                  <div className="bg-blue-50 rounded-xl p-4 text-center">
                    <div className="text-2xl font-bold text-blue-600 mb-1">{channelMetrics.sms.replyRate}%</div>
                    <div className="text-xs text-blue-600 font-medium">Reply Rate</div>
                  </div>
                </div>

                {/* Additional Metrics */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center py-2 border-b border-gray-100">
                    <span className="text-sm text-gray-600">Sent SMS</span>
                    <span className="text-sm font-semibold text-gray-900">{channelMetrics.sms.delivered}</span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-sm text-gray-600">Replies</span>
                    <span className="text-sm font-semibold text-gray-900">{channelMetrics.sms.totalReplies}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Channel Performance Comparison */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
          <div className="flex items-center space-x-3 mb-8">
            <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-red-600 rounded-xl flex items-center justify-center">
              <Target className="h-5 w-5 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Channel Performance Comparison</h2>
              <p className="text-gray-600">Reply rate comparison across all channels</p>
            </div>
          </div>
          
          <div className="space-y-6">
            {Object.entries(combinedMetrics.channelPerformance).map(([channel, rate]) => (
              <div key={channel} className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                      channel === 'email' ? 'bg-blue-100' : 
                      channel === 'sms' ? 'bg-green-100' : 'bg-purple-100'
                    }`}>
                      {getChannelIcon(channel)}
                    </div>
                    <span className="font-semibold text-gray-900 capitalize">{getChannelName(channel)}</span>
                  </div>
                  <span className="text-xl font-bold text-gray-900">{rate}%</span>
                </div>
                <Progress 
                  value={rate} 
                  className="h-3 w-full" 
                  style={{
                    '--progress-color': channel === 'email' ? '#3B82F6' : 
                                       channel === 'sms' ? '#10B981' : '#8B5CF6'
                  } as React.CSSProperties}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Real-time Progress Updates */}
        {analytics && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
                <Activity className="h-5 w-5 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Real-time Progress</h2>
                <p className="text-gray-600">Live updates from campaign execution</p>
              </div>
            </div>
            
            <div className="grid gap-6 md:grid-cols-3">
              <div className="bg-indigo-50 rounded-xl p-6 text-center">
                <div className="text-3xl font-bold text-indigo-600 mb-2">
                  {overallProgress?.overallProgress || analytics.overallProgress}%
                </div>
                <div className="text-sm text-indigo-600 font-medium">Overall Progress</div>
                <div className="text-xs text-indigo-500 mt-1">Real-time updates</div>
              </div>
              
              <div className="bg-green-50 rounded-xl p-6 text-center">
                <div className="text-3xl font-bold text-green-600 mb-2">
                  {analytics.processedLeads}
                </div>
                <div className="text-sm text-green-600 font-medium">Processed Leads</div>
                <div className="text-xs text-green-500 mt-1">Out of {analytics.totalLeads}</div>
              </div>
              
              <div className="bg-blue-50 rounded-xl p-6 text-center">
                <div className="text-3xl font-bold text-blue-600 mb-2">
                  {analytics.totalNodes}
                </div>
                <div className="text-sm text-blue-600 font-medium">Total Nodes</div>
                <div className="text-xs text-blue-500 mt-1">Campaign sequence</div>
              </div>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Quick Actions</h2>
          <div className="grid gap-6 md:grid-cols-3">
            <Button variant="outline" className="h-24 flex-col space-y-3 rounded-xl border-2 border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-all duration-200">
              <Users className="h-8 w-8 text-blue-600" />
              <span className="font-medium">View All Leads</span>
            </Button>
            <Button variant="outline" className="h-24 flex-col space-y-3 rounded-xl border-2 border-gray-200 hover:border-green-300 hover:bg-green-50 transition-all duration-200">
              <Activity className="h-8 w-8 text-green-600" />
              <span className="font-medium">Detailed Analytics</span>
            </Button>
            <Button variant="outline" className="h-24 flex-col space-y-3 rounded-xl border-2 border-gray-200 hover:border-purple-300 hover:bg-purple-50 transition-all duration-200">
              <Download className="h-8 w-8 text-purple-600" />
              <span className="font-medium">Export Report</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
