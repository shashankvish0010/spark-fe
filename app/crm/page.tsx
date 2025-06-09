"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import {
  Search,
  Filter,
  MoreHorizontal,
  User,
  Mail,
  Phone,
  MessageSquare,
  TrendingUp,
  Star,
  DollarSign,
  MapPin,
  ExternalLink,
  Plus,
  Edit,
  Eye,
  Download,
  FileText,
} from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

// Mock CRM data with form submissions
const crmLeads = [
  {
    id: 1,
    name: "Sarah Johnson",
    email: "sarah@techgrowth.com",
    phone: "+1 (555) 123-4567",
    linkedin: "linkedin.com/in/sarahjohnson",
    company: "TechGrowth Inc",
    title: "VP of Marketing",
    location: "San Francisco, CA",
    avatar: "",
    leadScore: 85,
    entryPoint: "LinkedIn Post Engagement",
    predictedNeed: "Tax Planning & Investment Strategy",
    nextAction: "Schedule portfolio review call",
    assignedTo: "Michael Chen",
    status: "hot",
    lastContact: "2023-06-15",
    source: "Outreach",
    channelHistory: [
      { channel: "LinkedIn", interactions: 8, lastActivity: "2023-06-15" },
      { channel: "Email", interactions: 5, lastActivity: "2023-06-14" },
      { channel: "Phone", interactions: 2, lastActivity: "2023-06-10" },
    ],
    timeline: [
      { date: "2023-06-15", action: "Replied to email", channel: "Email", status: "replied" },
      { date: "2023-06-14", action: "Sent follow-up email", channel: "Email", status: "sent" },
      { date: "2023-06-12", action: "Connected on LinkedIn", channel: "LinkedIn", status: "replied" },
      { date: "2023-06-10", action: "Initial outreach call", channel: "Phone", status: "replied" },
    ],
    tags: ["High Net Worth", "Tech Executive", "Q3 Priority"],
    estimatedValue: "$250K",
    formData: null,
  },
  {
    id: 2,
    name: "Robert Martinez",
    email: "robert@globalfinance.com",
    phone: "+1 (555) 987-6543",
    linkedin: "linkedin.com/in/robertmartinez",
    company: "Global Finance Corp",
    title: "CFO",
    location: "New York, NY",
    avatar: "",
    leadScore: 72,
    entryPoint: "Referral from existing client",
    predictedNeed: "Cross-border Investment Solutions",
    nextAction: "Send investment proposal",
    assignedTo: "Sarah Wilson",
    status: "warm",
    lastContact: "2023-06-12",
    source: "Outreach",
    channelHistory: [
      { channel: "Email", interactions: 6, lastActivity: "2023-06-12" },
      { channel: "LinkedIn", interactions: 3, lastActivity: "2023-06-11" },
      { channel: "Phone", interactions: 1, lastActivity: "2023-06-08" },
    ],
    timeline: [
      { date: "2023-06-12", action: "Sent market analysis", channel: "Email", status: "sent" },
      { date: "2023-06-11", action: "LinkedIn message", channel: "LinkedIn", status: "ignored" },
      { date: "2023-06-08", action: "Discovery call completed", channel: "Phone", status: "replied" },
    ],
    tags: ["Enterprise", "International", "Referral"],
    estimatedValue: "$500K",
    formData: null,
  },
  {
    id: 3,
    name: "Amanda Chen",
    email: "amanda@innovatevc.com",
    phone: "+1 (555) 456-7890",
    linkedin: "linkedin.com/in/amandachen",
    company: "Innovate Ventures",
    title: "Managing Partner",
    location: "Austin, TX",
    avatar: "",
    leadScore: 91,
    entryPoint: "Webinar Attendance",
    predictedNeed: "Portfolio Diversification & Risk Management",
    nextAction: "Prepare custom investment strategy",
    assignedTo: "David Kim",
    status: "hot",
    lastContact: "2023-06-16",
    source: "Outreach",
    channelHistory: [
      { channel: "Email", interactions: 12, lastActivity: "2023-06-16" },
      { channel: "LinkedIn", interactions: 7, lastActivity: "2023-06-15" },
      { channel: "Phone", interactions: 4, lastActivity: "2023-06-14" },
      { channel: "WhatsApp", interactions: 3, lastActivity: "2023-06-13" },
    ],
    timeline: [
      { date: "2023-06-16", action: "Requested proposal", channel: "Email", status: "replied" },
      { date: "2023-06-15", action: "LinkedIn engagement", channel: "LinkedIn", status: "replied" },
      { date: "2023-06-14", action: "Strategy call", channel: "Phone", status: "replied" },
      { date: "2023-06-13", action: "WhatsApp follow-up", channel: "WhatsApp", status: "replied" },
    ],
    tags: ["VC Partner", "High Value", "Active Investor"],
    estimatedValue: "$1.2M",
    formData: null,
  },
  // New form submission leads
  {
    id: 4,
    name: "Jennifer Walsh",
    email: "jennifer.walsh@email.com",
    phone: "+1 (555) 234-5678",
    linkedin: "",
    company: "Self-Employed",
    title: "Business Owner",
    location: "Miami, FL",
    avatar: "",
    leadScore: 78,
    entryPoint: "Website Contact Form",
    predictedNeed: "Retirement Planning & Tax Optimization",
    nextAction: "Schedule initial consultation",
    assignedTo: "Lisa Rodriguez",
    status: "warm",
    lastContact: "2023-06-17",
    source: "Form",
    channelHistory: [{ channel: "Form", interactions: 1, lastActivity: "2023-06-17" }],
    timeline: [{ date: "2023-06-17", action: "Submitted contact form", channel: "Form", status: "received" }],
    tags: ["Form Lead", "Business Owner", "Retirement Planning"],
    estimatedValue: "$180K",
    formData: {
      submissionId: "tally_001",
      submissionDate: "2023-06-17T14:30:00Z",
      formName: "Wealth Management Consultation Request",
      responses: {
        "Full Name": "Jennifer Walsh",
        "Email Address": "jennifer.walsh@email.com",
        "Phone Number": "+1 (555) 234-5678",
        "Current Role": "Business Owner",
        Company: "Self-Employed",
        Location: "Miami, FL",
        "Annual Income": "$150,000 - $250,000",
        "Investment Experience": "Intermediate",
        "Primary Financial Goal": "Retirement Planning",
        "Secondary Goals": "Tax Optimization, Estate Planning",
        "Current Assets": "$500,000 - $1,000,000",
        "Risk Tolerance": "Moderate",
        "Investment Timeline": "10-15 years",
        "Preferred Contact Method": "Email",
        "Best Time to Contact": "Weekday mornings",
        "Additional Comments":
          "Looking to optimize my business tax strategy and plan for retirement. Interested in diversifying my portfolio beyond real estate.",
      },
    },
  },
  {
    id: 5,
    name: "Marcus Thompson",
    email: "marcus.thompson@techcorp.com",
    phone: "+1 (555) 345-6789",
    linkedin: "linkedin.com/in/marcusthompson",
    company: "TechCorp Solutions",
    title: "Senior Software Engineer",
    location: "Seattle, WA",
    avatar: "",
    leadScore: 82,
    entryPoint: "Financial Planning Quiz",
    predictedNeed: "Stock Options & Equity Planning",
    nextAction: "Send equity planning guide",
    assignedTo: "Michael Chen",
    status: "hot",
    lastContact: "2023-06-18",
    source: "Form",
    channelHistory: [{ channel: "Form", interactions: 1, lastActivity: "2023-06-18" }],
    timeline: [
      { date: "2023-06-18", action: "Completed financial planning quiz", channel: "Form", status: "received" },
    ],
    tags: ["Form Lead", "Tech Professional", "Stock Options"],
    estimatedValue: "$320K",
    formData: {
      submissionId: "typeform_002",
      submissionDate: "2023-06-18T09:15:00Z",
      formName: "Financial Planning Assessment",
      responses: {
        "Full Name": "Marcus Thompson",
        "Email Address": "marcus.thompson@techcorp.com",
        "Phone Number": "+1 (555) 345-6789",
        "Current Role": "Senior Software Engineer",
        Company: "TechCorp Solutions",
        Location: "Seattle, WA",
        "Annual Income": "$200,000 - $300,000",
        "Stock Options Value": "$500,000 - $1,000,000",
        "Vesting Schedule": "4-year vesting, 25% per year",
        "Primary Concern": "Tax implications of stock option exercise",
        "Investment Experience": "Beginner",
        "Current Savings": "$100,000 - $250,000",
        Debt: "Mortgage only",
        "Financial Goals": "Maximize stock option value, Buy investment property",
        "Risk Tolerance": "Moderate to High",
        "Preferred Meeting Type": "Video call",
        Urgency: "Within 2 weeks",
        "How did you hear about us": "Google search",
      },
    },
  },
  {
    id: 6,
    name: "Dr. Patricia Kim",
    email: "patricia.kim@medicalpractice.com",
    phone: "+1 (555) 456-7890",
    linkedin: "",
    company: "Kim Medical Practice",
    title: "Physician",
    location: "Los Angeles, CA",
    avatar: "",
    leadScore: 88,
    entryPoint: "High Net Worth Assessment Form",
    predictedNeed: "Practice Sale Planning & Asset Protection",
    nextAction: "Schedule practice valuation consultation",
    assignedTo: "David Kim",
    status: "hot",
    lastContact: "2023-06-19",
    source: "Form",
    channelHistory: [{ channel: "Form", interactions: 1, lastActivity: "2023-06-19" }],
    timeline: [{ date: "2023-06-19", action: "Submitted HNW assessment", channel: "Form", status: "received" }],
    tags: ["Form Lead", "High Net Worth", "Medical Professional", "Practice Sale"],
    estimatedValue: "$750K",
    formData: {
      submissionId: "tally_003",
      submissionDate: "2023-06-19T16:45:00Z",
      formName: "High Net Worth Financial Assessment",
      responses: {
        "Full Name": "Dr. Patricia Kim",
        "Email Address": "patricia.kim@medicalpractice.com",
        "Phone Number": "+1 (555) 456-7890",
        "Professional Title": "Physician",
        "Practice Name": "Kim Medical Practice",
        Location: "Los Angeles, CA",
        "Annual Income": "$500,000+",
        "Practice Value": "$2,000,000 - $5,000,000",
        "Retirement Timeline": "5-7 years",
        "Primary Objective": "Practice sale planning",
        "Secondary Objectives": "Asset protection, Tax minimization, Estate planning",
        "Current Net Worth": "$3,000,000 - $5,000,000",
        "Investment Portfolio": "$1,000,000 - $2,000,000",
        "Real Estate Holdings": "Primary residence + 2 investment properties",
        "Business Structure": "Professional Corporation",
        "Estate Planning Status": "Basic will only",
        "Risk Tolerance": "Conservative to Moderate",
        "Preferred Advisor Type": "Fee-only fiduciary",
        "Meeting Preference": "In-person at office",
        Availability: "Weekday evenings or weekends",
      },
    },
  },
]

