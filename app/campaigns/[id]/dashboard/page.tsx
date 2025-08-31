"use client"

import React from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ModernProgressBar } from "@/components/ui/ModernProgressBar"
import { 
  ArrowLeft,
  Mail,
  Smartphone,
  Users,
  Settings,
  Download,
  RefreshCw,
  Reply,
  CheckCircle,
  XCircle,
  Clock,
  Calendar,
  Phone,
  BarChart3,
  Activity,
  Loader2,
  Zap,
  Star,
  Rocket,
  Timer,
  Play,
  Check,
  Info
} from "lucide-react"
import { useCampaignAnalytics, useCampaignAnalyticsProgress } from "@/features/campaigns"

// Campaign Overview Card Component
const CampaignOverviewCard = ({ 
  campaignName, 
  status, 
  currentPhase, 
  overallProgress, 
  totalLeads, 
  processedLeads, 
  replyRates 
}: {
  campaignName: string
  status: string
  currentPhase: string
  overallProgress: number
  totalLeads: number
  processedLeads: number
  replyRates: { email: number; sms: number }
}) => {
  const isRunning = status === 'running' || status === 'active'
  const isCompleted = overallProgress >= 100
  
  return (
    <div className="bg-gradient-to-br from-white to-gray-50 rounded-3xl shadow-lg border border-gray-200 p-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center">
            <Rocket className="h-8 w-8 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">{campaignName}</h1>
            <div className="flex items-center space-x-3">
              <Badge 
                variant={isRunning ? "default" : isCompleted ? "secondary" : "outline"}
                className={`capitalize px-4 py-2 text-sm font-medium rounded-xl ${
                  isRunning ? 'bg-green-100 text-green-800 border-green-200' :
                  isCompleted ? 'bg-blue-100 text-blue-800 border-blue-200' :
                  'bg-gray-100 text-gray-800 border-gray-200'
                }`}
              >
                {isRunning && <Play className="h-3 w-3 mr-2 animate-pulse" />}
                {isCompleted && <Check className="h-3 w-3 mr-2" />}
                {status}
              </Badge>
              <Badge variant="outline" className="px-3 py-1 rounded-lg border-purple-200 text-purple-700 bg-purple-50">
                {currentPhase}
              </Badge>
            </div>
          </div>
        </div>
        
        {/* Animated Progress Display */}
        <div className="text-right">
          <div className="flex items-center space-x-3 mb-2">
            {isRunning && !isCompleted && (
              <div className="flex items-center space-x-2">
                <Zap className="h-5 w-5 text-yellow-500 animate-pulse" />
                <span className="text-sm text-gray-600 font-medium">Running</span>
              </div>
            )}
            {isCompleted && (
              <div className="flex items-center space-x-2">
                <Star className="h-5 w-5 text-yellow-500 animate-ping" />
                <span className="text-sm text-gray-600 font-medium">Completed</span>
              </div>
            )}
          </div>
          <div className="text-6xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            {overallProgress}%
          </div>
          <div className="text-sm text-gray-600">Overall Progress</div>
        </div>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
              <Users className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Leads</p>
              <p className="text-2xl font-bold text-gray-900">{totalLeads.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
              <CheckCircle className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Processed</p>
              <p className="text-2xl font-bold text-gray-900">{processedLeads.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
              <Reply className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Email Reply Rate</p>
              <p className="text-2xl font-bold text-gray-900">{replyRates.email}%</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
              <Phone className="h-5 w-5 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">SMS Reply Rate</p>
              <p className="text-2xl font-bold text-gray-900">{replyRates.sms}%</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Email Progress Card Component
const EmailProgressCard = ({ emailProgress }: { emailProgress: any[] }) => {
  if (!emailProgress || emailProgress.length === 0) {
    return (
      <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center space-x-3 text-blue-900">
            <Mail className="h-6 w-6" />
            <span>Email Progress</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-blue-700">
            <Info className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium">No email progress data available</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
      <CardHeader>
        <CardTitle className="flex items-center space-x-3 text-blue-900">
          <Mail className="h-6 w-6" />
          <span>Email Progress</span>
          <Badge variant="secondary" className="ml-auto bg-blue-200 text-blue-800">
            {emailProgress.length} {emailProgress.length === 1 ? 'Email' : 'Emails'}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {emailProgress.map((ep, index) => (
          <div key={ep.nodeId} className="bg-white rounded-xl p-6 border border-blue-100 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                  <span className="text-sm font-bold text-blue-600">{index + 1}</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">{ep.nodeName}</h4>
                  <p className="text-sm text-gray-600">
                    {ep.isFollowUp ? 'Follow-up' : 'Initial'} • {ep.totalLeads} leads
                  </p>
                </div>
              </div>
              <Badge 
                variant={ep.progressPercentage >= 100 ? "default" : "secondary"}
                className={`${
                  ep.progressPercentage >= 100 
                    ? 'bg-green-100 text-green-800 border-green-200' 
                    : 'bg-blue-100 text-blue-800 border-blue-200'
                }`}
              >
                {ep.progressPercentage}%
              </Badge>
            </div>

            <ModernProgressBar
              value={ep.progressPercentage}
              variant={ep.progressPercentage >= 100 ? "success" : "primary"}
              size="lg"
              showAnimation={ep.progressPercentage < 100}
              showPercentage={false}
              className="mb-4"
            />

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-lg font-bold text-blue-600">{ep.sentEmails}</div>
                <div className="text-xs text-gray-600">Sent</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-green-600">{ep.deliveredEmails}</div>
                <div className="text-xs text-gray-600">Delivered</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-purple-600">{ep.openedEmails}</div>
                <div className="text-xs text-gray-600">Opened</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-orange-600">{ep.repliesReceived}</div>
                <div className="text-xs text-gray-600">Replies</div>
              </div>
            </div>

            {ep.lastSentAt && (
              <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between text-sm text-gray-600">
                <span>Last sent: {new Date(ep.lastSentAt).toLocaleDateString()}</span>
                <span>{ep.reachedLeads}/{ep.totalLeads} leads reached</span>
              </div>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

// SMS Progress Card Component
const SMSProgressCard = ({ smsProgress }: { smsProgress: any[] }) => {
  if (!smsProgress || smsProgress.length === 0) {
    return (
      <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
        <CardHeader>
          <CardTitle className="flex items-center space-x-3 text-green-900">
            <Smartphone className="h-6 w-6" />
            <span>SMS Progress</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-green-700">
            <Info className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium">No SMS progress data available</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
      <CardHeader>
        <CardTitle className="flex items-center space-x-3 text-green-900">
          <Smartphone className="h-6 w-6" />
          <span>SMS Progress</span>
          <Badge variant="secondary" className="ml-auto bg-green-200 text-green-800">
            {smsProgress.length} {smsProgress.length === 1 ? 'Node' : 'Nodes'}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {smsProgress.map((sp, index) => (
          <div key={sp.nodeId} className="bg-white rounded-xl p-6 border border-green-100 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                  <span className="text-sm font-bold text-green-600">{index + 1}</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">{sp.nodeName}</h4>
                  <p className="text-sm text-gray-600">
                    {sp.isFollowUp ? 'Follow-up' : 'Initial'} • {sp.totalLeads} leads
                  </p>
                </div>
              </div>
              <Badge 
                variant={sp.progressPercentage >= 100 ? "default" : "secondary"}
                className={`${
                  sp.progressPercentage >= 100 
                    ? 'bg-green-100 text-green-800 border-green-200' 
                    : 'bg-green-100 text-green-800 border-green-200'
                }`}
              >
                {sp.progressPercentage}%
              </Badge>
            </div>

            <ModernProgressBar
              value={sp.progressPercentage}
              variant={sp.progressPercentage >= 100 ? "success" : "success"}
              size="lg"
              showAnimation={sp.progressPercentage < 100}
              showPercentage={false}
              className="mb-4"
            />

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-lg font-bold text-green-600">{sp.sentSMS}</div>
                <div className="text-xs text-gray-600">Sent</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-blue-600">{sp.deliveredSMS}</div>
                <div className="text-xs text-gray-600">Delivered</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-purple-600">{sp.repliesReceived}</div>
                <div className="text-xs text-gray-600">Replies</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-red-600">{sp.failedSMS}</div>
                <div className="text-xs text-gray-600">Failed</div>
              </div>
            </div>

            {sp.lastSentAt && (
              <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between text-sm text-gray-600">
                <span>Last sent: {new Date(sp.lastSentAt).toLocaleDateString()}</span>
                <span>{sp.reachedLeads}/{sp.totalLeads} leads reached</span>
              </div>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

// Timing Information Card
const TimingCard = ({ timing }: { timing: any }) => {
  if (!timing) return null

  return (
    <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
      <CardHeader>
        <CardTitle className="flex items-center space-x-3 text-purple-900">
          <Timer className="h-6 w-6" />
          <span>Campaign Timeline</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mx-auto mb-2">
              <Calendar className="h-6 w-6 text-purple-600" />
            </div>
            <p className="text-sm text-gray-600">Started</p>
            <p className="text-sm font-semibold text-gray-900">
              {timing.startedAt ? new Date(timing.startedAt).toLocaleDateString() : 'N/A'}
            </p>
          </div>

          <div className="text-center">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mx-auto mb-2">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
            <p className="text-sm text-gray-600">Completed</p>
            <p className="text-sm font-semibold text-gray-900">
              {timing.completedAt ? new Date(timing.completedAt).toLocaleDateString() : 'N/A'}
            </p>
          </div>

          <div className="text-center">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-2">
              <Activity className="h-6 w-6 text-blue-600" />
            </div>
            <p className="text-sm text-gray-600">Last Updated</p>
            <p className="text-sm font-semibold text-gray-900">
              {timing.lastUpdated ? new Date(timing.lastUpdated).toLocaleDateString() : 'N/A'}
            </p>
          </div>

          <div className="text-center">
            <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center mx-auto mb-2">
              <Clock className="h-6 w-6 text-orange-600" />
            </div>
            <p className="text-sm text-gray-600">Next Execution</p>
            <p className="text-sm font-semibold text-gray-900">
              {timing.nextExecutionTime ? new Date(timing.nextExecutionTime).toLocaleDateString() : 'N/A'}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default function CampaignDashboardPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const resolvedParams = React.use(params)

  // Campaign analytics data (fetched once)
  const { 
    data: analytics, 
    isLoading: analyticsLoading, 
    error: analyticsError 
  } = useCampaignAnalytics(resolvedParams.id, true)

  // Real-time progress updates (polling)
  const { 
    data: progress 
  } = useCampaignAnalyticsProgress(resolvedParams.id, undefined, true)

  const handleBack = () => {
    router.push(`/campaigns`)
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
    campaignName: analytics.campaignName,
    status: analytics.status,
    currentPhase: analytics.currentPhase,
    overallProgress: progress?.overallProgress || analytics.overallProgress || 0,
    totalLeads: analytics.totalLeads || 0,
    processedLeads: progress?.processedLeads || analytics.processedLeads || 0,
    replyRates: {
      email: analytics.emailProgress?.[0]?.repliesReceived && analytics.totalLeads 
        ? Math.round((analytics.emailProgress[0].repliesReceived / analytics.totalLeads) * 100) 
        : 0,
      sms: analytics.smsProgress?.[0]?.repliesReceived && analytics.totalLeads 
        ? Math.round((analytics.smsProgress[0].repliesReceived / analytics.totalLeads) * 100) 
        : 0
    }
  } : {
    campaignName: 'Campaign',
    status: 'unknown',
    currentPhase: 'N/A',
    overallProgress: 0,
    totalLeads: 0,
    processedLeads: 0,
    replyRates: { email: 0, sms: 0 }
  }

  // Process progress data
  const emailProgress = analytics?.emailProgress?.map(ep => ({
    nodeId: ep.nodeId,
    nodeName: ep.nodeName,
    totalLeads: ep.totalLeads,
    reachedLeads: ep.reachedLeads,
    progressPercentage: ep.progressPercentage,
    sentEmails: ep.sentEmails,
    failedEmails: ep.failedEmails,
    deliveredEmails: ep.deliveredEmails,
    openedEmails: ep.openedEmails,
    clickedEmails: ep.clickedEmails,
    repliesReceived: ep.repliesReceived,
    isFollowUp: ep.isFollowUp,
    lastSentAt: ep.lastSentAt
  })) || []

  const smsProgress = analytics?.smsProgress?.map(sp => ({
    nodeId: sp.nodeId,
    nodeName: sp.nodeName,
    totalLeads: sp.totalLeads,
    reachedLeads: sp.reachedLeads,
    progressPercentage: sp.progressPercentage,
    sentSMS: sp.sentSMS,
    failedSMS: sp.failedSMS,
    deliveredSMS: sp.deliveredSMS,
    repliesReceived: sp.repliesReceived,
    isFollowUp: sp.isFollowUp,
    lastSentAt: sp.lastSentAt
  })) || []

  const timing = analytics?.timing ? {
    startedAt: analytics.timing.startedAt,
    completedAt: analytics.timing.completedAt,
    lastUpdated: analytics.timing.lastUpdated,
    nextExecutionTime: analytics.timing.nextExecutionTime
  } : null

  return (
    <div className="min-h-screen p-2">
      <div className="w-[100%] mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Button variant="outline" size="sm" onClick={handleBack} className="rounded-xl">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Campaign
          </Button>
          {/* <div className="flex items-center space-x-4">
            <Button variant="outline" size="sm" className="rounded-xl">
              <Settings className="h-4 w-4 mr-2" />
              Edit Campaign
            </Button>
            <Button variant="outline" size="sm" className="rounded-xl">
              <Download className="h-4 w-4 mr-2" />
              Export Report
            </Button>
          </div> */}
        </div>

        {/* Campaign Overview */}
        <CampaignOverviewCard {...campaignData} />

        {/* Progress Details */}
        <div className="flex flex-col gap-8">
          { emailProgress.length > 0 && <EmailProgressCard emailProgress={emailProgress} /> }
          { smsProgress.length > 0 && <SMSProgressCard smsProgress={smsProgress} /> }
        </div>

        {/* Timing Information */}
        {timing && <TimingCard timing={timing} />}

        {/* Quick Actions */}
        {/* <Card className="bg-white border-gray-200">
          <CardHeader>
            <CardTitle className="flex items-center space-x-3">
              <BarChart3 className="h-6 w-6 text-gray-600" />
              <span>Quick Actions</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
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
          </CardContent>
        </Card> */}
      </div>
    </div>
  )
}
