"use client"

import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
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
  DollarSign,
} from "lucide-react"
import Link from "next/link"

// Mock campaign data with detailed analytics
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
  totalOpportunities: 12,
  totalOpportunityValue: 28500,
}

// Detailed Email Analytics
const emailAnalytics = {
  overview: {
    sent: 342,
    delivered: 336,
    opened: 189,
    clicked: 76,
    replied: 28,
    bounced: 6,
    unsubscribed: 4,
    openRate: 56.3,
    clickRate: 22.6,
    replyRate: 8.3,
    bounceRate: 1.8,
    unsubscribeRate: 1.2,
  },
  performance: {
    bestPerformingSubject: "Quick question about your tech stack",
    bestOpenRate: 72.5,
    bestClickRate: 34.2,
    bestReplyRate: 15.8,
    avgTimeToOpen: "2.4 hours",
    avgTimeToClick: "4.1 hours",
    avgTimeToReply: "1.2 days",
  },
  timeline: [
    { date: "2023-06-01", sent: 50, opened: 28, clicked: 12, replied: 4 },
    { date: "2023-06-02", sent: 45, opened: 25, clicked: 10, replied: 3 },
    { date: "2023-06-03", sent: 52, opened: 31, clicked: 14, replied: 5 },
    { date: "2023-06-04", sent: 48, opened: 27, clicked: 11, replied: 2 },
    { date: "2023-06-05", sent: 55, opened: 33, clicked: 15, replied: 6 },
    { date: "2023-06-06", sent: 42, opened: 24, clicked: 9, replied: 3 },
    { date: "2023-06-07", sent: 50, opened: 21, clicked: 15, replied: 5 },
  ],
  opportunities: 8,
  opportunityValue: 18500,
}

// Detailed LinkedIn Analytics
const linkedinAnalytics = {
  overview: {
    connectionsSent: 98,
    connectionsAccepted: 64,
    connectionsPending: 28,
    connectionsDeclined: 6,
    messagesSent: 72,
    messagesReplied: 31,
    profileViews: 156,
    inMailsSent: 26,
    inMailsReplied: 8,
    connectionRate: 65.3,
    messageReplyRate: 43.1,
    inMailReplyRate: 30.8,
    profileViewRate: 159.2,
  },
  performance: {
    bestConnectionMessage: "Hi {{first_name}}, I noticed we're both in the tech startup space...",
    bestConnectionRate: 78.3,
    bestMessageReplyRate: 52.1,
    avgTimeToAccept: "3.2 days",
    avgTimeToReply: "1.8 days",
    peakActivityTime: "Tuesday 10-11 AM",
  },
  timeline: [
    { date: "2023-06-01", connectionsSent: 15, accepted: 8, messagesSent: 12, replied: 5 },
    { date: "2023-06-02", connectionsSent: 12, accepted: 7, messagesSent: 10, replied: 4 },
    { date: "2023-06-03", connectionsSent: 18, accepted: 11, messagesSent: 14, replied: 6 },
    { date: "2023-06-04", connectionsSent: 14, accepted: 9, messagesSent: 8, replied: 3 },
    { date: "2023-06-05", connectionsSent: 16, accepted: 12, messagesSent: 11, replied: 5 },
    { date: "2023-06-06", connectionsSent: 13, accepted: 8, messagesSent: 9, replied: 4 },
    { date: "2023-06-07", connectionsSent: 10, accepted: 9, messagesSent: 8, replied: 4 },
  ],
  opportunities: 3,
  opportunityValue: 7500,
}

