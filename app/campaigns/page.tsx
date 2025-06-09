"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Plus,
  Play,
  Pause,
  Mail,
  MessageSquare,
  Smartphone,
  Calendar,
  MoreHorizontal,
  Users,
  Workflow,
  ExternalLink,
  CheckCircle,
  AlertCircle,
} from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import Link from "next/link"

// Mock campaign data
const campaigns = [
  {
    id: 1,
    name: "Tech Startups Outreach",
    description: "Targeting early-stage tech startups for product demo",
    status: "running",
    leads: 124,
    channels: ["email", "linkedin"],
    progress: 68,
    startDate: "2023-05-15",
    sequencer: "High Net Worth Outreach",
  },
  {
    id: 2,
    name: "Enterprise Decision Makers",
    description: "C-level executives at Fortune 500 companies",
    status: "paused",
    leads: 85,
    channels: ["email", "sms"],
    progress: 42,
    startDate: "2023-06-01",
    sequencer: "Quick Follow-up",
  },
  {
    id: 3,
    name: "Marketing Agencies",
    description: "Digital marketing agencies in the US",
    status: "running",
    leads: 210,
    channels: ["email", "linkedin", "sms"],
    progress: 24,
    startDate: "2023-06-10",
    sequencer: "LinkedIn + Email Combo",
  },
  {
    id: 4,
    name: "SaaS Companies",
    description: "B2B SaaS companies with 50+ employees",
    status: "draft",
    leads: 156,
    channels: ["email", "linkedin"],
    progress: 0,
    startDate: "",
    sequencer: null,
  },
]

// Mock sequencer options
const sequencerOptions = [
  { id: "seq_1", name: "High Net Worth Outreach", description: "Multi-channel sequence for high-value prospects" },
  { id: "seq_2", name: "Quick Follow-up", description: "Simple 2-step email sequence" },
  { id: "seq_3", name: "LinkedIn + Email Combo", description: "Professional networking approach" },
  { id: "seq_4", name: "SMS + Email Hybrid", description: "Text and email combination" },
]

// Mock lead lists
const leadLists = [
  { id: "list_1", name: "Tech Executives", count: 245, source: "Upload" },
  { id: "list_2", name: "Form Submissions - Q2", count: 89, source: "Forms" },
  { id: "list_3", name: "Enterprise Prospects", count: 156, source: "CRM" },
  { id: "list_4", name: "Webinar Attendees", count: 78, source: "Events" },
]

