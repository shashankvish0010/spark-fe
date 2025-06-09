"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { CalendarIcon, Clock, Video, PhoneIcon, MoreHorizontal, Filter, ChevronLeft, ChevronRight } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

// Mock meeting data
const meetings = [
  {
    id: 1,
    contact: {
      name: "Sarah Johnson",
      company: "TechGrowth Inc",
      title: "VP of Marketing",
      avatar: "",
    },
    date: "2023-06-20",
    time: "10:00 AM",
    duration: "30 min",
    type: "Product Demo",
    status: "upcoming",
    campaign: "Tech Startups Outreach",
    notes: "Interested in analytics features, prepare specific examples",
  },
  {
    id: 2,
    contact: {
      name: "Michael Chen",
      company: "Innovate Solutions",
      title: "CTO",
      avatar: "",
    },
    date: "2023-06-21",
    time: "2:30 PM",
    duration: "45 min",
    type: "Discovery Call",
    status: "upcoming",
    campaign: "Enterprise Decision Makers",
    notes: "Technical focus, bring engineer to discuss API integration",
  },
  {
    id: 3,
    contact: {
      name: "Jessica Miller",
      company: "Global Retail Group",
      title: "Director of Operations",
      avatar: "",
    },
    date: "2023-06-18",
    time: "11:00 AM",
    duration: "60 min",
    type: "Proposal Review",
    status: "completed",
    campaign: "Retail Industry Outreach",
    notes: "Went well, follow up with revised pricing",
  },
  {
    id: 4,
    contact: {
      name: "David Wilson",
      company: "Finance Partners LLC",
      title: "CFO",
      avatar: "",
    },
    date: "2023-06-19",
    time: "3:00 PM",
    duration: "30 min",
    type: "Product Demo",
    status: "cancelled",
    campaign: "Finance Industry Campaign",
    notes: "Cancelled due to scheduling conflict, need to reschedule",
  },
  {
    id: 5,
    contact: {
      name: "Amanda Rodriguez",
      company: "Healthcare Innovations",
      title: "Head of Product",
      avatar: "",
    },
    date: "2023-06-22",
    time: "9:30 AM",
    duration: "45 min",
    type: "Discovery Call",
    status: "upcoming",
    campaign: "Healthcare Outreach",
    notes: "Focus on compliance features and security",
  },
]

// Days of the week for calendar view
const daysOfWeek = ["Mon", "Tue", "Wed", "Thu", "Fri"]

// Time slots for calendar view
const timeSlots = [
  "9:00 AM",
  "9:30 AM",
  "10:00 AM",
  "10:30 AM",
  "11:00 AM",
  "11:30 AM",
  "1:00 PM",
  "1:30 PM",
  "2:00 PM",
  "2:30 PM",
  "3:00 PM",
  "3:30 PM",
  "4:00 PM",
  "4:30 PM",
]

export default function MeetingsPage() {
  const [activeTab, setActiveTab] = useState("list")
  const [activeFilter, setActiveFilter] = useState("all")
  const [currentWeek, setCurrentWeek] = useState("June 19-23, 2023")

  const filteredMeetings = meetings.filter((meeting) => {
    if (activeFilter === "all") return true
    return meeting.status === activeFilter
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Booked Meetings</h2>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="icon">
            <Filter className="h-4 w-4" />
          </Button>
          <Select defaultValue="all" onValueChange={setActiveFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Meetings</SelectItem>
              <SelectItem value="upcoming">Upcoming</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Tabs defaultValue="list" value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="list">List View</TabsTrigger>
          <TabsTrigger value="calendar">Calendar View</TabsTrigger>
        </TabsList>

        <TabsContent value="list" className="mt-6">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Contact</TableHead>
                    <TableHead>Date & Time</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Campaign</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredMeetings.map((meeting) => (
                    <TableRow key={meeting.id}>
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          <Avatar className="h-8 w-8">
                            <AvatarImage
                              src={meeting.contact.avatar || "/placeholder.svg"}
                              alt={meeting.contact.name}
                            />
                            <AvatarFallback>
                              {meeting.contact.name
                                .split(" ")
                                .map((n) => n[0])
                                .join("")}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium">{meeting.contact.name}</div>
                            <div className="text-xs text-gray-500">{meeting.contact.company}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <div className="flex items-center">
                            <CalendarIcon className="mr-1 h-3.5 w-3.5 text-gray-500" />
                            <span>{new Date(meeting.date).toLocaleDateString()}</span>
                          </div>
                          <div className="flex items-center text-gray-500 text-xs mt-1">
                            <Clock className="mr-1 h-3.5 w-3.5" />
                            <span>
                              {meeting.time} ({meeting.duration})
                            </span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{meeting.type}</TableCell>
                      <TableCell>{meeting.campaign}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            meeting.status === "upcoming"
                              ? "default"
                              : meeting.status === "completed"
                                ? "secondary"
                                : "destructive"
                          }
                        >
                          {meeting.status.charAt(0).toUpperCase() + meeting.status.slice(1)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end space-x-1">
                          {meeting.status === "upcoming" && (
                            <>
                              <Button variant="outline" size="icon">
                                <Video className="h-4 w-4" />
                              </Button>
                              <Button variant="outline" size="icon">
                                <PhoneIcon className="h-4 w-4" />
                              </Button>
                            </>
                          )}
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem>View Details</DropdownMenuItem>
                              {meeting.status === "upcoming" && (
                                <>
                                  <DropdownMenuItem>Reschedule</DropdownMenuItem>
                                  <DropdownMenuItem>Cancel</DropdownMenuItem>
                                </>
                              )}
                              <DropdownMenuItem>Add Notes</DropdownMenuItem>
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

        <TabsContent value="calendar" className="mt-6">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle>Weekly Calendar</CardTitle>
                <div className="flex items-center space-x-2">
                  <Button variant="outline" size="icon">
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="text-sm font-medium">{currentWeek}</span>
                  <Button variant="outline" size="icon">
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="border rounded-lg overflow-hidden">
                <div className="grid grid-cols-6 border-b">
                  <div className="p-2 border-r"></div>
                  {daysOfWeek.map((day, index) => (
                    <div key={index} className="p-2 text-center font-medium border-r last:border-r-0">
                      {day}
                      <div className="text-sm text-gray-500">Jun {19 + index}</div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-6">
                  <div className="border-r">
                    {timeSlots.map((time, index) => (
                      <div key={index} className="h-16 p-2 text-xs text-gray-500 border-b last:border-b-0">
                        {time}
                      </div>
                    ))}
                  </div>

                  {daysOfWeek.map((_, dayIndex) => (
                    <div key={dayIndex} className="border-r last:border-r-0">
                      {timeSlots.map((time, timeIndex) => {
                        // Find meetings for this day and time slot
                        const meeting = meetings.find((m) => {
                          const meetingDate = new Date(m.date)
                          const dayOfWeek = meetingDate.getDay() - 1 // 0 = Monday
                          return dayOfWeek === dayIndex && m.time === time
                        })

                        return (
                          <div key={timeIndex} className="h-16 p-1 border-b last:border-b-0 relative">
                            {meeting && (
                              <div
                                className={`absolute inset-1 rounded p-1 text-xs ${
                                  meeting.status === "upcoming"
                                    ? "bg-blue-100 text-blue-800 border border-blue-200"
                                    : meeting.status === "completed"
                                      ? "bg-green-100 text-green-800 border border-green-200"
                                      : "bg-red-100 text-red-800 border border-red-200"
                                }`}
                              >
                                <div className="font-medium truncate">{meeting.contact.name}</div>
                                <div className="truncate">{meeting.type}</div>
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
