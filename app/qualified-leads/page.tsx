"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Search,
  Calendar,
  Building,
  User,
  Mail,
  Phone,
  MoreHorizontal,
  Clock,
  MessageSquare,
  Tag,
  Filter,
} from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

// Mock lead data
const leads = [
  {
    id: 1,
    name: "Sarah Johnson",
    company: "TechGrowth Inc",
    title: "VP of Marketing",
    email: "sarah@techgrowth.com",
    phone: "+1 (555) 123-4567",
    linkedin: "linkedin.com/in/sarahjohnson",
    status: "new",
    tags: ["$5K budget", "Urgent"],
    lastInteraction: "Replied to email, interested in demo",
    date: "2023-06-15",
    avatar: "",
  },
  {
    id: 2,
    name: "Michael Chen",
    company: "Innovate Solutions",
    title: "CTO",
    email: "michael@innovatesolutions.com",
    phone: "+1 (555) 987-6543",
    linkedin: "linkedin.com/in/michaelchen",
    status: "contacted",
    tags: ["Enterprise", "Q3 Priority"],
    lastInteraction: "Scheduled initial call for next week",
    date: "2023-06-12",
    avatar: "",
  },
  {
    id: 3,
    name: "Jessica Miller",
    company: "Global Retail Group",
    title: "Director of Operations",
    email: "jessica@globalretail.com",
    phone: "+1 (555) 456-7890",
    linkedin: "linkedin.com/in/jessicamiller",
    status: "booking",
    tags: ["$10K budget", "Expansion"],
    lastInteraction: "Requested proposal after demo",
    date: "2023-06-10",
    avatar: "",
  },
  {
    id: 4,
    name: "David Wilson",
    company: "Finance Partners LLC",
    title: "CFO",
    email: "david@financepartners.com",
    phone: "+1 (555) 789-0123",
    linkedin: "linkedin.com/in/davidwilson",
    status: "new",
    tags: ["Enterprise", "Referral"],
    lastInteraction: "Opened email, no response yet",
    date: "2023-06-14",
    avatar: "",
  },
  {
    id: 5,
    name: "Amanda Rodriguez",
    company: "Healthcare Innovations",
    title: "Head of Product",
    email: "amanda@healthcareinnovations.com",
    phone: "+1 (555) 234-5678",
    linkedin: "linkedin.com/in/amandarodriguez",
    status: "contacted",
    tags: ["Healthcare", "Integration needed"],
    lastInteraction: "Discussed requirements via email",
    date: "2023-06-11",
    avatar: "",
  },
  {
    id: 6,
    name: "Robert Taylor",
    company: "EdTech Platforms",
    title: "CEO",
    email: "robert@edtechplatforms.com",
    phone: "+1 (555) 345-6789",
    linkedin: "linkedin.com/in/roberttaylor",
    status: "booking",
    tags: ["$20K budget", "Urgent"],
    lastInteraction: "Demo completed, discussing next steps",
    date: "2023-06-09",
    avatar: "",
  },
]