// Detailed SMS Analytics
const smsAnalytics = {
  overview: {
    sent: 86,
    delivered: 83,
    failed: 3,
    replied: 19,
    optOut: 3,
    deliveryRate: 96.5,
    replyRate: 22.9,
    optOutRate: 3.5,
    failureRate: 3.5,
  },
  performance: {
    bestPerformingMessage: "Hi {{first_name}}, quick question about your business growth goals...",
    bestReplyRate: 31.2,
    avgTimeToReply: "45 minutes",
    peakReplyTime: "Wednesday 2-3 PM",
    avgMessageLength: 142,
  },
  timeline: [
    { date: "2023-06-01", sent: 12, delivered: 12, replied: 3, optOut: 0 },
    { date: "2023-06-02", sent: 10, delivered: 10, replied: 2, optOut: 1 },
    { date: "2023-06-03", sent: 15, delivered: 14, replied: 4, optOut: 0 },
    { date: "2023-06-04", sent: 11, delivered: 11, replied: 2, optOut: 0 },
    { date: "2023-06-05", sent: 14, delivered: 13, replied: 3, optOut: 1 },
    { date: "2023-06-06", sent: 12, delivered: 12, replied: 3, optOut: 0 },
    { date: "2023-06-07", sent: 12, delivered: 11, replied: 2, optOut: 1 },
  ],
  opportunities: 1,
  opportunityValue: 2500,
}