export default function CampaignsPage() {
  const [activeTab, setActiveTab] = useState("all")
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [campaignStep, setCampaignStep] = useState(1)
  const [connectedChannels, setConnectedChannels] = useState({
    email: false,
    linkedin: false,
    sms: false,
  })

  const filteredCampaigns =
    activeTab === "all"
      ? campaigns
      : campaigns.filter((campaign) =>
          activeTab === "running" ? campaign.status === "running" : campaign.status === activeTab,
        )

  const getChannelIcon = (channel: string) => {
    switch (channel) {
      case "email":
        return <Mail className="h-3 w-3" />
      case "linkedin":
        return <MessageSquare className="h-3 w-3" />
      case "sms":
        return <Smartphone className="h-3 w-3" />
      default:
        return <Mail className="h-3 w-3" />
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

  const handleConnectChannel = (channel: string) => {
    setConnectedChannels((prev) => ({
      ...prev,
      [channel]: true,
    }))
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Campaigns</h2>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              New Campaign
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[700px]">
            <DialogHeader>
              <DialogTitle>Create New Campaign</DialogTitle>
              <DialogDescription>Set up your multi-channel outreach campaign.</DialogDescription>
            </DialogHeader>

            {campaignStep === 1 && (
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Campaign Name</Label>
                  <Input id="name" placeholder="E.g., Q3 Enterprise Outreach" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea id="description" placeholder="Brief description of campaign goals and target audience" />
                </div>
              </div>
            )}

            {campaignStep === 2 && (
              <div className="grid gap-6 py-4">
                <div className="space-y-4">
                  <Label className="text-base font-medium">Connect Your Channels</Label>
                  <p className="text-sm text-gray-600">
                    Connect the channels you want to use for this campaign. You can use any combination.
                  </p>

                  {/* Email Connection */}
                  <Card className="border-2">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="p-2 rounded-full bg-blue-100">
                            <Mail className="h-5 w-5 text-blue-600" />
                          </div>
                          <div>
                            <div className="font-medium">Email (Instantly)</div>
                            <div className="text-sm text-gray-500">Connect your email accounts for outreach</div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          {connectedChannels.email ? (
                            <div className="flex items-center space-x-2 text-green-600">
                              <CheckCircle className="h-4 w-4" />
                              <span className="text-sm">Connected</span>
                            </div>
                          ) : (
                            <Button variant="outline" size="sm" onClick={() => handleConnectChannel("email")}>
                              <ExternalLink className="h-4 w-4 mr-1" />
                              Connect
                            </Button>
                          )}
                          <Switch checked={connectedChannels.email} />
                        </div>
                      </div>
                      {connectedChannels.email && (
                        <div className="mt-3 pt-3 border-t">
                          <div className="text-sm text-gray-600">
                            <strong>Connected accounts:</strong> john@wealthtree.com, sales@wealthtree.com
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* LinkedIn Connection */}
                  <Card className="border-2">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="p-2 rounded-full bg-blue-100">
                            <MessageSquare className="h-5 w-5 text-blue-700" />
                          </div>
                          <div>
                            <div className="font-medium">LinkedIn (HeyReach)</div>
                            <div className="text-sm text-gray-500">Automate LinkedIn outreach and connections</div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          {connectedChannels.linkedin ? (
                            <div className="flex items-center space-x-2 text-green-600">
                              <CheckCircle className="h-4 w-4" />
                              <span className="text-sm">Connected</span>
                            </div>
                          ) : (
                            <Button variant="outline" size="sm" onClick={() => handleConnectChannel("linkedin")}>
                              <ExternalLink className="h-4 w-4 mr-1" />
                              Connect
                            </Button>
                          )}
                          <Switch checked={connectedChannels.linkedin} />
                        </div>
                      </div>
                      {connectedChannels.linkedin && (
                        <div className="mt-3 pt-3 border-t">
                          <div className="text-sm text-gray-600">
                            <strong>Connected account:</strong> John Doe (Wealth Tree)
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* SMS Connection */}
                  <Card className="border-2">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="p-2 rounded-full bg-green-100">
                            <Smartphone className="h-5 w-5 text-green-600" />
                          </div>
                          <div>
                            <div className="font-medium">SMS (Twilio)</div>
                            <div className="text-sm text-gray-500">Send text messages for direct outreach</div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          {connectedChannels.sms ? (
                            <div className="flex items-center space-x-2 text-green-600">
                              <CheckCircle className="h-4 w-4" />
                              <span className="text-sm">Connected</span>
                            </div>
                          ) : (
                            <Button variant="outline" size="sm" onClick={() => handleConnectChannel("sms")}>
                              <ExternalLink className="h-4 w-4 mr-1" />
                              Connect
                            </Button>
                          )}
                          <Switch checked={connectedChannels.sms} />
                        </div>
                      </div>
                      {connectedChannels.sms && (
                        <div className="mt-3 pt-3 border-t">
                          <div className="text-sm text-gray-600">
                            <strong>Connected number:</strong> +1 (555) 123-4567
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {Object.values(connectedChannels).some((connected) => !connected) && (
                    <div className="flex items-start space-x-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                      <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5" />
                      <div className="text-sm text-amber-800">
                        <strong>Note:</strong> You can connect additional channels later, but we recommend setting up
                        all desired channels before launching your campaign for the best results.
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {campaignStep === 3 && (
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="lead-list">Select Lead List</Label>
                  <Select>
                    <SelectTrigger id="lead-list">
                      <SelectValue placeholder="Choose your target audience" />
                    </SelectTrigger>
                    <SelectContent>
                      {leadLists.map((list) => (
                        <SelectItem key={list.id} value={list.id}>
                          {list.name} ({list.count} leads) - {list.source}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Separator />

                <div className="space-y-2">
                  <Label>Select Sequencer</Label>
                  <div className="space-y-3">
                    {sequencerOptions.map((sequencer) => (
                      <Card key={sequencer.id} className="cursor-pointer hover:bg-gray-50 transition-colors">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <Workflow className="h-5 w-5 text-emerald-600" />
                              <div>
                                <div className="font-medium">{sequencer.name}</div>
                                <div className="text-sm text-gray-500">{sequencer.description}</div>
                              </div>
                            </div>
                            <input type="radio" name="sequencer" value={sequencer.id} />
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                    <Card className="cursor-pointer hover:bg-gray-50 transition-colors border-dashed">
                      <CardContent className="p-4">
                        <div className="flex items-center space-x-3">
                          <Plus className="h-5 w-5 text-gray-400" />
                          <div>
                            <div className="font-medium">Create Custom Sequencer</div>
                            <div className="text-sm text-gray-500">Build a new sequence from scratch</div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </div>
            )}

            {campaignStep === 4 && (
              <div className="grid gap-4 py-4">
                <div className="space-y-4">
                  <h3 className="font-medium">Campaign Settings</h3>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="daily-limit">Daily Contact Limit</Label>
                      <Input id="daily-limit" type="number" placeholder="50" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="start-date">Start Date</Label>
                      <Input id="start-date" type="date" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="time-zone">Time Zone</Label>
                    <Select>
                      <SelectTrigger id="time-zone">
                        <SelectValue placeholder="Select time zone" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="est">Eastern Time (EST)</SelectItem>
                        <SelectItem value="cst">Central Time (CST)</SelectItem>
                        <SelectItem value="mst">Mountain Time (MST)</SelectItem>
                        <SelectItem value="pst">Pacific Time (PST)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="sending-window">Sending Window</Label>
                    <Select>
                      <SelectTrigger id="sending-window">
                        <SelectValue placeholder="Select time window" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="business-hours">Business Hours (9 AM - 5 PM)</SelectItem>
                        <SelectItem value="extended">Extended Hours (8 AM - 8 PM)</SelectItem>
                        <SelectItem value="custom">Custom Hours</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Separator />

                  <div className="space-y-3">
                    <Label>Advanced Settings</Label>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="auto-stop">Auto-stop on reply</Label>
                        <Switch id="auto-stop" defaultChecked />
                      </div>
                      <div className="flex items-center justify-between">
                        <Label htmlFor="channel-spacing">Space out channels (recommended)</Label>
                        <Switch id="channel-spacing" defaultChecked />
                      </div>
                      <div className="flex items-center justify-between">
                        <Label htmlFor="personalization">Enable AI personalization</Label>
                        <Switch id="personalization" defaultChecked />
                      </div>
                      <div className="flex items-center justify-between">
                        <Label htmlFor="track-engagement">Track engagement</Label>
                        <Switch id="track-engagement" defaultChecked />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <DialogFooter>
              <div className="flex justify-between w-full">
                <div className="flex space-x-1">
                  {[1, 2, 3, 4].map((step) => (
                    <div
                      key={step}
                      className={`w-2 h-2 rounded-full ${step <= campaignStep ? "bg-emerald-600" : "bg-gray-200"}`}
                    />
                  ))}
                </div>
                <div className="flex space-x-2">
                  {campaignStep > 1 && (
                    <Button variant="outline" onClick={() => setCampaignStep(campaignStep - 1)}>
                      Back
                    </Button>
                  )}
                  {campaignStep < 4 ? (
                    <Button onClick={() => setCampaignStep(campaignStep + 1)}>Next</Button>
                  ) : (
                    <div className="flex space-x-2">
                      <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                        Save as Draft
                      </Button>
                      <Button onClick={() => setIsCreateDialogOpen(false)}>Create & Launch</Button>
                    </div>
                  )}
                </div>
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">All Campaigns</TabsTrigger>
          <TabsTrigger value="running">Running</TabsTrigger>
          <TabsTrigger value="paused">Paused</TabsTrigger>
          <TabsTrigger value="draft">Drafts</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredCampaigns.map((campaign) => (
          <Card key={campaign.id} className="overflow-hidden">
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>{campaign.name}</CardTitle>
                  <CardDescription className="mt-1">{campaign.description}</CardDescription>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>Edit</DropdownMenuItem>
                    <DropdownMenuItem>Duplicate</DropdownMenuItem>
                    <DropdownMenuItem>Delete</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardHeader>
            <CardContent className="pb-3">
              <div className="flex flex-wrap gap-2 mb-4">
                <Badge
                  variant={
                    campaign.status === "running" ? "default" : campaign.status === "paused" ? "secondary" : "outline"
                  }
                >
                  {campaign.status === "running" ? "Running" : campaign.status === "paused" ? "Paused" : "Draft"}
                </Badge>
                {campaign.channels.map((channel) => (
                  <Badge
                    key={channel}
                    variant="outline"
                    className={`flex items-center gap-1 ${getChannelColor(channel)}`}
                  >
                    {getChannelIcon(channel)}
                    <span>{channel.toUpperCase()}</span>
                  </Badge>
                ))}
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-1.5">
                    <Users className="h-4 w-4 text-gray-500" />
                    <span>{campaign.leads} leads</span>
                  </div>
                  {campaign.startDate && (
                    <div className="flex items-center gap-1.5">
                      <Calendar className="h-4 w-4 text-gray-500" />
                      <span>{new Date(campaign.startDate).toLocaleDateString()}</span>
                    </div>
                  )}
                </div>

                {campaign.sequencer && (
                  <div className="flex items-center gap-1.5 text-sm">
                    <Workflow className="h-4 w-4 text-emerald-500" />
                    <span className="text-emerald-600">{campaign.sequencer}</span>
                  </div>
                )}

                {campaign.status !== "draft" && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span>Progress</span>
                      <span>{campaign.progress}%</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-600 rounded-full"
                        style={{ width: `${campaign.progress}%` }}
                      ></div>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
            <CardFooter className="pt-0 space-y-2">
              <Button variant="outline" className="w-full" asChild>
                <Link href={`/campaigns/${campaign.id}/dashboard`}>View Campaign Dashboard</Link>
              </Button>
              {campaign.status === "running" ? (
                <Button variant="outline" className="w-full">
                  <Pause className="mr-2 h-4 w-4" />
                  Pause Campaign
                </Button>
              ) : campaign.status === "paused" ? (
                <Button variant="outline" className="w-full">
                  <Play className="mr-2 h-4 w-4" />
                  Resume Campaign
                </Button>
              ) : (
                <Button className="w-full">
                  <Play className="mr-2 h-4 w-4" />
                  Launch Campaign
                </Button>
              )}
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  )
}
