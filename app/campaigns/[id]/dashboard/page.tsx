"use client"

import React, { useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ModernProgressBar } from "@/components/ui/ModernProgressBar"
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
  DollarSign,
  Calendar,
  Phone,
  Upload,
  FileText,
  Plus,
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

// SendGrid Email Analytics
const sendGridAnalytics = {
  totalSent: 1247,
  delivered: 1198,
  opens: 687,
  clicks: 234,
  positiveReplies: 89,
  negativeReplies: 23,
  bounces: 49,
  spam: 12,
  unsubscribes: 18,
  openRate: 57.4,
  clickRate: 19.5,
  positiveReplyRate: 7.4,
  negativeReplyRate: 1.9,
  bounceRate: 4.1,
  spamRate: 1.0,
  unsubscribeRate: 1.5,
  callsBooked: 34,
  avgTimeToOpen: "3.2 hours",
  avgTimeToReply: "1.8 days",
  bestSubjectLine: "Quick question about your growth strategy",
  bestSubjectOpenRate: 72.8,
}

// HeyReach LinkedIn Analytics
const heyReachAnalytics = {
  totalSent: 892,
  connectionRequests: 456,
  connectionsAccepted: 298,
  messages: 436,
  positiveReplies: 127,
  negativeReplies: 31,
  profileViews: 1234,
  connectionRate: 65.4,
  messageReplyRate: 36.2,
  positiveReplyRate: 29.1,
  negativeReplyRate: 7.1,
  callsBooked: 18,
  avgTimeToConnect: "2.8 days",
  avgTimeToReply: "1.4 days",
  bestConnectionMessage: "Hi {{firstName}}, noticed we're both in the startup space...",
    bestConnectionRate: 78.3,
}

// Twilio SMS Analytics
const twilioAnalytics = {
  totalSent: 634,
  delivered: 612,
  failed: 22,
  positiveReplies: 78,
  negativeReplies: 19,
  optOuts: 8,
    deliveryRate: 96.5,
  positiveReplyRate: 12.7,
  negativeReplyRate: 3.1,
  optOutRate: 1.3,
    failureRate: 3.5,
  callsBooked: 12,
  avgTimeToReply: "42 minutes",
  avgMessageLength: 156,
  bestMessage: "Hi {{firstName}}, quick question about your business goals...",
  bestReplyRate: 18.9,
}

// Combined metrics
const combinedMetrics = {
  totalMessagesSent: sendGridAnalytics.totalSent + heyReachAnalytics.totalSent + twilioAnalytics.totalSent,
  totalCallsBooked: sendGridAnalytics.callsBooked + heyReachAnalytics.callsBooked + twilioAnalytics.callsBooked,
  overallOpenRate: ((sendGridAnalytics.opens + heyReachAnalytics.profileViews * 0.1) / (sendGridAnalytics.totalSent + heyReachAnalytics.totalSent)).toFixed(1),
  overallPositiveReplyRate: ((sendGridAnalytics.positiveReplies + heyReachAnalytics.positiveReplies + twilioAnalytics.positiveReplies) / (sendGridAnalytics.totalSent + heyReachAnalytics.totalSent + twilioAnalytics.totalSent) * 100).toFixed(1),
}