export default function CampaignDashboardPage({ params }: { params: { id: string } }) {
  const router = useRouter()

  const getChannelIcon = (channel: string) => {
    switch (channel) {
      case "email":
        return <Mail className="h-4 w-4" />
      case "linkedin":
        return <MessageSquare className="h-4 w-4" />
      case "sms":
        return <Smartphone className="h-4 w-4" />
      default:
        return <Mail className="h-4 w-4" />
    }
  }

  const getChannelColor = (channel: string) => {
    switch (channel) {
      case "email":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "linkedin":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "sms":
        return "bg-green-100 text-green-800 border-green-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/campaigns">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold">{campaignData.name} - Analytics Dashboard</h1>
            <p className="text-gray-500">{campaignData.description}</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="icon">
            <RefreshCw className="h-4 w-4" />
          </Button>
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Export Data
          </Button>
          <Button variant="outline">
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Campaign Overview */}
      <Card>
        <CardContent className="p-6">
          <div className="grid gap-6 md:grid-cols-5">
            <div className="space-y-1">
              <div className="text-sm text-gray-500">Status</div>
              <div className="flex items-center space-x-2">
                <Badge variant={campaignData.status === "running" ? "default" : "secondary"} className="capitalize">
                  {campaignData.status}
                </Badge>
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-sm text-gray-500">Progress</div>
              <div className="flex items-center space-x-2">
                <span className="text-2xl font-bold">{campaignData.progress}%</span>
                <Progress value={campaignData.progress} className="w-16 h-2" />
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-sm text-gray-500">Total Leads</div>
              <div className="flex items-center space-x-2">
                <Users className="h-4 w-4 text-gray-500" />
                <span className="text-2xl font-bold">{campaignData.leads}</span>
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-sm text-gray-500">Opportunities</div>
              <div className="flex items-center space-x-2">
                <TrendingUp className="h-4 w-4 text-green-500" />
                <span className="text-2xl font-bold">{campaignData.totalOpportunities}</span>
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-sm text-gray-500">Pipeline Value</div>
              <div className="flex items-center space-x-2">
                <DollarSign className="h-4 w-4 text-green-500" />
                <span className="text-2xl font-bold text-green-600">
                  ${campaignData.totalOpportunityValue.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Email Analytics Section */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <Mail className="h-6 w-6 text-blue-600" />
          <h2 className="text-xl font-semibold">Email Analytics</h2>
        </div>

        <div className="grid gap-6 md:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Sent</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{emailAnalytics.overview.sent}</div>
              <div className="flex items-center text-sm text-green-600 mt-1">
                <TrendingUp className="h-3 w-3 mr-1" />
                <span>+12% from last week</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Open Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{emailAnalytics.overview.openRate}%</div>
              <div className="text-sm text-gray-500">
                {emailAnalytics.overview.opened} of {emailAnalytics.overview.delivered} delivered
              </div>
              <Progress value={emailAnalytics.overview.openRate} className="mt-2 h-2" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Click Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{emailAnalytics.overview.clickRate}%</div>
              <div className="text-sm text-gray-500">{emailAnalytics.overview.clicked} clicks</div>
              <Progress value={emailAnalytics.overview.clickRate} className="mt-2 h-2" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Reply Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{emailAnalytics.overview.replyRate}%</div>
              <div className="text-sm text-gray-500">{emailAnalytics.overview.replied} replies</div>
              <Progress value={emailAnalytics.overview.replyRate} className="mt-2 h-2" />
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Email Performance Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Send className="h-4 w-4 text-blue-500" />
                    <span className="text-sm">Delivered</span>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{emailAnalytics.overview.delivered}</div>
                    <div className="text-xs text-gray-500">
                      {((emailAnalytics.overview.delivered / emailAnalytics.overview.sent) * 100).toFixed(1)}%
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Eye className="h-4 w-4 text-green-500" />
                    <span className="text-sm">Opened</span>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{emailAnalytics.overview.opened}</div>
                    <div className="text-xs text-gray-500">{emailAnalytics.overview.openRate}%</div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <MousePointer className="h-4 w-4 text-purple-500" />
                    <span className="text-sm">Clicked</span>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{emailAnalytics.overview.clicked}</div>
                    <div className="text-xs text-gray-500">{emailAnalytics.overview.clickRate}%</div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Reply className="h-4 w-4 text-orange-500" />
                    <span className="text-sm">Replied</span>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{emailAnalytics.overview.replied}</div>
                    <div className="text-xs text-gray-500">{emailAnalytics.overview.replyRate}%</div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <XCircle className="h-4 w-4 text-red-500" />
                    <span className="text-sm">Bounced</span>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{emailAnalytics.overview.bounced}</div>
                    <div className="text-xs text-gray-500">{emailAnalytics.overview.bounceRate}%</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Email Performance Insights</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="text-sm text-gray-500">Best Performing Subject</div>
                  <div className="font-medium text-sm">{emailAnalytics.performance.bestPerformingSubject}</div>
                  <div className="text-xs text-green-600">{emailAnalytics.performance.bestOpenRate}% open rate</div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm text-gray-500">Avg. Time to Open</div>
                    <div className="font-medium">{emailAnalytics.performance.avgTimeToOpen}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Avg. Time to Click</div>
                    <div className="font-medium">{emailAnalytics.performance.avgTimeToClick}</div>
                  </div>
                </div>

                <div>
                  <div className="text-sm text-gray-500">Avg. Time to Reply</div>
                  <div className="font-medium">{emailAnalytics.performance.avgTimeToReply}</div>
                </div>

                <div className="pt-2 border-t">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">Opportunities Generated</span>
                    <div className="text-right">
                      <div className="font-medium">{emailAnalytics.opportunities}</div>
                      <div className="text-xs text-green-600">${emailAnalytics.opportunityValue.toLocaleString()}</div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* LinkedIn Analytics Section */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <MessageSquare className="h-6 w-6 text-blue-700" />
          <h2 className="text-xl font-semibold">LinkedIn Analytics</h2>
        </div>

        <div className="grid gap-6 md:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Connections Sent</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{linkedinAnalytics.overview.connectionsSent}</div>
              <div className="flex items-center text-sm text-green-600 mt-1">
                <TrendingUp className="h-3 w-3 mr-1" />
                <span>+8% from last week</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Connection Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{linkedinAnalytics.overview.connectionRate}%</div>
              <div className="text-sm text-gray-500">
                {linkedinAnalytics.overview.connectionsAccepted} of {linkedinAnalytics.overview.connectionsSent}
              </div>
              <Progress value={linkedinAnalytics.overview.connectionRate} className="mt-2 h-2" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Message Reply Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{linkedinAnalytics.overview.messageReplyRate}%</div>
              <div className="text-sm text-gray-500">
                {linkedinAnalytics.overview.messagesReplied} of {linkedinAnalytics.overview.messagesSent}
              </div>
              <Progress value={linkedinAnalytics.overview.messageReplyRate} className="mt-2 h-2" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Profile Views</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{linkedinAnalytics.overview.profileViews}</div>
              <div className="text-sm text-gray-500">{linkedinAnalytics.overview.profileViewRate}% view rate</div>
              <Progress value={Math.min(linkedinAnalytics.overview.profileViewRate, 100)} className="mt-2 h-2" />
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>LinkedIn Activity Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <UserCheck className="h-4 w-4 text-blue-500" />
                    <span className="text-sm">Connections Accepted</span>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{linkedinAnalytics.overview.connectionsAccepted}</div>
                    <div className="text-xs text-gray-500">{linkedinAnalytics.overview.connectionRate}%</div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Clock className="h-4 w-4 text-yellow-500" />
                    <span className="text-sm">Connections Pending</span>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{linkedinAnalytics.overview.connectionsPending}</div>
                    <div className="text-xs text-gray-500">
                      {(
                        (linkedinAnalytics.overview.connectionsPending / linkedinAnalytics.overview.connectionsSent) *
                        100
                      ).toFixed(1)}
                      %
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Send className="h-4 w-4 text-green-500" />
                    <span className="text-sm">Messages Sent</span>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{linkedinAnalytics.overview.messagesSent}</div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Reply className="h-4 w-4 text-purple-500" />
                    <span className="text-sm">Message Replies</span>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{linkedinAnalytics.overview.messagesReplied}</div>
                    <div className="text-xs text-gray-500">{linkedinAnalytics.overview.messageReplyRate}%</div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Mail className="h-4 w-4 text-orange-500" />
                    <span className="text-sm">InMail Replies</span>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{linkedinAnalytics.overview.inMailsReplied}</div>
                    <div className="text-xs text-gray-500">{linkedinAnalytics.overview.inMailReplyRate}%</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>LinkedIn Performance Insights</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="text-sm text-gray-500">Best Connection Message</div>
                  <div className="font-medium text-sm">{linkedinAnalytics.performance.bestConnectionMessage}</div>
                  <div className="text-xs text-green-600">
                    {linkedinAnalytics.performance.bestConnectionRate}% acceptance rate
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm text-gray-500">Avg. Time to Accept</div>
                    <div className="font-medium">{linkedinAnalytics.performance.avgTimeToAccept}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Avg. Time to Reply</div>
                    <div className="font-medium">{linkedinAnalytics.performance.avgTimeToReply}</div>
                  </div>
                </div>

                <div>
                  <div className="text-sm text-gray-500">Peak Activity Time</div>
                  <div className="font-medium">{linkedinAnalytics.performance.peakActivityTime}</div>
                </div>

                <div className="pt-2 border-t">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">Opportunities Generated</span>
                    <div className="text-right">
                      <div className="font-medium">{linkedinAnalytics.opportunities}</div>
                      <div className="text-xs text-green-600">
                        ${linkedinAnalytics.opportunityValue.toLocaleString()}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* SMS Analytics Section */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <Smartphone className="h-6 w-6 text-green-600" />
          <h2 className="text-xl font-semibold">SMS Analytics</h2>
        </div>

        <div className="grid gap-6 md:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Sent</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{smsAnalytics.overview.sent}</div>
              <div className="flex items-center text-sm text-green-600 mt-1">
                <TrendingUp className="h-3 w-3 mr-1" />
                <span>+5% from last week</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Delivery Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{smsAnalytics.overview.deliveryRate}%</div>
              <div className="text-sm text-gray-500">
                {smsAnalytics.overview.delivered} of {smsAnalytics.overview.sent} sent
              </div>
              <Progress value={smsAnalytics.overview.deliveryRate} className="mt-2 h-2" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Reply Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{smsAnalytics.overview.replyRate}%</div>
              <div className="text-sm text-gray-500">{smsAnalytics.overview.replied} replies</div>
              <Progress value={smsAnalytics.overview.replyRate} className="mt-2 h-2" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Opt-out Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{smsAnalytics.overview.optOutRate}%</div>
              <div className="text-sm text-gray-500">{smsAnalytics.overview.optOut} opt-outs</div>
              <Progress value={smsAnalytics.overview.optOutRate} className="mt-2 h-2" />
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>SMS Performance Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="text-sm">Delivered</span>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{smsAnalytics.overview.delivered}</div>
                    <div className="text-xs text-gray-500">{smsAnalytics.overview.deliveryRate}%</div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Reply className="h-4 w-4 text-blue-500" />
                    <span className="text-sm">Replied</span>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{smsAnalytics.overview.replied}</div>
                    <div className="text-xs text-gray-500">{smsAnalytics.overview.replyRate}%</div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <XCircle className="h-4 w-4 text-red-500" />
                    <span className="text-sm">Failed</span>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{smsAnalytics.overview.failed}</div>
                    <div className="text-xs text-gray-500">{smsAnalytics.overview.failureRate}%</div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <TrendingDown className="h-4 w-4 text-orange-500" />
                    <span className="text-sm">Opt-outs</span>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{smsAnalytics.overview.optOut}</div>
                    <div className="text-xs text-gray-500">{smsAnalytics.overview.optOutRate}%</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>SMS Performance Insights</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="text-sm text-gray-500">Best Performing Message</div>
                  <div className="font-medium text-sm">{smsAnalytics.performance.bestPerformingMessage}</div>
                  <div className="text-xs text-green-600">{smsAnalytics.performance.bestReplyRate}% reply rate</div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm text-gray-500">Avg. Time to Reply</div>
                    <div className="font-medium">{smsAnalytics.performance.avgTimeToReply}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Peak Reply Time</div>
                    <div className="font-medium">{smsAnalytics.performance.peakReplyTime}</div>
                  </div>
                </div>

                <div>
                  <div className="text-sm text-gray-500">Avg. Message Length</div>
                  <div className="font-medium">{smsAnalytics.performance.avgMessageLength} characters</div>
                </div>

                <div className="pt-2 border-t">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">Opportunities Generated</span>
                    <div className="text-right">
                      <div className="font-medium">{smsAnalytics.opportunities}</div>
                      <div className="text-xs text-green-600">${smsAnalytics.opportunityValue.toLocaleString()}</div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Channel Comparison */}
      <Card>
        <CardHeader>
          <CardTitle>Channel Performance Comparison</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="text-center p-4 border rounded-lg">
              <Mail className="h-8 w-8 text-blue-600 mx-auto mb-2" />
              <div className="font-medium">Email</div>
              <div className="text-2xl font-bold mt-2">{emailAnalytics.overview.replyRate}%</div>
              <div className="text-sm text-gray-500">Reply Rate</div>
              <div className="text-sm text-green-600 mt-1">
                {emailAnalytics.opportunities} opportunities • ${emailAnalytics.opportunityValue.toLocaleString()}
              </div>
            </div>

            <div className="text-center p-4 border rounded-lg">
              <MessageSquare className="h-8 w-8 text-blue-700 mx-auto mb-2" />
              <div className="font-medium">LinkedIn</div>
              <div className="text-2xl font-bold mt-2">{linkedinAnalytics.overview.messageReplyRate}%</div>
              <div className="text-sm text-gray-500">Message Reply Rate</div>
              <div className="text-sm text-green-600 mt-1">
                {linkedinAnalytics.opportunities} opportunities • ${linkedinAnalytics.opportunityValue.toLocaleString()}
              </div>
            </div>

            <div className="text-center p-4 border rounded-lg">
              <Smartphone className="h-8 w-8 text-green-600 mx-auto mb-2" />
              <div className="font-medium">SMS</div>
              <div className="text-2xl font-bold mt-2">{smsAnalytics.overview.replyRate}%</div>
              <div className="text-sm text-gray-500">Reply Rate</div>
              <div className="text-sm text-green-600 mt-1">
                {smsAnalytics.opportunities} opportunities • ${smsAnalytics.opportunityValue.toLocaleString()}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