export default function QualifiedLeadsPage() {
  const [activeTab, setActiveTab] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [isBookingDialogOpen, setIsBookingDialogOpen] = useState(false)
  const [selectedLead, setSelectedLead] = useState<(typeof leads)[0] | null>(null)

  const filteredLeads = leads.filter((lead) => {
    // Filter by status if not "all"
    if (activeTab !== "all" && lead.status !== activeTab) {
      return false
    }

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      return (
        lead.name.toLowerCase().includes(query) ||
        lead.company.toLowerCase().includes(query) ||
        lead.title.toLowerCase().includes(query) ||
        lead.email.toLowerCase().includes(query)
      )
    }

    return true
  })

  const handleBookMeeting = (lead: (typeof leads)[0]) => {
    setSelectedLead(lead)
    setIsBookingDialogOpen(true)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Qualified Leads</h2>
        <div className="flex items-center space-x-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
            <Input
              type="search"
              placeholder="Search leads..."
              className="pl-8 w-[250px]"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button variant="outline" size="icon">
            <Filter className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">All Leads</TabsTrigger>
          <TabsTrigger value="new">Newly Qualified</TabsTrigger>
          <TabsTrigger value="contacted">Contacted</TabsTrigger>
          <TabsTrigger value="booking">Booking Pending</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredLeads.map((lead) => (
          <Card key={lead.id} className="overflow-hidden">
            <CardHeader className="pb-3 flex flex-row items-start justify-between">
              <div className="flex items-start space-x-3">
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
                  <div className="flex items-center text-sm text-gray-500 mt-1">
                    <Building className="h-3.5 w-3.5 mr-1" />
                    <span>{lead.company}</span>
                  </div>
                </div>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem>View Profile</DropdownMenuItem>
                  <DropdownMenuItem>Send Email</DropdownMenuItem>
                  <DropdownMenuItem>Add Note</DropdownMenuItem>
                  <DropdownMenuItem>Mark Not a Fit</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </CardHeader>
            <CardContent className="pb-3 space-y-4">
              <div className="flex flex-wrap gap-2">
                <Badge
                  variant={lead.status === "new" ? "default" : lead.status === "contacted" ? "secondary" : "outline"}
                >
                  {lead.status === "new" ? "New Lead" : lead.status === "contacted" ? "Contacted" : "Booking Pending"}
                </Badge>
                {lead.tags.map((tag, index) => (
                  <Badge key={index} variant="outline" className="flex items-center gap-1">
                    <Tag className="h-3 w-3" />
                    <span>{tag}</span>
                  </Badge>
                ))}
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-center text-gray-700">
                  <User className="h-4 w-4 mr-2 text-gray-500" />
                  <span>{lead.title}</span>
                </div>
                <div className="flex items-center text-gray-700">
                  <Mail className="h-4 w-4 mr-2 text-gray-500" />
                  <span>{lead.email}</span>
                </div>
                <div className="flex items-center text-gray-700">
                  <Phone className="h-4 w-4 mr-2 text-gray-500" />
                  <span>{lead.phone}</span>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center text-sm font-medium">
                  <MessageSquare className="h-4 w-4 mr-2 text-gray-500" />
                  <span>Last Interaction</span>
                </div>
                <p className="text-sm text-gray-600">{lead.lastInteraction}</p>
                <div className="flex items-center text-xs text-gray-500 mt-1">
                  <Clock className="h-3.5 w-3.5 mr-1" />
                  <span>{new Date(lead.date).toLocaleDateString()}</span>
                </div>
              </div>
            </CardContent>
            <div className="px-6 py-3 bg-gray-50 border-t">
              <Button
                className="w-full"
                variant={lead.status === "booking" ? "default" : "outline"}
                onClick={() => handleBookMeeting(lead)}
              >
                <Calendar className="mr-2 h-4 w-4" />
                Book Meeting
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <Dialog open={isBookingDialogOpen} onOpenChange={setIsBookingDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Schedule Meeting</DialogTitle>
            <DialogDescription>
              {selectedLead && `Book a meeting with ${selectedLead.name} from ${selectedLead.company}`}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="meeting-type">Meeting Type</Label>
              <Select defaultValue="product-demo">
                <SelectTrigger id="meeting-type">
                  <SelectValue placeholder="Select meeting type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="product-demo">Product Demo (30 min)</SelectItem>
                  <SelectItem value="discovery">Discovery Call (45 min)</SelectItem>
                  <SelectItem value="proposal">Proposal Review (60 min)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="meeting-date">Date</Label>
                <Input id="meeting-date" type="date" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="meeting-time">Time</Label>
                <Select>
                  <SelectTrigger id="meeting-time">
                    <SelectValue placeholder="Select time" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="9:00">9:00 AM</SelectItem>
                    <SelectItem value="9:30">9:30 AM</SelectItem>
                    <SelectItem value="10:00">10:00 AM</SelectItem>
                    <SelectItem value="10:30">10:30 AM</SelectItem>
                    <SelectItem value="11:00">11:00 AM</SelectItem>
                    <SelectItem value="11:30">11:30 AM</SelectItem>
                    <SelectItem value="13:00">1:00 PM</SelectItem>
                    <SelectItem value="13:30">1:30 PM</SelectItem>
                    <SelectItem value="14:00">2:00 PM</SelectItem>
                    <SelectItem value="14:30">2:30 PM</SelectItem>
                    <SelectItem value="15:00">3:00 PM</SelectItem>
                    <SelectItem value="15:30">3:30 PM</SelectItem>
                    <SelectItem value="16:00">4:00 PM</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="meeting-notes">Meeting Notes</Label>
              <Textarea
                id="meeting-notes"
                placeholder="Add any preparation notes or agenda items..."
                className="min-h-[100px]"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsBookingDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => setIsBookingDialogOpen(false)}>Schedule Meeting</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
