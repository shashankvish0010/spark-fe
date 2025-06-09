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
  Calendar,
  Users,
  Workflow,
  Pause,
  Play,
  Settings,
  Info,
  Star,
  Download,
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
  metrics: {
    email: {
      sent: 342,
      delivered: 336,
      opened: 189,
      clicked: 76,
      replied: 28,
      bounced: 6,
      openRate: 56.3,
      clickRate: 22.6,
      replyRate: 8.3,
      opportunities: 5,
      opportunityValue: 12500,
    },
    linkedin: {
      connectionsSent: 98,
      connectionsAccepted: 64,
      messagesSent: 72,
      messagesReplied: 31,
      inMailsSent: 26,
      inMailsReplied: 8,
      connectionRate: 65.3,
      messageReplyRate: 43.1,
      inMailReplyRate: 30.8,
    },
    sms: {
      sent: 86,
      delivered: 83,
      replied: 19,
      optOut: 3,
      deliveryRate: 96.5,
      replyRate: 22.9,
      optOutRate: 3.5,
    },
  },
  timeline: [
    { date: "2023-05-15", event: "Campaign started", type: "status" },
    { date: "2023-05-15", event: "First email batch sent (50)", type: "email" },
    { date: "2023-05-16", event: "LinkedIn connections started", type: "linkedin" },
    { date: "2023-05-18", event: "First SMS batch sent (30)", type: "sms" },
    { date: "2023-05-20", event: "First opportunity created ($2,500)", type: "opportunity" },
    { date: "2023-05-22", event: "Second email batch sent (50)", type: "email" },
    { date: "2023-05-25", event: "Second opportunity created ($3,000)", type: "opportunity" },
    { date: "2023-05-28", event: "Third email batch sent (50)", type: "email" },
    { date: "2023-06-01", event: "Second SMS batch sent (30)", type: "sms" },
    { date: "2023-06-05", event: "Third opportunity created ($2,000)", type: "opportunity" },
  ],
}