const advisors = [
  { id: 1, name: "Michael Chen", leads: 12, avatar: "" },
  { id: 2, name: "Sarah Wilson", leads: 8, avatar: "" },
  { id: 3, name: "David Kim", leads: 15, avatar: "" },
  { id: 4, name: "Lisa Rodriguez", leads: 6, avatar: "" },
]

export default function CRMPage() {
  const [activeTab, setActiveTab] = useState("overview")
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [sourceFilter, setSourceFilter] = useState("all")
  const [selectedLead, setSelectedLead] = useState<(typeof crmLeads)[0] | null>(null)
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false)

  const filteredLeads = crmLeads.filter((lead) => {
    const matchesSearch =
      searchQuery === "" ||
      lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.email.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesStatus = statusFilter === "all" || lead.status === statusFilter
    const matchesSource = sourceFilter === "all" || lead.source === sourceFilter

    return matchesSearch && matchesStatus && matchesSource
  })

  const formLeads = crmLeads.filter((lead) => lead.source === "Form")

  const handleViewDetails = (lead: (typeof crmLeads)[0]) => {
    setSelectedLead(lead)
    setIsDetailDialogOpen(true)
  }

  const handleDownloadFormLeads = () => {
    const csvHeaders = [
      "Name",
      "Email",
      "Phone",
      "Company",
      "Title",
      "Location",
      "Lead Score",
      "Status",
      "Estimated Value",
      "Submission Date",
      "Form Name",
    ]

    // Get all unique form field names
    const allFormFields = new Set<string>()
    formLeads.forEach((lead) => {
      if (lead.formData?.responses) {
        Object.keys(lead.formData.responses).forEach((field) => allFormFields.add(field))
      }
    })

    const formFieldHeaders = Array.from(allFormFields)
    const allHeaders = [...csvHeaders, ...formFieldHeaders]

    const csvData = formLeads.map((lead) => {
      const basicData = [
        lead.name,
        lead.email,
        lead.phone,
        lead.company,
        lead.title,
        lead.location,
        lead.leadScore,
        lead.status,
        lead.estimatedValue,
        lead.formData?.submissionDate || "",
        lead.formData?.formName || "",
      ]

      const formData = formFieldHeaders.map((field) => lead.formData?.responses?.[field] || "")

      return [...basicData, ...formData]
    })

    const csvContent = [allHeaders, ...csvData].map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `form-leads-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600 bg-green-100"
    if (score >= 60) return "text-yellow-600 bg-yellow-100"
    return "text-red-600 bg-red-100"
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "hot":
        return "bg-red-100 text-red-800 border-red-200"
      case "warm":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "cold":
        return "bg-blue-100 text-blue-800 border-blue-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const getSourceColor = (source: string) => {
    switch (source) {
      case "Form":
        return "bg-purple-100 text-purple-800 border-purple-200"
      case "Outreach":
        return "bg-blue-100 text-blue-800 border-blue-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">CRM Hub</h2>
          <p className="text-gray-600">Central hub for all lead data and relationship management</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={handleDownloadFormLeads}>
            <Download className="mr-2 h-4 w-4" />
            Download Form Leads CSV
          </Button>
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add Lead
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Leads</CardTitle>
            <User className="h-4 w-4 text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{crmLeads.length}</div>
            <p className="text-xs text-gray-500">+12% from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Form Leads</CardTitle>
            <FileText className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{formLeads.length}</div>
            <p className="text-xs text-gray-500">From Tally/Typeform</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Hot Leads</CardTitle>
            <TrendingUp className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {crmLeads.filter((lead) => lead.status === "hot").length}
            </div>
            <p className="text-xs text-gray-500">Requiring immediate attention</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Avg Lead Score</CardTitle>
            <Star className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Math.round(crmLeads.reduce((sum, lead) => sum + lead.leadScore, 0) / crmLeads.length)}
            </div>
            <p className="text-xs text-gray-500">+5 points this week</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Pipeline Value</CardTitle>
            <DollarSign className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">$3.2M</div>
            <p className="text-xs text-gray-500">Estimated total value</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Lead Overview</TabsTrigger>
          <TabsTrigger value="form-leads">Form Submissions</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="assignments">Assignments</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Filters */}
          <div className="flex items-center space-x-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
              <Input
                type="search"
                placeholder="Search leads..."
                className="pl-8"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="hot">Hot Leads</SelectItem>
                <SelectItem value="warm">Warm Leads</SelectItem>
                <SelectItem value="cold">Cold Leads</SelectItem>
              </SelectContent>
            </Select>
            <Select value={sourceFilter} onValueChange={setSourceFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by source" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sources</SelectItem>
                <SelectItem value="Form">Form Submissions</SelectItem>
                <SelectItem value="Outreach">Outreach</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon">
              <Filter className="h-4 w-4" />
            </Button>
          </div>

          {/* Leads Table */}
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Contact</TableHead>
                    <TableHead>Lead Score</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Source</TableHead>
                    <TableHead>Entry Point</TableHead>
                    <TableHead>Predicted Need</TableHead>
                    <TableHead>Assigned To</TableHead>
                    <TableHead>Est. Value</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredLeads.map((lead) => (
                    <TableRow key={lead.id}>
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={lead.avatar || "/placeholder.svg"} alt={lead.name} />
                            <AvatarFallback>
                              {lead.name
                                .split(" ")
                                .map((n) => n[0])
                                .join("")}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium">{lead.name}</div>
                            <div className="text-sm text-gray-500">{lead.company}</div>
                            <div className="text-xs text-gray-400">{lead.title}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <div
                            className={`px-2 py-1 rounded-full text-xs font-medium ${getScoreColor(lead.leadScore)}`}
                          >
                            {lead.leadScore}
                          </div>
                          <Progress value={lead.leadScore} className="w-16 h-2" />
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={getStatusColor(lead.status)}>
                          {lead.status.toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={getSourceColor(lead.source)}>
                          {lead.source}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">{lead.entryPoint}</div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm max-w-[200px] truncate">{lead.predictedNeed}</div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">{lead.assignedTo}</div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium text-green-600">{lead.estimatedValue}</div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end space-x-1">
                          <Button variant="ghost" size="icon" onClick={() => handleViewDetails(lead)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem>Send Email</DropdownMenuItem>
                              <DropdownMenuItem>Schedule Call</DropdownMenuItem>
                              <DropdownMenuItem>Add Note</DropdownMenuItem>
                              <DropdownMenuItem>Change Status</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="form-leads" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">Form Submissions</h3>
              <p className="text-sm text-gray-600">Leads captured from Tally/Typeform integrations</p>
            </div>
            <Button onClick={handleDownloadFormLeads}>
              <Download className="mr-2 h-4 w-4" />
              Download CSV
            </Button>
          </div>

          <div className="grid gap-6">
            {formLeads.map((lead) => (
              <Card key={lead.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={lead.avatar || "/placeholder.svg"} alt={lead.name} />
                        <AvatarFallback>
                          {lead.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <CardTitle className="text-base">{lead.name}</CardTitle>
                        <CardDescription>
                          {lead.company} • {lead.title}
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline" className={getStatusColor(lead.status)}>
                        {lead.status.toUpperCase()}
                      </Badge>
                      <Badge variant="outline" className="bg-purple-100 text-purple-800 border-purple-200">
                        Form Lead
                      </Badge>
                      <div className={`px-2 py-1 rounded-full text-xs font-medium ${getScoreColor(lead.leadScore)}`}>
                        Score: {lead.leadScore}
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <h4 className="font-medium text-sm">Contact Information</h4>
                      <div className="space-y-1 text-sm">
                        <div className="flex items-center space-x-2">
                          <Mail className="h-3 w-3 text-gray-500" />
                          <span>{lead.email}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Phone className="h-3 w-3 text-gray-500" />
                          <span>{lead.phone}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <MapPin className="h-3 w-3 text-gray-500" />
                          <span>{lead.location}</span>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <h4 className="font-medium text-sm">Form Details</h4>
                      <div className="space-y-1 text-sm">
                        <div>
                          <strong>Form:</strong> {lead.formData?.formName}
                        </div>
                        <div>
                          <strong>Submitted:</strong>{" "}
                          {lead.formData?.submissionDate
                            ? new Date(lead.formData.submissionDate).toLocaleDateString()
                            : "N/A"}
                        </div>
                        <div>
                          <strong>Predicted Need:</strong> {lead.predictedNeed}
                        </div>
                        <div>
                          <strong>Est. Value:</strong>{" "}
                          <span className="text-green-600 font-medium">{lead.estimatedValue}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {lead.formData?.responses && (
                    <div className="mt-4 pt-4 border-t">
                      <h4 className="font-medium text-sm mb-3">Form Responses</h4>
                      <div className="grid gap-3 md:grid-cols-2">
                        {Object.entries(lead.formData.responses).map(([question, answer]) => (
                          <div key={question} className="space-y-1">
                            <div className="text-xs font-medium text-gray-600">{question}</div>
                            <div className="text-sm">{answer}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-4 pt-4 border-t flex justify-between items-center">
                    <div className="text-sm text-gray-600">
                      Assigned to: <span className="font-medium">{lead.assignedTo}</span>
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm" onClick={() => handleViewDetails(lead)}>
                        View Details
                      </Button>
                      <Button size="sm">Contact Lead</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Lead Score Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">High (80-100)</span>
                    <span className="text-sm font-medium">
                      {crmLeads.filter((lead) => lead.leadScore >= 80).length} leads
                    </span>
                  </div>
                  <Progress value={60} className="h-2" />

                  <div className="flex justify-between items-center">
                    <span className="text-sm">Medium (60-79)</span>
                    <span className="text-sm font-medium">
                      {crmLeads.filter((lead) => lead.leadScore >= 60 && lead.leadScore < 80).length} leads
                    </span>
                  </div>
                  <Progress value={30} className="h-2" />

                  <div className="flex justify-between items-center">
                    <span className="text-sm">Low (0-59)</span>
                    <span className="text-sm font-medium">
                      {crmLeads.filter((lead) => lead.leadScore < 60).length} leads
                    </span>
                  </div>
                  <Progress value={10} className="h-2" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Lead Sources</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-2">
                      <FileText className="h-4 w-4 text-purple-500" />
                      <span className="text-sm">Form Submissions</span>
                    </div>
                    <span className="text-sm font-medium">{formLeads.length} leads</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-2">
                      <MessageSquare className="h-4 w-4 text-blue-500" />
                      <span className="text-sm">Outreach Campaigns</span>
                    </div>
                    <span className="text-sm font-medium">
                      {crmLeads.filter((lead) => lead.source === "Outreach").length} leads
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Channel Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-2">
                      <Mail className="h-4 w-4 text-blue-500" />
                      <span className="text-sm">Email</span>
                    </div>
                    <span className="text-sm font-medium">78% response rate</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-2">
                      <MessageSquare className="h-4 w-4 text-blue-600" />
                      <span className="text-sm">LinkedIn</span>
                    </div>
                    <span className="text-sm font-medium">65% response rate</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-2">
                      <Phone className="h-4 w-4 text-green-500" />
                      <span className="text-sm">Phone</span>
                    </div>
                    <span className="text-sm font-medium">45% response rate</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-2">
                      <FileText className="h-4 w-4 text-purple-500" />
                      <span className="text-sm">Forms</span>
                    </div>
                    <span className="text-sm font-medium">95% qualification rate</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Form Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Wealth Management Consultation</span>
                    <span className="text-sm font-medium">1 submission</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Financial Planning Assessment</span>
                    <span className="text-sm font-medium">1 submission</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">High Net Worth Assessment</span>
                    <span className="text-sm font-medium">1 submission</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="assignments" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {advisors.map((advisor) => (
              <Card key={advisor.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-center space-x-3">
                    <Avatar>
                      <AvatarImage src={advisor.avatar || "/placeholder.svg"} alt={advisor.name} />
                      <AvatarFallback>
                        {advisor.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <CardTitle className="text-base">{advisor.name}</CardTitle>
                      <CardDescription>{advisor.leads} assigned leads</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Hot Leads</span>
                      <span className="font-medium text-red-600">
                        {crmLeads.filter((lead) => lead.assignedTo === advisor.name && lead.status === "hot").length}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Warm Leads</span>
                      <span className="font-medium text-yellow-600">
                        {crmLeads.filter((lead) => lead.assignedTo === advisor.name && lead.status === "warm").length}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Form Leads</span>
                      <span className="font-medium text-purple-600">
                        {crmLeads.filter((lead) => lead.assignedTo === advisor.name && lead.source === "Form").length}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Lead Detail Dialog */}
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-3">
              <Avatar className="h-10 w-10">
                <AvatarImage src={selectedLead?.avatar || "/placeholder.svg"} alt={selectedLead?.name} />
                <AvatarFallback>
                  {selectedLead?.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </AvatarFallback>
              </Avatar>
              <div>
                <div className="text-lg font-semibold">{selectedLead?.name}</div>
                <div className="text-sm text-gray-500">
                  {selectedLead?.title} at {selectedLead?.company}
                </div>
              </div>
              <Badge variant="outline" className={selectedLead ? getSourceColor(selectedLead.source) : ""}>
                {selectedLead?.source}
              </Badge>
            </DialogTitle>
          </DialogHeader>

          {selectedLead && (
            <div className="space-y-6">
              {/* Contact Information */}
              <div className="grid gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Contact Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <Mail className="h-4 w-4 text-gray-500" />
                      <span className="text-sm">{selectedLead.email}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Phone className="h-4 w-4 text-gray-500" />
                      <span className="text-sm">{selectedLead.phone}</span>
                    </div>
                    {selectedLead.linkedin && (
                      <div className="flex items-center space-x-2">
                        <ExternalLink className="h-4 w-4 text-gray-500" />
                        <span className="text-sm">{selectedLead.linkedin}</span>
                      </div>
                    )}
                    <div className="flex items-center space-x-2">
                      <MapPin className="h-4 w-4 text-gray-500" />
                      <span className="text-sm">{selectedLead.location}</span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Strategic Insights</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <Label className="text-xs text-gray-500">Entry Point</Label>
                      <div className="text-sm">{selectedLead.entryPoint}</div>
                    </div>
                    <div>
                      <Label className="text-xs text-gray-500">Predicted Need</Label>
                      <div className="text-sm">{selectedLead.predictedNeed}</div>
                    </div>
                    <div>
                      <Label className="text-xs text-gray-500">Next Action</Label>
                      <div className="text-sm">{selectedLead.nextAction}</div>
                    </div>
                    <div>
                      <Label className="text-xs text-gray-500">Estimated Value</Label>
                      <div className="text-sm font-medium text-green-600">{selectedLead.estimatedValue}</div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Form Data (if available) */}
              {selectedLead.formData && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Form Submission Details</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="grid gap-2 md:grid-cols-3">
                        <div>
                          <Label className="text-xs text-gray-500">Form Name</Label>
                          <div className="text-sm">{selectedLead.formData.formName}</div>
                        </div>
                        <div>
                          <Label className="text-xs text-gray-500">Submission ID</Label>
                          <div className="text-sm font-mono">{selectedLead.formData.submissionId}</div>
                        </div>
                        <div>
                          <Label className="text-xs text-gray-500">Submitted</Label>
                          <div className="text-sm">
                            {new Date(selectedLead.formData.submissionDate).toLocaleString()}
                          </div>
                        </div>
                      </div>

                      <div className="border-t pt-4">
                        <h4 className="font-medium mb-3">Form Responses</h4>
                        <div className="grid gap-3 md:grid-cols-2">
                          {Object.entries(selectedLead.formData.responses).map(([question, answer]) => (
                            <div key={question} className="space-y-1">
                              <Label className="text-xs text-gray-500">{question}</Label>
                              <div className="text-sm p-2 bg-gray-50 rounded">{answer}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Channel History */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Channel History</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-4">
                    {selectedLead.channelHistory.map((channel, index) => (
                      <div key={index} className="text-center p-3 border rounded-lg">
                        <div className="text-sm font-medium">{channel.channel}</div>
                        <div className="text-2xl font-bold text-blue-600">{channel.interactions}</div>
                        <div className="text-xs text-gray-500">interactions</div>
                        <div className="text-xs text-gray-400 mt-1">
                          Last: {new Date(channel.lastActivity).toLocaleDateString()}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Interaction Timeline */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Interaction Timeline</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {selectedLead.timeline.map((interaction, index) => (
                      <div key={index} className="flex items-start space-x-3 pb-3 border-b last:border-b-0">
                        <div className="flex-shrink-0">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${
                              interaction.status === "replied"
                                ? "bg-green-100 text-green-800"
                                : interaction.status === "sent"
                                  ? "bg-blue-100 text-blue-800"
                                  : interaction.status === "received"
                                    ? "bg-purple-100 text-purple-800"
                                    : "bg-gray-100 text-gray-800"
                            }`}
                          >
                            {interaction.channel === "Email" ? (
                              <Mail className="h-3 w-3" />
                            ) : interaction.channel === "LinkedIn" ? (
                              <MessageSquare className="h-3 w-3" />
                            ) : interaction.channel === "Phone" ? (
                              <Phone className="h-3 w-3" />
                            ) : interaction.channel === "Form" ? (
                              <FileText className="h-3 w-3" />
                            ) : (
                              <MessageSquare className="h-3 w-3" />
                            )}
                          </div>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <div className="text-sm font-medium">{interaction.action}</div>
                            <div className="text-xs text-gray-500">
                              {new Date(interaction.date).toLocaleDateString()}
                            </div>
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            {interaction.channel} • {interaction.status}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Tags */}
              <div>
                <Label className="text-sm font-medium">Tags</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {selectedLead.tags.map((tag, index) => (
                    <Badge key={index} variant="outline">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDetailDialogOpen(false)}>
              Close
            </Button>
            <Button>Edit Lead</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
