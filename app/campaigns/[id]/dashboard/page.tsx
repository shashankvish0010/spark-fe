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
  MessageSquare,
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
  Info,
  Sparkles
} from "lucide-react"
import { CampaignStatus, useCampaign, useCampaignChannelsProgress, useCampaignAnalyticsProgress } from "@/features/campaigns"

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
  replyRates: { email: number; sms: number, emailReplies: number, smsReplies: number, totalReplies: number, uniqueRepliers: number, emailReplyRate: number, smsReplyRate: number, overallReplyRate: number }
}) => {
  const isRunning = status === 'running' || status === 'active'
  const isCompleted = overallProgress >= 100
  
  return (
    <div className="bg-gradient-to-br from-white to-gray-50 rounded-3xl shadow-lg border border-gray-200 p-4">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 bg-gradient-to-br from-yellow-500 to-yellow-700 rounded-xl flex items-center justify-center">
            <Zap className="w-8 h-8 text-white animate-pulse"/>
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 mb-2">{campaignName}</h1>
            <div className="flex items-center space-x-3">
              <Badge 
                variant={isRunning ? "default" : isCompleted ? "secondary" : "outline"}
                className={`capitalize px-3 py-1 text-xs font-medium rounded-md ${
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
          <div className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            {overallProgress ?? 0}%
          </div>
          {isRunning && !isCompleted && <div className="text-xs text-gray-600">Overall Progress</div>}
          <div className="flex items-center space-x-3 mb-2">
            {isRunning && !isCompleted && (
              <div className="flex items-center space-x-2">
                <Zap className="h-5 w-5 text-yellow-500 animate-pulse" />
                <span className="text-sm text-gray-600 font-medium">Running</span>
              </div>
            )}
            {isCompleted && (
              <div className="flex items-center space-x-2">
                <Star className="h-3 w-3 text-yellow-500 animate-ping" />
                <span className="text-sm text-gray-600 font-medium">Completed</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
              <Users className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Leads</p>
              <p className="text-2xl font-bold text-gray-900">{totalLeads?.toLocaleString() ?? 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
              <CheckCircle className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Processed</p>
              <p className="text-2xl font-bold text-gray-900">{processedLeads?.toLocaleString() ?? 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
              <Reply className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Email Reply Rate</p>
              <p className="text-2xl font-bold text-gray-900">{(replyRates?.emailReplyRate).toFixed(2) ?? 0}%</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
              <Phone className="h-5 w-5 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">SMS Reply Rate</p>
              <p className="text-2xl font-bold text-gray-900">{(replyRates?.smsReplyRate).toFixed(2) ?? 0}%</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Email Progress Card Component
const EmailProgressCard = ({ emailProgress, replyRates }: { emailProgress: any[], replyRates: { email: number; sms: number, emailReplies: number, smsReplies: number, totalReplies: number, uniqueRepliers: number, emailReplyRate: number, smsReplyRate: number, overallReplyRate: number } }) => {
  if (!emailProgress || emailProgress.length === 0) {
    return (
      <div className="bg-gradient-to-br from-blue-50 via-white to-blue-50 rounded-3xl shadow-xl border border-blue-200/50 overflow-hidden">
          <div className="flex items-center mb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-700 rounded-2xl flex items-center justify-center shadow-lg">
              <Mail className="h-8 w-8 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Email Progress</h2>
              <p className="text-gray-600">Track your email campaign performance</p>
            </div>
          </div>
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Info className="h-12 w-12 text-blue-500" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Email Data Available</h3>
            <p className="text-gray-600">Email progress will appear here once your campaign starts</p>
          </div>
        </div>
    )
  }

  const totalSent = emailProgress.reduce((sum, ep) => sum + (ep.sentEmails || 0), 0)
  const totalDelivered = emailProgress.reduce((sum, ep) => sum + (ep.deliveredEmails || 0), 0)
  const totalReplies = replyRates.emailReplies
  const deliveryRate = totalSent > 0 ? ((totalSent / totalSent) * 100).toFixed(1) : 0
  const replyRate = replyRates.emailReplyRate

  return (
    <div className="bg-gradient-to-br from-blue-50 via-white to-blue-50 rounded-3xl shadow-xl border border-blue-200/50 overflow-hidden">
      {/* Header */}
      <div className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-700 rounded-2xl flex items-center justify-center shadow-lg">
              <Mail className="h-8 w-8 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Email Progress</h2>
              <p className="text-gray-600">Track your email campaign performance</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <Badge className="bg-blue-100 text-blue-800 border-blue-200 px-2 py-1 text-xs font-medium">
            {emailProgress.length} {emailProgress.length === 1 ? 'Email' : 'Emails'}
          </Badge>
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-4 gap-6 mt-8">
          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 border border-blue-100 shadow-sm hover:shadow-md transition-all duration-300">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                <Mail className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Sent</p>
                <p className="text-2xl font-bold text-gray-900">{totalSent.toLocaleString()}</p>
              </div>
            </div>
          </div>
          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 border border-green-100 shadow-sm hover:shadow-md transition-all duration-300">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                <CheckCircle className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Delivered</p>
                <p className="text-2xl font-bold text-gray-900">{totalSent.toLocaleString()}</p>
              </div>
            </div>
          </div>
                     <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 border border-purple-100 shadow-sm hover:shadow-md transition-all duration-300">
             <div className="flex items-center space-x-3">
               <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                 <Reply className="h-5 w-5 text-purple-600" />
               </div>
               <div>
                 <p className="text-sm text-gray-600">Replies</p>
                 <p className="text-2xl font-bold text-gray-900">{totalReplies}</p>
               </div>
             </div>
           </div>
                     <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 border border-orange-100 shadow-sm hover:shadow-md transition-all duration-300">
             <div className="flex items-center space-x-3">
               <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
                 <BarChart3 className="h-5 w-5 text-orange-600" />
               </div>
               <div>
                 <p className="text-sm text-gray-600">Reply Rate</p>
                 <p className="text-2xl font-bold text-gray-900">{replyRate.toFixed(2)}%</p>
               </div>
             </div>
           </div>
        </div>
      </div>

      {/* Email Nodes */}
      <div className="flex flex-col gap-5 px-4 mb-4">
        {emailProgress.map((ep, index) => (
          <div key={index} className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 border border-blue-100 shadow-sm hover:shadow-lg transition-all duration-300 group">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <span className="text-sm font-bold text-white">{index + 1}</span>
                  </div>
                  {ep.progressPercentage >= 100 && (
                    <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                      <Check className="h-3 w-3 text-white" />
                    </div>
                  )}
                </div>
                <div>
                  <h4 className="text-base font-semibold text-gray-900 group-hover:text-blue-700 transition-colors duration-300">{ep.nodeName}</h4>
                  <div className="flex items-center space-x-3 mt-1">
                    <Badge 
                      variant="outline" 
                      className={`text-xs px-2 py-1 ${
                        ep.isFollowUp 
                          ? 'bg-purple-50 text-purple-700 border-purple-200' 
                          : 'bg-blue-50 text-blue-700 border-blue-200'
                      }`}
                    >
                      {ep.isFollowUp ? 'Follow-up' : 'Initial'}
                    </Badge>
                    <span className="text-sm text-gray-600">•</span>
                    <span className="text-sm text-gray-600">{ep.totalLeads} leads</span>
                  </div>
                </div>
              </div>
              <div className="text-right flex gap-2 items-center">
              <div className="bg-gray-50 rounded-xl p-2 text-center hover:bg-gray-100 transition-colors duration-300">
                <div className="text-xl font-bold text-blue-600 mb-1">{ep.sentEmails ?? 0}</div>
                <div className="text-xs text-gray-600 font-medium">Sent</div>
              </div>
              {/* <div className="bg-gray-50 rounded-xl p-2 text-center hover:bg-gray-100 transition-colors duration-300">
                <div className="text-xl font-bold text-green-600 mb-1">{ep.deliveredEmails ?? 0}</div>
                <div className="text-xs text-gray-600 font-medium">Delivered</div>
              </div> */}
              <div>
                <div className={`text-2xl font-bold ${
                  ep.progressPercentage >= 100 ? 'text-green-600' : 'text-blue-600'
                }`}>
                  {ep.progressPercentage ?? 0}%
                </div>
                <div className="text-xs text-gray-600">Complete</div>
                </div>
              </div>
            </div>

            <ModernProgressBar
              value={ep.progressPercentage ?? 0}
              variant={ep.progressPercentage >= 100 ? "success" : "primary"}
              size="md"
              showAnimation={ep.progressPercentage < 100}
              showPercentage={false}
              className="mb-6"
            />

            {ep.lastSentAt && (
              <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-sm">
                <div className="flex items-center space-x-2 text-gray-600">
                  <Clock className="h-4 w-4" />
                  <span>Last sent: {new Date(ep.lastSentAt).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center space-x-2 text-gray-600">
                  <Users className="h-4 w-4" />
                <span>{ep.reachedLeads ?? 0}/{ep.totalLeads ?? 0} leads reached</span>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

// SMS Progress Card Component
const SMSProgressCard = ({ smsProgress, replyRates }: { smsProgress: any[], replyRates: { email: number; sms: number, emailReplies: number, smsReplies: number, totalReplies: number, uniqueRepliers: number, emailReplyRate: number, smsReplyRate: number, overallReplyRate: number } }) => {
  if (!smsProgress || smsProgress.length === 0) {
    return (
      <div className="bg-gradient-to-br from-green-50 via-white to-green-50 rounded-3xl shadow-xl border border-green-200/50 overflow-hidden">
        <div className="p-4">
          <div className="flex items-center space-x-4 mb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-700 rounded-2xl flex items-center justify-center shadow-lg">
              <Smartphone className="h-8 w-8 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">SMS Progress</h2>
              <p className="text-gray-600">Track your SMS campaign performance</p>
            </div>
          </div>
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Info className="h-12 w-12 text-green-500" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No SMS Data Available</h3>
            <p className="text-gray-600">SMS progress will appear here once your campaign starts</p>
          </div>
        </div>
      </div>
    )
  }

  const totalSent = smsProgress.reduce((sum, sp) => sum + (sp.sentSMS || 0), 0)
  const totalDelivered = smsProgress.reduce((sum, sp) => sum + (sp.deliveredSMS || 0), 0)
  const totalReplies = replyRates.smsReplies
  const deliveryRate = totalSent > 0 ? ((totalSent / totalSent) * 100).toFixed(1) : 0
  const replyRate = replyRates.smsReplyRate

  return (
    <div className="bg-gradient-to-br from-green-50 via-white to-green-50 rounded-3xl shadow-xl border border-green-200/50 overflow-hidden">
      {/* Header */}
      <div className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-700 rounded-2xl flex items-center justify-center shadow-lg">
              <Smartphone className="h-8 w-8 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">SMS Progress</h2>
              <p className="text-gray-600">Track your SMS campaign performance</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <Badge className="bg-green-100 text-green-800 border-green-200 px-4 py-2 text-sm font-medium">
            {smsProgress.length} {smsProgress.length === 1 ? 'Node' : 'Nodes'}
          </Badge>
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-4 gap-6 mt-8">
          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 border border-green-100 shadow-sm hover:shadow-md transition-all duration-300">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                <Smartphone className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Sent</p>
                <p className="text-2xl font-bold text-gray-900">{totalSent.toLocaleString()}</p>
              </div>
            </div>
          </div>
          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 border border-blue-100 shadow-sm hover:shadow-md transition-all duration-300">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                <CheckCircle className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Delivered</p>
                <p className="text-2xl font-bold text-gray-900">{totalSent.toLocaleString()}</p>
              </div>
            </div>
          </div>
          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 border border-purple-100 shadow-sm hover:shadow-md transition-all duration-300">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                <Reply className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Replies</p>
                <p className="text-2xl font-bold text-gray-900">{totalReplies.toLocaleString()}</p>
              </div>
            </div>
          </div>
          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 border border-orange-100 shadow-sm hover:shadow-md transition-all duration-300">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
                <BarChart3 className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Reply Rate</p>
                <p className="text-2xl font-bold text-gray-900">{replyRate}%</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SMS Nodes */}
      <div className="flex flex-col gap-4 px-4 mb-4 space-y-6">
        {smsProgress.map((sp, index) => (
          <div key={index} className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 border border-green-100 shadow-sm hover:shadow-lg transition-all duration-300 group">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-700 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <span className="text-sm font-bold text-white">{index + 1}</span>
                  </div>
                  {sp.progressPercentage >= 100 && (
                    <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                      <Check className="h-3 w-3 text-white" />
                    </div>
                  )}
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 group-hover:text-green-700 transition-colors duration-300">{sp.nodeName}</h4>
                  <div className="flex items-center space-x-3 mt-1">
                    <Badge 
                      variant="outline" 
                      className={`text-xs px-2 py-1 ${
                        sp.isFollowUp 
                          ? 'bg-purple-50 text-purple-700 border-purple-200' 
                          : 'bg-green-50 text-green-700 border-green-200'
                      }`}
                    >
                      {sp.isFollowUp ? 'Follow-up' : 'Initial'}
                    </Badge>
                    <span className="text-sm text-gray-600">•</span>
                    <span className="text-sm text-gray-600">{sp.totalLeads} leads</span>
                  </div>
                </div>
              </div>
              <div className="text-right flex gap-2 items-center">
                <div className="bg-gray-50 rounded-xl p-4 text-center hover:bg-gray-100 transition-colors duration-300">
                  <div className="text-xl font-bold text-green-600 mb-1">{sp.sentSMS ?? 0}</div>
                  <div className="text-xs text-gray-600 font-medium">Sent</div>
                </div>
                {/* <div className="bg-gray-50 rounded-xl p-2 text-center hover:bg-gray-100 transition-colors duration-300">
                  <div className="text-xl font-bold text-blue-600 mb-1">{sp.deliveredSMS ?? 0}</div>
                  <div className="text-xs text-gray-600 font-medium">Delivered</div>
                </div> */}
                <div>
                  <div className={`text-3xl font-bold ${
                    sp.progressPercentage >= 100 ? 'text-green-600' : 'text-green-600'
                  }`}>
                {sp.progressPercentage ?? 0}%
                  </div>
                  <div className="text-sm text-gray-600">Complete</div>
                </div>
              </div>
            </div>

            <ModernProgressBar
              value={sp.progressPercentage ?? 0}
              variant={sp.progressPercentage >= 100 ? "success" : "success"}
              size="lg"
              showAnimation={sp.progressPercentage < 100}
              showPercentage={false}
              className="mb-6"
            />


            {sp.lastSentAt && (
              <div className="pt-4 border-t border-gray-100 flex items-center justify-between text-sm">
                <div className="flex items-center space-x-2 text-gray-600">
                  <Clock className="h-4 w-4" />
                  <span>Last sent: {new Date(sp.lastSentAt).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center space-x-2 text-gray-600">
                  <Users className="h-4 w-4" />
                <span>{sp.reachedLeads ?? 0}/{sp.totalLeads ?? 0} leads reached</span>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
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

// LinkedIn Progress Card Component
const LinkedInProgressCard = ({ 
  linkedinData,
  replyRates 
}: {
  linkedinData: {
    steps: any[];
    conditionalFlows?: any;
    totalLeads: number;
    enabled: boolean;
  };
  replyRates: any;
}) => {
  const hasConditionalFlows = linkedinData.conditionalFlows && Object.keys(linkedinData.conditionalFlows).length > 0;
  
  if (hasConditionalFlows) {
    // Render conditional flow visualization (flowchart style)
    return <LinkedInConditionalFlowCard linkedinData={linkedinData} replyRates={replyRates} />;
  }
  
  // Render linear steps (similar to email/sms)
  return <LinkedInLinearStepsCard linkedinData={linkedinData} replyRates={replyRates} />;
};

// LinkedIn Linear Steps Card (for simple sequences)
const LinkedInLinearStepsCard = ({ 
  linkedinData, 
  replyRates 
}: {
  linkedinData: any;
  replyRates: any;
}) => {
  return (
    <Card className="bg-white border-gray-200">
      <CardHeader>
        <CardTitle className="flex items-center space-x-3">
          <MessageSquare className="h-6 w-6 text-blue-600" />
          <span>LinkedIn Progress</span>
          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
            {linkedinData.steps.length} Steps
          </Badge>
        </CardTitle>
        <CardDescription>
          LinkedIn outreach progress and engagement metrics
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {linkedinData.steps.map((step: any, index: number) => (
            <div key={step.stepId || index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-sm font-medium text-blue-600">{index + 1}</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">{step.stepName || `Step ${index + 1}`}</h4>
                    <p className="text-sm text-gray-500">LinkedIn Message</p>
                  </div>
                </div>
                <div className="ml-11">
                  <ModernProgressBar
                    value={step.percentage || 0}
                    max={100}
                    variant="primary"
                    size="sm"
                    showPercentage={true}
                  />
                  <div className="flex items-center justify-between mt-2 text-xs text-gray-600">
                    <span>{step.outreachCount || 0} of {step.totalLeads || 0} leads</span>
                    <span>{step.engagement?.replyCount || 0} replies</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
          
          {/* LinkedIn Summary Stats */}
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold text-blue-600">{linkedinData.totalLeads}</p>
                <p className="text-sm text-gray-600">Total Leads</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-green-600">
                  {linkedinData.steps.reduce((sum: number, step: any) => sum + (step.outreachCount || 0), 0)}
                </p>
                <p className="text-sm text-gray-600">Messages Sent</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-purple-600">
                  {linkedinData.steps.reduce((sum: number, step: any) => sum + (step.engagement?.replyCount || 0), 0)}
                </p>
                <p className="text-sm text-gray-600">Replies</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-orange-600">{replyRates.linkedin.toFixed(1)}%</p>
                <p className="text-sm text-gray-600">Reply Rate</p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

// LinkedIn Conditional Flow Card (for sequences with conditionals)
const LinkedInConditionalFlowCard = ({ 
  linkedinData, 
  replyRates 
}: {
  linkedinData: any;
  replyRates: any;
}) => {
  return (
    <Card className="bg-white border-gray-200">
      <CardHeader>
        <CardTitle className="flex items-center space-x-3">
          <MessageSquare className="h-6 w-6 text-blue-600" />
          <span>LinkedIn Progress</span>
          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
            Conditional Flow
          </Badge>
        </CardTitle>
        <CardDescription>
          LinkedIn outreach with conditional branching based on responses
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {Object.entries(linkedinData.conditionalFlows || {}).map(([conditionType, flows]: [string, any]) => (
            <div key={conditionType} className="space-y-4">
              <div className="text-center">
                <h3 className="text-lg font-semibold text-gray-900 capitalize">
                  {conditionType.replace('_', ' ')} Flow
                </h3>
                <p className="text-sm text-gray-500">Conditional branching based on {conditionType.replace('_', ' ')}</p>
              </div>
              
              <div className="grid md:grid-cols-2 gap-6">
                {/* Yes Path */}
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <h4 className="font-medium text-green-700">Yes Path</h4>
                  </div>
                  {flows.yes.map((step: any, index: number) => (
                    <div key={step.stepId || index} className="p-3 bg-green-50 rounded-lg border border-green-200">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="text-sm font-medium text-green-700">{step.stepName || `Step ${index + 1}`}</span>
                        <Badge variant="outline" className="text-xs bg-green-100 text-green-700">
                          {step.type || 'message'}
                        </Badge>
                      </div>
                      <ModernProgressBar
                        value={step.percentage || 0}
                        max={100}
                        variant="success"
                        size="sm"
                        showPercentage={true}
                      />
                      <div className="flex items-center justify-between mt-2 text-xs text-green-600">
                        <span>{step.outreachCount || 0} sent</span>
                        <span>{step.engagement?.replyCount || 0} replies</span>
                      </div>
                    </div>
                  ))}
                </div>
                
                {/* No Path */}
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                    <h4 className="font-medium text-orange-700">No Path</h4>
                  </div>
                  {flows.no.map((step: any, index: number) => (
                    <div key={step.stepId || index} className="p-3 bg-orange-50 rounded-lg border border-orange-200">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="text-sm font-medium text-orange-700">{step.stepName || `Step ${index + 1}`}</span>
                        <Badge variant="outline" className="text-xs bg-orange-100 text-orange-700">
                          {step.type || 'message'}
                        </Badge>
                      </div>
                      <ModernProgressBar
                        value={step.percentage || 0}
                        max={100}
                        variant="warning"
                        size="sm"
                        showPercentage={true}
                      />
                      <div className="flex items-center justify-between mt-2 text-xs text-orange-600">
                        <span>{step.outreachCount || 0} sent</span>
                        <span>{step.engagement?.replyCount || 0} replies</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
          
          {/* LinkedIn Summary Stats */}
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold text-blue-600">{linkedinData.totalLeads}</p>
                <p className="text-sm text-gray-600">Total Leads</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-green-600">
                  {Object.values(linkedinData.conditionalFlows || {}).reduce((total: number, flows: any) => 
                    total + (flows.yes?.reduce((sum: number, step: any) => sum + (step.outreachCount || 0), 0) || 0) +
                    (flows.no?.reduce((sum: number, step: any) => sum + (step.outreachCount || 0), 0) || 0), 0
                  )}
                </p>
                <p className="text-sm text-gray-600">Messages Sent</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-purple-600">
                  {Object.values(linkedinData.conditionalFlows || {}).reduce((total: number, flows: any) => 
                    total + (flows.yes?.reduce((sum: number, step: any) => sum + (step.engagement?.replyCount || 0), 0) || 0) +
                    (flows.no?.reduce((sum: number, step: any) => sum + (step.engagement?.replyCount || 0), 0) || 0), 0
                  )}
                </p>
                <p className="text-sm text-gray-600">Replies</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-orange-600">{replyRates.linkedin.toFixed(1)}%</p>
                <p className="text-sm text-gray-600">Reply Rate</p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default function CampaignDashboardPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const resolvedParams = React.use(params)
  const campaign = useCampaign(resolvedParams.id)

  // Only call analytics hooks when campaign is running or completed
  const campaignStatus = campaign.data?.status as string
  const shouldCallAnalytics = !campaign.isLoading && 
                             campaign.data && 
                             (campaignStatus === CampaignStatus.COMPLETED || 
                              campaignStatus === CampaignStatus.RUNNING ||
                              campaignStatus === 'active' ||
                              campaignStatus === 'in_progress')
  
  // Debug logging
  console.log('Dashboard Debug:', {
    campaignStatus: campaign.data?.status,
    shouldCallAnalytics,
    campaignData: campaign.data,
    campaignLoading: campaign.isLoading,
    campaignError: campaign.error,
    campaignId: resolvedParams.id
  })
  
  const { 
    data: channelsProgress, 
    isLoading: progressLoading, 
    error: progressError 
  } = useCampaignChannelsProgress(resolvedParams.id, shouldCallAnalytics)
  
  // Debug channels progress hook
  console.log('Channels Progress Hook Debug:', {
    campaignId: resolvedParams.id,
    enabled: shouldCallAnalytics,
    isLoading: progressLoading,
    error: progressError,
    data: channelsProgress
  })

  // Real-time progress updates (polling)
  const { 
    data: progress 
  } = useCampaignAnalyticsProgress(resolvedParams.id, undefined, shouldCallAnalytics)
  
  const handleBack = () => {
    router.push(`/campaigns`)
  }

  // Loading state - only show if we're actually calling analytics
  if (shouldCallAnalytics && progressLoading) {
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

  // Error state - only show if we're actually calling analytics
  if (shouldCallAnalytics && progressError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center">
            <XCircle className="h-12 w-12 text-red-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-red-900 mb-2">Error Loading Analytics</h2>
            <p className="text-red-700 mb-4">
              {progressError.message || 'Failed to load campaign analytics'}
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
  const campaignData = (shouldCallAnalytics && channelsProgress) ? {
    campaignName: channelsProgress.campaignName,
    status: channelsProgress.overallMetrics.status,
    currentPhase: channelsProgress.overallMetrics.currentPhase,
    overallProgress: progress?.overallProgress || channelsProgress.overallMetrics.progressPercentage || 0,
    totalLeads: channelsProgress.overallMetrics.totalLeads || 0,
    processedLeads: progress?.processedLeads || channelsProgress.overallMetrics.totalOutreach || 0,
    replyRates: {
      email: channelsProgress.channelTotals.email.averageReplyRate || 0,
      sms: channelsProgress.channelTotals.sms.averageReplyRate || 0,
      linkedin: channelsProgress.channelTotals.linkedin.averageReplyRate || 0,
      emailReplies: channelsProgress.channelTotals.email.totalReplies || 0,
      smsReplies: channelsProgress.channelTotals.sms.totalReplies || 0,
      totalReplies: channelsProgress.overallMetrics.totalReplies || 0,
      uniqueRepliers: channelsProgress.overallMetrics.totalReplies || 0, // Using total replies as fallback
      emailReplyRate: channelsProgress.channelTotals.email.averageReplyRate || 0,
      smsReplyRate: channelsProgress.channelTotals.sms.averageReplyRate || 0,
      overallReplyRate: channelsProgress.overallMetrics.overallReplyRate || 0
    }
  } : {
    campaignName: campaign.data?.name || 'Campaign',
    status: campaign.data?.status || 'unknown',
    currentPhase: 'N/A',
    overallProgress: 0,
    totalLeads: 0,
    processedLeads: 0,
    replyRates: { email: 0, sms: 0, linkedin: 0, emailReplies: 0, smsReplies: 0, totalReplies: 0, uniqueRepliers: 0, emailReplyRate: 0, smsReplyRate: 0, overallReplyRate: 0 }
  }

  // Process progress data
  const emailProgress = (shouldCallAnalytics && channelsProgress?.channels?.email?.steps) ? channelsProgress.channels.email.steps.map(ep => ({
    nodeId: ep.stepId,
    nodeName: ep.stepName,
    totalLeads: ep.totalLeads,
    reachedLeads: ep.outreachCount,
    progressPercentage: ep.percentage,
    sentEmails: ep.outreachCount,
    failedEmails: ep.queueStatus.failed,
    deliveredEmails: ep.engagement.delivered || 0,
    openedEmails: 0, // Not available in channels progress
    clickedEmails: 0, // Not available in channels progress
    repliesReceived: ep.engagement.replyCount,
    isFollowUp: ep.isFollowUp,
    lastSentAt: ep.lastSentAt
  })) : [] 

  const smsProgress = (shouldCallAnalytics && channelsProgress?.channels?.sms?.steps) ? channelsProgress.channels.sms.steps.map(sp => ({
    nodeId: sp.stepId,
    nodeName: sp.stepName,
    totalLeads: sp.totalLeads,
    reachedLeads: sp.outreachCount,
    progressPercentage: sp.percentage,
    sentSMS: sp.outreachCount,
    failedSMS: sp.queueStatus.failed,
    deliveredSMS: sp.engagement.delivered || 0,
    repliesReceived: sp.engagement.replyCount,
    isFollowUp: sp.isFollowUp,
    lastSentAt: sp.lastSentAt
  })) : []

  // Filter LinkedIn steps to show only outreach actions (messages)
  const filterLinkedInSteps = (steps: any[]) => {
    return steps.filter(step => 
      step.stepName && !['connection_request', 'open_profile', 'connection_accepted'].includes(step.type || '')
    );
  };

  const linkedinData = (shouldCallAnalytics && channelsProgress?.channels?.linkedin) ? {
    steps: filterLinkedInSteps(channelsProgress.channels.linkedin.steps || []),
    conditionalFlows: channelsProgress.channels.linkedin.conditionalFlows,
    totalLeads: channelsProgress.channels.linkedin.totalLeads,
    enabled: channelsProgress.channels.linkedin.enabled
  } : null;

  const timing = (shouldCallAnalytics && channelsProgress) ? {
    startedAt: new Date(channelsProgress.lastUpdated),
    completedAt: null, // Not available in channels progress
    lastUpdated: new Date(channelsProgress.lastUpdated),
    nextExecutionTime: new Date(channelsProgress.nextExecutionTime)
  } : null

  return (
    <div className="min-h-screen">
      <div className="w-[100%] mx-auto p-2 flex flex-col gap-4">
        {/* Campaign Overview */}
        <CampaignOverviewCard {...campaignData} />

        {/* Progress Details */}
        <div className="flex flex-col gap-8">
          { emailProgress.length > 0 && <EmailProgressCard emailProgress={emailProgress} replyRates={campaignData.replyRates} /> }
          { smsProgress.length > 0 && <SMSProgressCard smsProgress={smsProgress} replyRates={campaignData.replyRates} /> }
          { linkedinData && linkedinData.enabled && (linkedinData.steps.length > 0 || linkedinData.conditionalFlows) && 
            <LinkedInProgressCard linkedinData={linkedinData} replyRates={campaignData.replyRates} />
          }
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