export default function CampaignDetailPage({ params }: { params: { id: string } }) {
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
            <h1 className="text-2xl font-bold">{campaignData.name}</h1>
            <p className="text-gray-500">{campaignData.description}</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Export Data
          </Button>
          {campaignData.status === "running" ? (
            <Button variant="outline">
              <Pause className="mr-2 h-4 w-4" />
              Pause Campaign
            </Button>
          ) : (
            <Button>
              <Play className="mr-2 h-4 w-4" />
              Resume Campaign
            </Button>
          )}
          <Button variant="outline">
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Campaign Status Card */}
      <Card>
        <CardContent className="p-6">
          <div className="grid gap-6 md:grid-cols-4">
            <div className="space-y-1">
              <div className="text-sm text-gray-500">Status</div>
              <div className="flex items-center space-x-2">
                <Badge variant={campaignData.status === "running" ? "default" : "secondary"} className="capitalize">
                  {campaignData.status}
                </Badge>
                <span className="text-sm text-gray-500">
                  {campaignData.status === "running" ? "Active" : "Inactive"}
                </span>
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-sm text-gray-500">Channels</div>
              <div className="flex flex-wrap gap-1">
                {campaignData.channels.map((channel) => (
                  <Badge
                    key={channel}
                    variant="outline"
                    className={`flex items-center gap-1 ${getChannelColor(channel)}`}
                  >
                    {getChannelIcon(channel)}
                    <span className="capitalize">{channel}</span>
                  </Badge>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-sm text-gray-500">Timeline</div>
              <div className="flex items-center space-x-2">
                <Calendar className="h-4 w-4 text-gray-500" />
                <span>
                  {new Date(campaignData.startDate).toLocaleDateString()} -{" "}
                  {new Date(campaignData.endDate).toLocaleDateString()}
                </span>
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-sm text-gray-500">Sequencer</div>
              <div className="flex items-center space-x-2">
                <Workflow className="h-4 w-4 text-emerald-600" />
                <span className="text-emerald-600">{campaignData.sequencer}</span>
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-2">
            <div className="flex justify-between text-sm">
              <div className="flex items-center space-x-2">
                <Users className="h-4 w-4 text-gray-500" />
                <span>{campaignData.leads} leads</span>
              </div>
              <span>
                Progress: {campaignData.progress}% ({Math.round((campaignData.progress / 100) * campaignData.leads)}/
                {campaignData.leads} leads)
              </span>
            </div>
            <Progress value={campaignData.progress} className="h-2" />
          </div>
        </CardContent>
      </Card>

      {/* Campaign Summary */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center space-x-2">
              <Mail className="h-5 w-5 text-blue-600" />
              <CardTitle>Email Summary</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <div className="text-sm text-gray-500">Sent</div>
                <div className="text-2xl font-bold">{campaignData.metrics.email.sent}</div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-gray-500">Delivered</div>
                <div className="text-2xl font-bold">{campaignData.metrics.email.delivered}</div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-gray-500">Open Rate</div>
                <div className="text-2xl font-bold">{campaignData.metrics.email.openRate}%</div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-gray-500">Click Rate</div>
                <div className="text-2xl font-bold">{campaignData.metrics.email.clickRate}%</div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-gray-500">Reply Rate</div>
                <div className="text-2xl font-bold">{campaignData.metrics.email.replyRate}%</div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-gray-500">Opportunities</div>
                <div className="text-2xl font-bold">{campaignData.metrics.email.opportunities}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center space-x-2">
              <MessageSquare className="h-5 w-5 text-blue-700" />
              <CardTitle>LinkedIn Summary</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <div className="text-sm text-gray-500">Connections Sent</div>
                <div className="text-2xl font-bold">{campaignData.metrics.linkedin.connectionsSent}</div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-gray-500">Connections Accepted</div>
                <div className="text-2xl font-bold">{campaignData.metrics.linkedin.connectionsAccepted}</div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-gray-500">Messages Sent</div>
                <div className="text-2xl font-bold">{campaignData.metrics.linkedin.messagesSent}</div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-gray-500">Message Replies</div>
                <div className="text-2xl font-bold">{campaignData.metrics.linkedin.messagesReplied}</div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-gray-500">InMails Sent</div>
                <div className="text-2xl font-bold">{campaignData.metrics.linkedin.inMailsSent}</div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-gray-500">InMail Replies</div>
                <div className="text-2xl font-bold">{campaignData.metrics.linkedin.inMailsReplied}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center space-x-2">
              <Smartphone className="h-5 w-5 text-green-600" />
              <CardTitle>SMS Summary</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <div className="text-sm text-gray-500">Sent</div>
                <div className="text-2xl font-bold">{campaignData.metrics.sms.sent}</div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-gray-500">Delivered</div>
                <div className="text-2xl font-bold">{campaignData.metrics.sms.delivered}</div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-gray-500">Replied</div>
                <div className="text-2xl font-bold">{campaignData.metrics.sms.replied}</div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-gray-500">Opt-outs</div>
                <div className="text-2xl font-bold">{campaignData.metrics.sms.optOut}</div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-gray-500">Delivery Rate</div>
                <div className="text-2xl font-bold">{campaignData.metrics.sms.deliveryRate}%</div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-gray-500">Reply Rate</div>
                <div className="text-2xl font-bold">{campaignData.metrics.sms.replyRate}%</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed LinkedIn Metrics */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-2">
            <MessageSquare className="h-5 w-5 text-blue-700" />
            <CardTitle>LinkedIn Performance</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-6">
            <div className="space-y-1 text-center">
              <div className="text-3xl font-bold">{campaignData.metrics.linkedin.connectionsSent}</div>
              <div className="text-sm text-gray-500">Connections Sent</div>
            </div>
            <div className="space-y-1 text-center">
              <div className="text-3xl font-bold">
                {campaignData.metrics.linkedin.connectionsAccepted}{" "}
                <span className="text-sm text-green-600">{campaignData.metrics.linkedin.connectionRate}%</span>
              </div>
              <div className="text-sm text-gray-500">Connections Accepted</div>
            </div>
            <div className="space-y-1 text-center">
              <div className="text-3xl font-bold">{campaignData.metrics.linkedin.messagesSent}</div>
              <div className="text-sm text-gray-500">Messages Sent</div>
            </div>
            <div className="space-y-1 text-center">
              <div className="text-3xl font-bold">
                {campaignData.metrics.linkedin.messagesReplied}{" "}
                <span className="text-sm text-green-600">{campaignData.metrics.linkedin.messageReplyRate}%</span>
              </div>
              <div className="text-sm text-gray-500">Message Replies</div>
            </div>
            <div className="space-y-1 text-center">
              <div className="text-3xl font-bold">{campaignData.metrics.linkedin.inMailsSent}</div>
              <div className="text-sm text-gray-500">InMails Sent</div>
            </div>
            <div className="space-y-1 text-center">
              <div className="text-3xl font-bold">
                {campaignData.metrics.linkedin.inMailsReplied}{" "}
                <span className="text-sm text-green-600">{campaignData.metrics.linkedin.inMailReplyRate}%</span>
              </div>
              <div className="text-sm text-gray-500">InMail Replies</div>
            </div>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span>Connection Rate</span>
                <span>{campaignData.metrics.linkedin.connectionRate}%</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-700 rounded-full"
                  style={{ width: `${campaignData.metrics.linkedin.connectionRate}%` }}
                ></div>
              </div>
            </div>
            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span>Message Reply Rate</span>
                <span>{campaignData.metrics.linkedin.messageReplyRate}%</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-700 rounded-full"
                  style={{ width: `${campaignData.metrics.linkedin.messageReplyRate}%` }}
                ></div>
              </div>
            </div>
            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span>InMail Reply Rate</span>
                <span>{campaignData.metrics.linkedin.inMailReplyRate}%</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-700 rounded-full"
                  style={{ width: `${campaignData.metrics.linkedin.inMailReplyRate}%` }}
                ></div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Email Metrics */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-2">
            <Mail className="h-5 w-5 text-blue-600" />
            <CardTitle>Email Performance</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-5">
            <div className="space-y-1 text-center">
              <div className="text-3xl font-bold">{campaignData.metrics.email.sent}</div>
              <div className="text-sm text-gray-500">Total sent</div>
            </div>
            <div className="space-y-1 text-center">
              <div className="text-3xl font-bold">{campaignData.metrics.email.openRate}%</div>
              <div className="text-sm text-gray-500">Open rate</div>
              <div className="text-xs text-gray-500">({campaignData.metrics.email.opened} opened)</div>
            </div>
            <div className="space-y-1 text-center">
              <div className="text-3xl font-bold">{campaignData.metrics.email.clickRate}%</div>
              <div className="text-sm text-gray-500">Click rate</div>
              <div className="text-xs text-gray-500">({campaignData.metrics.email.clicked} clicked)</div>
            </div>
            <div className="space-y-1 text-center">
              <div className="text-3xl font-bold">{campaignData.metrics.email.replyRate}%</div>
              <div className="text-sm text-gray-500">Reply rate</div>
              <div className="text-xs text-gray-500">({campaignData.metrics.email.replied} replied)</div>
            </div>
            <div className="space-y-1 text-center">
              <div className="text-3xl font-bold flex items-center justify-center">
                {campaignData.metrics.email.opportunities}{" "}
                <span className="text-green-600 text-lg ml-2">
                  ${campaignData.metrics.email.opportunityValue.toLocaleString()}
                </span>
              </div>
              <div className="text-sm text-gray-500">Opportunities</div>
            </div>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span>Open Rate</span>
                <span>{campaignData.metrics.email.openRate}%</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-600 rounded-full"
                  style={{ width: `${campaignData.metrics.email.openRate}%` }}
                ></div>
              </div>
            </div>
            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span>Click Rate</span>
                <span>{campaignData.metrics.email.clickRate}%</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-600 rounded-full"
                  style={{ width: `${campaignData.metrics.email.clickRate}%` }}
                ></div>
              </div>
            </div>
            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span>Reply Rate</span>
                <span>{campaignData.metrics.email.replyRate}%</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-600 rounded-full"
                  style={{ width: `${campaignData.metrics.email.replyRate}%` }}
                ></div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detailed SMS Metrics */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-2">
            <Smartphone className="h-5 w-5 text-green-600" />
            <CardTitle>SMS Performance</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-4">
            <div className="space-y-1 text-center">
              <div className="text-3xl font-bold">{campaignData.metrics.sms.sent}</div>
              <div className="text-sm text-gray-500">Total sent</div>
            </div>
            <div className="space-y-1 text-center">
              <div className="text-3xl font-bold">
                {campaignData.metrics.sms.delivered}{" "}
                <span className="text-sm text-green-600">{campaignData.metrics.sms.deliveryRate}%</span>
              </div>
              <div className="text-sm text-gray-500">Delivered</div>
            </div>
            <div className="space-y-1 text-center">
              <div className="text-3xl font-bold">
                {campaignData.metrics.sms.replied}{" "}
                <span className="text-sm text-green-600">{campaignData.metrics.sms.replyRate}%</span>
              </div>
              <div className="text-sm text-gray-500">Replies</div>
            </div>
            <div className="space-y-1 text-center">
              <div className="text-3xl font-bold">
                {campaignData.metrics.sms.optOut}{" "}
                <span className="text-sm text-red-600">{campaignData.metrics.sms.optOutRate}%</span>
              </div>
              <div className="text-sm text-gray-500">Opt-outs</div>
            </div>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span>Delivery Rate</span>
                <span>{campaignData.metrics.sms.deliveryRate}%</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-green-600 rounded-full"
                  style={{ width: `${campaignData.metrics.sms.deliveryRate}%` }}
                ></div>
              </div>
            </div>
            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span>Reply Rate</span>
                <span>{campaignData.metrics.sms.replyRate}%</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-green-600 rounded-full"
                  style={{ width: `${campaignData.metrics.sms.replyRate}%` }}
                ></div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Campaign Timeline */}
      <Card>
        <CardHeader>
          <CardTitle>Campaign Timeline</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {campaignData.timeline.map((event, index) => (
              <div key={index} className="flex items-start space-x-3">
                <div className="flex-shrink-0">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      event.type === "email"
                        ? "bg-blue-100 text-blue-600"
                        : event.type === "linkedin"
                          ? "bg-blue-100 text-blue-700"
                          : event.type === "sms"
                            ? "bg-green-100 text-green-600"
                            : event.type === "opportunity"
                              ? "bg-amber-100 text-amber-600"
                              : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {event.type === "email" ? (
                      <Mail className="h-4 w-4" />
                    ) : event.type === "linkedin" ? (
                      <MessageSquare className="h-4 w-4" />
                    ) : event.type === "sms" ? (
                      <Smartphone className="h-4 w-4" />
                    ) : event.type === "opportunity" ? (
                      <Star className="h-4 w-4" />
                    ) : (
                      <Info className="h-4 w-4" />
                    )}
                  </div>
                </div>
                <div className="flex-grow">
                  <div className="text-sm text-gray-500">{new Date(event.date).toLocaleDateString()}</div>
                  <div className="font-medium">{event.event}</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
