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
} from "lucide-react"
import Link from "next/link"

// Mock campaign data
const campaignData = {
  id: 1,
  name: "Tech Startups Outreach",
  description: "Targeting early-stage tech startups for product demo",
  status: "running",
  leads: 124,
  channels: ["email", "linkedin", "sms"],
  progress: 68,
  startDate: "2023-05-15",
  endDate: "2023-07-15",
  sequencer: "High Net Worth Outreach",
}

// Channel-specific metrics
const channelMetrics = {
  email: {
    status: "active",
    leadsProcessed: 89,
    totalLeads: 124,
    progress: 72,
    totalReplies: 23,
    replyRate: 25.8,
    positiveReplies: 18,
    negativeReplies: 5,
    openRate: 67.4,
    delivered: 89,
    failed: 3,
    bounces: 2
  },
  sms: {
    status: "active",
    leadsProcessed: 67,
    totalLeads: 124,
    progress: 54,
    totalReplies: 15,
    replyRate: 22.4,
    positiveReplies: 12,
    negativeReplies: 3,
    deliveryRate: 98.5,
    delivered: 66,
    failed: 1
  },
  linkedin: {
    status: "active",
    leadsProcessed: 45,
    totalLeads: 124,
    progress: 36,
    totalReplies: 8,
    replyRate: 17.8,
    positiveReplies: 6,
    negativeReplies: 2,
    connectionRate: 73.2,
    connectionsSent: 45,
    connectionsAccepted: 33,
    profileViews: 67
  }
}

// Combined metrics for comparison
const combinedMetrics = {
  totalLeads: 124,
  totalProcessed: 201, // Sum of all channels
  overallReplyRate: 22.0, // Average across channels
  channelPerformance: {
    email: channelMetrics.email.replyRate,
    sms: channelMetrics.sms.replyRate,
    linkedin: channelMetrics.linkedin.replyRate
  }
}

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

  const handleBack = () => {
    router.push(`/campaigns/${resolvedParams.id}`)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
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

          <div className="grid gap-6 md:grid-cols-3">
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
                    <span className="text-sm text-gray-600">Open Rate</span>
                    <span className="text-sm font-semibold text-gray-900">{channelMetrics.email.openRate}%</span>
              </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-100">
                    <span className="text-sm text-gray-600">Delivered</span>
                    <span className="text-sm font-semibold text-gray-900">{channelMetrics.email.delivered}</span>
        </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-sm text-gray-600">Failed</span>
                    <span className="text-sm font-semibold text-red-600">{channelMetrics.email.failed}</span>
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
                    <span className="text-sm text-gray-600">Delivery Rate</span>
                    <span className="text-sm font-semibold text-gray-900">{channelMetrics.sms.deliveryRate}%</span>
              </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-100">
                    <span className="text-sm text-gray-600">Delivered</span>
                    <span className="text-sm font-semibold text-gray-900">{channelMetrics.sms.delivered}</span>
        </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-sm text-gray-600">Failed</span>
                    <span className="text-sm font-semibold text-red-600">{channelMetrics.sms.failed}</span>
                  </div>
                  </div>
                  </div>
                </div>

            {/* LinkedIn Channel Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow duration-300">
              <div className="h-2 bg-gradient-to-r from-purple-500 to-purple-600"></div>
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                      <MessageSquare className="h-5 w-5 text-purple-600" />
                  </div>
                <div>
                      <h3 className="text-lg font-semibold text-gray-900">LinkedIn</h3>
                      <p className="text-sm text-gray-500">Professional Network</p>
                </div>
                  </div>
                  <Badge className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(channelMetrics.linkedin.status)}`}>
                    {channelMetrics.linkedin.status}
                  </Badge>
                </div>

                {/* Progress Section */}
                <div className="space-y-4 mb-6">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">Progress</span>
                    <span className="text-lg font-bold text-purple-600">{channelMetrics.linkedin.progress}%</span>
                    </div>
                  <Progress value={channelMetrics.linkedin.progress} className="h-3 w-full" />
                  <p className="text-xs text-gray-500 text-center">
                    {channelMetrics.linkedin.leadsProcessed} of {channelMetrics.linkedin.totalLeads} leads processed
                  </p>
      </div>

                {/* Key Metrics */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-purple-50 rounded-xl p-4 text-center">
                    <div className="text-2xl font-bold text-purple-600 mb-1">{channelMetrics.linkedin.totalReplies}</div>
                    <div className="text-xs text-purple-600 font-medium">Total Replies</div>
              </div>
                  <div className="bg-blue-50 rounded-xl p-4 text-center">
                    <div className="text-2xl font-bold text-blue-600 mb-1">{channelMetrics.linkedin.replyRate}%</div>
                    <div className="text-xs text-blue-600 font-medium">Reply Rate</div>
              </div>
            </div>

                {/* Additional Metrics */}
              <div className="space-y-3">
                  <div className="flex justify-between items-center py-2 border-b border-gray-100">
                    <span className="text-sm text-gray-600">Connection Rate</span>
                    <span className="text-sm font-semibold text-gray-900">{channelMetrics.linkedin.connectionRate}%</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-100">
                    <span className="text-sm text-gray-600">Connections</span>
                    <span className="text-sm font-semibold text-gray-900">{channelMetrics.linkedin.connectionsAccepted}/{channelMetrics.linkedin.connectionsSent}</span>
                </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-sm text-gray-600">Profile Views</span>
                    <span className="text-sm font-semibold text-gray-900">{channelMetrics.linkedin.profileViews}</span>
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