export default function CampaignDashboardPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const resolvedParams = React.use(params)
  
  // Upload leads state
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false)
  const [uploadStep, setUploadStep] = useState(1)
  const [csvData, setCsvData] = useState<string[][]>([])
  const [csvHeaders, setCsvHeaders] = useState<string[]>([])
  const [columnMapping, setColumnMapping] = useState<Record<string, string>>({})
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadResults, setUploadResults] = useState<any>(null)
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)

  // Parse CSV data
  const parseCSV = (text: string): string[][] => {
    const lines = text.split('\n').filter(line => line.trim())
    return lines.map(line => {
      const result: string[] = []
      let current = ''
      let inQuotes = false
      
      for (let i = 0; i < line.length; i++) {
        const char = line[i]
        if (char === '"') {
          inQuotes = !inQuotes
        } else if (char === ',' && !inQuotes) {
          result.push(current.trim())
          current = ''
        } else {
          current += char
        }
      }
      result.push(current.trim())
      return result
    })
  }

  // Handle column mapping
  const handleColumnMapping = (field: string, value: string) => {
    setColumnMapping(prev => ({ ...prev, [field]: value }))
  }

  // Handle CSV file upload
  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        const text = e.target?.result as string
        const parsed = parseCSV(text)
        if (parsed.length > 0) {
          setUploadedFile(file)
          setCsvHeaders(parsed[0])
          setCsvData(parsed.slice(1))
          setUploadStep(2)
        }
      }
      reader.readAsText(file)
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.ms-excel': ['.csv']
    },
    multiple: false
  })

  // Handle process leads
  const handleProcessLeads = async () => {
    if (!Object.values(columnMapping).includes('name') || !Object.values(columnMapping).includes('email')) {
      alert('Please map both Name and Email fields before processing.')
      return
    }

    setUploadStep(3)
    setUploadProgress(0)

    // Simulate processing
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval)
          setUploadStep(4)
          setUploadResults({
            total: csvData.length,
            valid: Math.floor(csvData.length * 0.85),
            invalid: Math.ceil(csvData.length * 0.15),
            issues: ['Missing email in row 5', 'Invalid email format in row 12']
          })
          return 100
        }
        return prev + 10
      })
    }, 200)
  }

  // Reset upload dialog
  const resetUploadDialog = () => {
    setUploadStep(1)
    setCsvData([])
    setCsvHeaders([])
    setColumnMapping({})
    setUploadProgress(0)
    setUploadResults(null)
    setUploadedFile(null)
    setIsUploadDialogOpen(false)
  }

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
          <Button variant="outline" onClick={() => setIsUploadDialogOpen(true)}>
            <Upload className="mr-2 h-4 w-4" />
            Upload New Leads
          </Button>
          <Link href={`/campaigns/${resolvedParams.id}/edit`}>
            <Button variant="outline">
              <Settings className="mr-2 h-4 w-4" />
              Edit Campaign
            </Button>
          </Link>
          <Button variant="outline">
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Campaign Overview */}
      <Card>
        <CardContent className="p-6">
          <div className="grid gap-6 md:grid-cols-4">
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
                <ModernProgressBar
              value={campaignData.progress}
              max={100}
              variant="primary"
              size="sm"
              showAnimation={false}
              showLabel={false}
              showPercentage={false}
              animated={false}
            />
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
              <div className="text-sm text-gray-500">Channels</div>
              <div className="flex space-x-1">
                {campaignData.channels.map((channel) => (
                  <Badge key={channel} variant="outline" className={getChannelColor(channel)}>
                    {getChannelIcon(channel)}
                    <span className="ml-1 capitalize">{channel}</span>
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics Overview */}
      <div className="grid gap-6 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Total Messages Sent</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600">{combinedMetrics.totalMessagesSent.toLocaleString()}</div>
            <div className="flex items-center text-sm text-green-600 mt-1">
              <TrendingUp className="h-3 w-3 mr-1" />
              <span>+15% from last week</span>
              </div>
            <div className="text-xs text-gray-500 mt-1">
              Email: {sendGridAnalytics.totalSent} • LinkedIn: {heyReachAnalytics.totalSent} • SMS: {twilioAnalytics.totalSent}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Open Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">{combinedMetrics.overallOpenRate}%</div>
            <div className="text-sm text-gray-500">Across all channels</div>
                          <ModernProgressBar
                value={parseFloat(combinedMetrics.overallOpenRate)}
                max={100}
                variant="success"
                size="sm"
                showAnimation={false}
                showLabel={false}
                showPercentage={false}
                animated={false}
              />
            <div className="text-xs text-gray-500 mt-1">
              Email: {sendGridAnalytics.openRate}% • LinkedIn: {(heyReachAnalytics.profileViews / heyReachAnalytics.totalSent * 100).toFixed(1)}%
          </div>
        </CardContent>
      </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Positive Reply Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-600">{combinedMetrics.overallPositiveReplyRate}%</div>
            <div className="text-sm text-gray-500">
              {sendGridAnalytics.positiveReplies + heyReachAnalytics.positiveReplies + twilioAnalytics.positiveReplies} positive replies
            </div>
                          <ModernProgressBar
                value={parseFloat(combinedMetrics.overallPositiveReplyRate)}
                max={100}
                variant="info"
                size="sm"
                showAnimation={false}
                showLabel={false}
                showPercentage={false}
                animated={false}
              />
            <div className="text-xs text-gray-500 mt-1">
              Email: {sendGridAnalytics.positiveReplyRate}% • LinkedIn: {heyReachAnalytics.positiveReplyRate}% • SMS: {twilioAnalytics.positiveReplyRate}%
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Calls Booked</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-600">{combinedMetrics.totalCallsBooked}</div>
            <div className="flex items-center text-sm text-green-600 mt-1">
              <Calendar className="h-3 w-3 mr-1" />
              <span>+8 this week</span>
            </div>
            <div className="text-xs text-gray-500 mt-1">
              Email: {sendGridAnalytics.callsBooked} • LinkedIn: {heyReachAnalytics.callsBooked} • SMS: {twilioAnalytics.callsBooked}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* SendGrid Email Analytics Section */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <Mail className="h-6 w-6 text-blue-600" />
          <h2 className="text-xl font-semibold">SendGrid Email Analytics</h2>
        </div>

        <div className="grid gap-6 md:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Sent</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{sendGridAnalytics.totalSent.toLocaleString()}</div>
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
              <div className="text-2xl font-bold">{sendGridAnalytics.openRate}%</div>
              <div className="text-sm text-gray-500">
                {sendGridAnalytics.opens.toLocaleString()} of {sendGridAnalytics.delivered.toLocaleString()} delivered
              </div>
              <ModernProgressBar
                value={sendGridAnalytics.openRate}
                max={100}
                variant="success"
                size="sm"
                showAnimation={false}
                showLabel={false}
                showPercentage={false}
                animated={false}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Positive Reply Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{sendGridAnalytics.positiveReplyRate}%</div>
              <div className="text-sm text-gray-500">{sendGridAnalytics.positiveReplies} positive replies</div>
              <ModernProgressBar
                value={sendGridAnalytics.positiveReplyRate}
                max={100}
                variant="info"
                size="sm"
                showAnimation={false}
                showLabel={false}
                showPercentage={false}
                animated={false}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Calls Booked</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{sendGridAnalytics.callsBooked}</div>
              <div className="flex items-center text-sm text-green-600 mt-1">
                <Phone className="h-3 w-3 mr-1" />
                <span>From email outreach</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>SendGrid Performance Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Send className="h-4 w-4 text-blue-500" />
                    <span className="text-sm">Delivered</span>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{sendGridAnalytics.delivered.toLocaleString()}</div>
                    <div className="text-xs text-gray-500">
                      {((sendGridAnalytics.delivered / sendGridAnalytics.totalSent) * 100).toFixed(1)}%
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Eye className="h-4 w-4 text-green-500" />
                    <span className="text-sm">Opened</span>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{sendGridAnalytics.opens.toLocaleString()}</div>
                    <div className="text-xs text-gray-500">{sendGridAnalytics.openRate}%</div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <MousePointer className="h-4 w-4 text-purple-500" />
                    <span className="text-sm">Clicked</span>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{sendGridAnalytics.clicks.toLocaleString()}</div>
                    <div className="text-xs text-gray-500">{sendGridAnalytics.clickRate}%</div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Reply className="h-4 w-4 text-green-500" />
                    <span className="text-sm">Positive Replies</span>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{sendGridAnalytics.positiveReplies}</div>
                    <div className="text-xs text-gray-500">{sendGridAnalytics.positiveReplyRate}%</div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <XCircle className="h-4 w-4 text-red-500" />
                    <span className="text-sm">Negative Replies</span>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{sendGridAnalytics.negativeReplies}</div>
                    <div className="text-xs text-gray-500">{sendGridAnalytics.negativeReplyRate}%</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>SendGrid Performance Insights</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="text-sm text-gray-500">Best Performing Subject</div>
                  <div className="font-medium text-sm">{sendGridAnalytics.bestSubjectLine}</div>
                  <div className="text-xs text-green-600">{sendGridAnalytics.bestSubjectOpenRate}% open rate</div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm text-gray-500">Avg. Time to Open</div>
                    <div className="font-medium">{sendGridAnalytics.avgTimeToOpen}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Avg. Time to Reply</div>
                    <div className="font-medium">{sendGridAnalytics.avgTimeToReply}</div>
                  </div>
                </div>

                <div className="pt-2 border-t">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">Calls Booked</span>
                    <div className="text-right">
                      <div className="font-medium text-orange-600">{sendGridAnalytics.callsBooked}</div>
                      <div className="text-xs text-gray-500">From email campaigns</div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* HeyReach LinkedIn Analytics Section */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <MessageSquare className="h-6 w-6 text-blue-700" />
          <h2 className="text-xl font-semibold">HeyReach LinkedIn Analytics</h2>
        </div>

        <div className="grid gap-6 md:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Outreach</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{heyReachAnalytics.totalSent.toLocaleString()}</div>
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
              <div className="text-2xl font-bold">{heyReachAnalytics.connectionRate}%</div>
              <div className="text-sm text-gray-500">
                {heyReachAnalytics.connectionsAccepted} of {heyReachAnalytics.connectionRequests}
              </div>
              <ModernProgressBar
                value={heyReachAnalytics.connectionRate}
                max={100}
                variant="success"
                size="sm"
                showAnimation={false}
                showLabel={false}
                showPercentage={false}
                animated={false}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Positive Reply Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{heyReachAnalytics.positiveReplyRate}%</div>
              <div className="text-sm text-gray-500">{heyReachAnalytics.positiveReplies} positive replies</div>
              <ModernProgressBar
                value={heyReachAnalytics.positiveReplyRate}
                max={100}
                variant="info"
                size="sm"
                showAnimation={false}
                showLabel={false}
                showPercentage={false}
                animated={false}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Calls Booked</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{heyReachAnalytics.callsBooked}</div>
              <div className="flex items-center text-sm text-green-600 mt-1">
                <Phone className="h-3 w-3 mr-1" />
                <span>From LinkedIn outreach</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>HeyReach Activity Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <UserCheck className="h-4 w-4 text-blue-500" />
                    <span className="text-sm">Connections Accepted</span>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{heyReachAnalytics.connectionsAccepted}</div>
                    <div className="text-xs text-gray-500">{heyReachAnalytics.connectionRate}%</div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Send className="h-4 w-4 text-green-500" />
                    <span className="text-sm">Messages Sent</span>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{heyReachAnalytics.messages}</div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Reply className="h-4 w-4 text-green-500" />
                    <span className="text-sm">Positive Replies</span>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{heyReachAnalytics.positiveReplies}</div>
                    <div className="text-xs text-gray-500">{heyReachAnalytics.positiveReplyRate}%</div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <XCircle className="h-4 w-4 text-red-500" />
                    <span className="text-sm">Negative Replies</span>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{heyReachAnalytics.negativeReplies}</div>
                    <div className="text-xs text-gray-500">{heyReachAnalytics.negativeReplyRate}%</div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Eye className="h-4 w-4 text-purple-500" />
                    <span className="text-sm">Profile Views</span>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{heyReachAnalytics.profileViews.toLocaleString()}</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>HeyReach Performance Insights</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="text-sm text-gray-500">Best Connection Message</div>
                  <div className="font-medium text-sm">{heyReachAnalytics.bestConnectionMessage}</div>
                  <div className="text-xs text-green-600">{heyReachAnalytics.bestConnectionRate}% acceptance rate</div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm text-gray-500">Avg. Time to Connect</div>
                    <div className="font-medium">{heyReachAnalytics.avgTimeToConnect}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Avg. Time to Reply</div>
                    <div className="font-medium">{heyReachAnalytics.avgTimeToReply}</div>
                  </div>
                </div>

                <div className="pt-2 border-t">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">Calls Booked</span>
                    <div className="text-right">
                      <div className="font-medium text-orange-600">{heyReachAnalytics.callsBooked}</div>
                      <div className="text-xs text-gray-500">From LinkedIn campaigns</div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Twilio SMS Analytics Section */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <Smartphone className="h-6 w-6 text-green-600" />
          <h2 className="text-xl font-semibold">Twilio SMS Analytics</h2>
        </div>

        <div className="grid gap-6 md:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Sent</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{twilioAnalytics.totalSent.toLocaleString()}</div>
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
              <div className="text-2xl font-bold">{twilioAnalytics.deliveryRate}%</div>
              <div className="text-sm text-gray-500">
                {twilioAnalytics.delivered} of {twilioAnalytics.totalSent} sent
              </div>
              <ModernProgressBar
                value={twilioAnalytics.deliveryRate}
                max={100}
                variant="success"
                size="sm"
                showAnimation={false}
                showLabel={false}
                showPercentage={false}
                animated={false}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Positive Reply Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{twilioAnalytics.positiveReplyRate}%</div>
              <div className="text-sm text-gray-500">{twilioAnalytics.positiveReplies} positive replies</div>
              <ModernProgressBar
                value={twilioAnalytics.positiveReplyRate}
                max={100}
                variant="info"
                size="sm"
                showAnimation={false}
                showLabel={false}
                showPercentage={false}
                animated={false}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Calls Booked</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{twilioAnalytics.callsBooked}</div>
              <div className="flex items-center text-sm text-green-600 mt-1">
                <Phone className="h-3 w-3 mr-1" />
                <span>From SMS outreach</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Twilio Performance Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="text-sm">Delivered</span>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{twilioAnalytics.delivered}</div>
                    <div className="text-xs text-gray-500">{twilioAnalytics.deliveryRate}%</div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Reply className="h-4 w-4 text-green-500" />
                    <span className="text-sm">Positive Replies</span>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{twilioAnalytics.positiveReplies}</div>
                    <div className="text-xs text-gray-500">{twilioAnalytics.positiveReplyRate}%</div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <XCircle className="h-4 w-4 text-red-500" />
                    <span className="text-sm">Negative Replies</span>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{twilioAnalytics.negativeReplies}</div>
                    <div className="text-xs text-gray-500">{twilioAnalytics.negativeReplyRate}%</div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <XCircle className="h-4 w-4 text-red-500" />
                    <span className="text-sm">Failed</span>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{twilioAnalytics.failed}</div>
                    <div className="text-xs text-gray-500">{twilioAnalytics.failureRate}%</div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <TrendingDown className="h-4 w-4 text-orange-500" />
                    <span className="text-sm">Opt-outs</span>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{twilioAnalytics.optOuts}</div>
                    <div className="text-xs text-gray-500">{twilioAnalytics.optOutRate}%</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Twilio Performance Insights</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="text-sm text-gray-500">Best Performing Message</div>
                  <div className="font-medium text-sm">{twilioAnalytics.bestMessage}</div>
                  <div className="text-xs text-green-600">{twilioAnalytics.bestReplyRate}% reply rate</div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm text-gray-500">Avg. Time to Reply</div>
                    <div className="font-medium">{twilioAnalytics.avgTimeToReply}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Avg. Message Length</div>
                    <div className="font-medium">{twilioAnalytics.avgMessageLength} chars</div>
                  </div>
                </div>

                <div className="pt-2 border-t">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">Calls Booked</span>
                    <div className="text-right">
                      <div className="font-medium text-orange-600">{twilioAnalytics.callsBooked}</div>
                      <div className="text-xs text-gray-500">From SMS campaigns</div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Channel Performance Comparison */}
      <Card>
        <CardHeader>
          <CardTitle>Channel Performance Comparison</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="text-center p-4 border rounded-lg">
              <Mail className="h-8 w-8 text-blue-600 mx-auto mb-2" />
              <div className="font-medium">SendGrid Email</div>
              <div className="text-2xl font-bold mt-2">{sendGridAnalytics.positiveReplyRate}%</div>
              <div className="text-sm text-gray-500">Positive Reply Rate</div>
              <div className="text-sm text-orange-600 mt-1">
                {sendGridAnalytics.callsBooked} calls booked
              </div>
            </div>

            <div className="text-center p-4 border rounded-lg">
              <MessageSquare className="h-8 w-8 text-blue-700 mx-auto mb-2" />
              <div className="font-medium">HeyReach LinkedIn</div>
              <div className="text-2xl font-bold mt-2">{heyReachAnalytics.positiveReplyRate}%</div>
              <div className="text-sm text-gray-500">Positive Reply Rate</div>
              <div className="text-sm text-orange-600 mt-1">
                {heyReachAnalytics.callsBooked} calls booked
              </div>
            </div>

            <div className="text-center p-4 border rounded-lg">
              <Smartphone className="h-8 w-8 text-green-600 mx-auto mb-2" />
              <div className="font-medium">Twilio SMS</div>
              <div className="text-2xl font-bold mt-2">{twilioAnalytics.positiveReplyRate}%</div>
              <div className="text-sm text-gray-500">Positive Reply Rate</div>
              <div className="text-sm text-orange-600 mt-1">
                {twilioAnalytics.callsBooked} calls booked
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Best Performing Content Section */}
      <Card>
        <CardHeader>
          <CardTitle>Best Performing Content</CardTitle>
          <p className="text-sm text-gray-600">Top-performing messages, subject lines, and prompts across all channels</p>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-3">
            {/* Email Best Performers */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2 mb-3">
                <Mail className="h-5 w-5 text-blue-600" />
                <h3 className="font-semibold">Email (SendGrid)</h3>
              </div>
              
              <div className="space-y-3">
                <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="text-xs font-medium text-blue-600 mb-1">BEST SUBJECT LINE</div>
                  <div className="text-sm font-medium mb-1">{sendGridAnalytics.bestSubjectLine}</div>
                  <div className="text-xs text-gray-600">
                    {sendGridAnalytics.bestSubjectOpenRate}% open rate • 89 opens
                  </div>
                </div>

                <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                  <div className="text-xs font-medium text-green-600 mb-1">BEST FIRST MESSAGE</div>
                  <div className="text-sm font-medium mb-1">
                    "Hi {"{{firstName}}"}, I noticed your company's recent growth in the tech sector. Would you be interested in a 15-minute chat about optimizing your financial strategy?"
                  </div>
                  <div className="text-xs text-gray-600">
                    12.3% reply rate • 23 positive replies
                  </div>
                </div>

                <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
                  <div className="text-xs font-medium text-purple-600 mb-1">BEST AI PROMPT</div>
                  <div className="text-sm font-medium mb-1">
                    "Write a personalized email for a {"{{title}}"} at {"{{company}}"} in the {"{{industry}}"} industry, focusing on their potential need for financial planning services."
                  </div>
                  <div className="text-xs text-gray-600">
                    8.7% reply rate • Generated 156 emails
                  </div>
                </div>
              </div>
            </div>

            {/* LinkedIn Best Performers */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2 mb-3">
                <MessageSquare className="h-5 w-5 text-blue-700" />
                <h3 className="font-semibold">LinkedIn (HeyReach)</h3>
              </div>
              
              <div className="space-y-3">
                <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="text-xs font-medium text-blue-600 mb-1">BEST CONNECTION REQUEST</div>
                  <div className="text-sm font-medium mb-1">{heyReachAnalytics.bestConnectionMessage}</div>
                  <div className="text-xs text-gray-600">
                    {heyReachAnalytics.bestConnectionRate}% acceptance rate • 127 connections
                  </div>
                </div>

                <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                  <div className="text-xs font-medium text-green-600 mb-1">BEST FIRST MESSAGE</div>
                  <div className="text-sm font-medium mb-1">
                    "Thanks for connecting, {"{{firstName}}"}! I help {"{{title}}"}s at companies like {"{{company}}"} optimize their wealth management strategies. Mind if I share a quick insight?"
                  </div>
                  <div className="text-xs text-gray-600">
                    34.2% reply rate • 67 positive replies
                  </div>
                </div>

                <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
                  <div className="text-xs font-medium text-purple-600 mb-1">BEST AI PROMPT</div>
                  <div className="text-sm font-medium mb-1">
                    "Create a LinkedIn connection request for a {"{{title}}"} at {"{{company}}"}, mentioning their recent {"{{recent_activity}}"} and how our financial services could benefit their business goals."
                  </div>
                  <div className="text-xs text-gray-600">
                    71.4% acceptance rate • Generated 203 requests
                  </div>
                </div>
              </div>
            </div>

            {/* SMS Best Performers */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2 mb-3">
                <Smartphone className="h-5 w-5 text-green-600" />
                <h3 className="font-semibold">SMS (Twilio)</h3>
              </div>
              
              <div className="space-y-3">
                <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                  <div className="text-xs font-medium text-green-600 mb-1">BEST FIRST MESSAGE</div>
                  <div className="text-sm font-medium mb-1">{twilioAnalytics.bestMessage}</div>
                  <div className="text-xs text-gray-600">
                    {twilioAnalytics.bestReplyRate}% reply rate • 34 positive replies
                  </div>
                </div>

                <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="text-xs font-medium text-blue-600 mb-1">BEST FOLLOW-UP MESSAGE</div>
                  <div className="text-sm font-medium mb-1">
                    "Hi {"{{firstName}}"}, following up on my message about financial planning. Would a quick 10-min call work this week? Best, [Your Name]"
                  </div>
                  <div className="text-xs text-gray-600">
                    15.6% reply rate • 28 positive replies
                  </div>
                </div>

                <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
                  <div className="text-xs font-medium text-purple-600 mb-1">BEST AI PROMPT</div>
                  <div className="text-sm font-medium mb-1">
                    "Generate a concise SMS (under 160 chars) for a {"{{title}}"} at {"{{company}}"}, mentioning their potential interest in {"{{service_type}}"} based on their company size and industry."
                  </div>
                  <div className="text-xs text-gray-600">
                    11.8% reply rate • Generated 89 messages
                  </div>
                </div>
              </div>
            </div>
          </div>

          
        </CardContent>
      </Card>

      {/* Upload New Leads Dialog */}
      <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[85vh] overflow-y-auto overflow-x-hidden">
          <DialogHeader>
            <DialogTitle>Upload New Leads to Campaign</DialogTitle>
            <DialogDescription>
              Add new leads to the "{campaignData.name}" campaign by uploading a CSV file.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 max-w-full overflow-hidden">
            {uploadStep === 1 && (
              <div className="space-y-4">
                <div className="text-sm text-gray-600">
                  Upload a CSV file with your leads. Make sure it includes Name and Email columns.
                </div>
                <div
                  {...getRootProps()}
                  className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors max-w-full ${
                    isDragActive ? "border-blue-400 bg-blue-50" : "border-gray-300 hover:border-gray-400"
                  }`}
                >
                  <input {...getInputProps()} />
                  <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                  {isDragActive ? (
                    <p>Drop the CSV file here...</p>
                  ) : (
                    <div>
                      <p className="text-lg font-medium">Drag & drop a CSV file here</p>
                      <p className="text-sm text-gray-500 mt-1">or click to select a file</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {uploadStep === 2 && csvHeaders.length > 0 && (
              <div className="space-y-4 max-w-full">
                {/* File Info and Change File Button */}
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Upload className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">{uploadedFile?.name}</p>
                      <p className="text-xs text-gray-500">
                        {uploadedFile?.size ? `${(uploadedFile.size / 1024).toFixed(1)} KB` : 'Unknown size'} • {csvData.length} rows
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setUploadedFile(null)
                      setCsvData([])
                      setCsvHeaders([])
                      setColumnMapping({})
                      setUploadStep(1)
                    }}
                  >
                    <Upload className="mr-2 h-4 w-4" />
                    Upload Different File
                  </Button>
                </div>

                <div>
                  <Label className="text-base font-medium">Map CSV Columns</Label>
                  <p className="text-sm text-gray-600 mt-1">
                    Map each CSV column to the appropriate field type. Name and Email are required.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-2 max-w-full">
                  {csvHeaders.map((header, index) => (
                    <div key={index} className="space-y-2 min-w-0">
                      <Label htmlFor={`mapping-${index}`} className="text-sm font-medium truncate" title={header}>
                        {header}
                      </Label>
                      <Select onValueChange={(value) => handleColumnMapping(header, value)}>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select field type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="skip">Skip this column</SelectItem>
                          <SelectItem value="name">Name</SelectItem>
                          <SelectItem value="email">Email</SelectItem>
                          <SelectItem value="company">Company</SelectItem>
                          <SelectItem value="title">Job Title</SelectItem>
                          <SelectItem value="phone">Phone</SelectItem>
                          <SelectItem value="linkedin">LinkedIn</SelectItem>
                          <SelectItem value="location">Location</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  ))}
                </div>

                <div className="space-y-4">
                  <Label className="text-base font-medium">CSV Preview (First 5 rows)</Label>
                  <div className="max-w-full overflow-x-auto">
                    <Table className="min-w-[500px] table-fixed">
                      <TableHeader>
                        <TableRow>
                          {csvHeaders.map((header, index) => (
                            <TableHead key={index} className="w-32 min-w-24 max-w-40">
                              <div className="truncate" title={header}>
                                {header}
                              </div>
                            </TableHead>
                          ))}
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {csvData.slice(0, 5).map((row, rowIndex) => (
                          <TableRow key={rowIndex}>
                            {row.map((cell, cellIndex) => (
                              <TableCell key={cellIndex} className="w-32 min-w-24 max-w-40">
                                <div className="truncate" title={cell}>
                                  {cell}
                                </div>
                              </TableCell>
                            ))}
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>

                <div className="flex space-x-2">
                  <Button variant="outline" onClick={resetUploadDialog}>
                    Cancel
                  </Button>
                  <Button 
                    onClick={handleProcessLeads}
                    disabled={!Object.values(columnMapping).includes('name') || !Object.values(columnMapping).includes('email')}
                  >
                    Process Leads
                  </Button>
                </div>
              </div>
            )}

            {uploadStep === 3 && (
              <div className="text-center py-8 max-w-full">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <div className="text-lg font-medium mb-2">Processing leads...</div>
                <div className="text-sm text-gray-600 mb-4">
                  Uploading and validating your CSV data
                </div>
                <ModernProgressBar
              value={uploadProgress}
              max={100}
              variant="primary"
              size="md"
              showAnimation={true}
              showLabel={true}
              label="Upload Progress"
              showPercentage={true}
              showIcon={true}
              status="loading"
              animated={true}
              striped={true}
            />
                <div className="text-sm text-gray-500 mt-2">{uploadProgress}% complete</div>
              </div>
            )}

            {uploadStep === 4 && uploadResults && (
              <div className="space-y-4 max-w-full">
                <div className="text-center">
                  <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-4" />
                  <div className="text-lg font-medium">Upload Complete!</div>
                  <div className="text-sm text-gray-600">
                    Your leads have been successfully added to the campaign.
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 text-center">
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">{uploadResults.total}</div>
                    <div className="text-sm text-gray-600">Total Rows</div>
                  </div>
                  <div className="p-3 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{uploadResults.valid}</div>
                    <div className="text-sm text-gray-600">Valid Leads</div>
                  </div>
                  <div className="p-3 bg-red-50 rounded-lg">
                    <div className="text-2xl font-bold text-red-600">{uploadResults.invalid}</div>
                    <div className="text-sm text-gray-600">Invalid Rows</div>
                  </div>
                </div>

                {uploadResults.issues && uploadResults.issues.length > 0 && (
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Issues Found:</Label>
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 space-y-1">
                      {uploadResults.issues.map((issue: string, index: number) => (
                        <div key={index} className="text-sm text-yellow-800">
                          • {issue}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex space-x-2">
                  <Button variant="outline" onClick={resetUploadDialog}>
                    Upload Another File
                  </Button>
                  <Button onClick={() => setIsUploadDialogOpen(false)}>
                    Close
                  </Button>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
