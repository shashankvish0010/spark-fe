"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  ArrowRight,
  Upload,
  MessageSquare,
  Users,
  Calendar,
  TrendingUp,
  Target,
  Star,
  Zap,
  Activity,
  DollarSign,
  Eye,
  Clock,
  CheckCircle2,
  ArrowUpRight,
  Plus,
} from "lucide-react"
import Link from "next/link"

export default function Dashboard() {
  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div>
            <h1 className="text-3xl font-light text-gray-900">Good to see you, John</h1>
            <p className="text-gray-500 text-lg">
              You have <span className="font-medium text-yellow-600">742 total leads</span> waiting for you.
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <Button variant="outline" className="border-gray-200 text-gray-600 hover:bg-gray-50 h-12 px-6 rounded-2xl">
            <Eye className="h-4 w-4 mr-2" />
            View All
          </Button>
          <Button className="bg-yellow-500 hover:bg-yellow-600 text-white shadow-lg shadow-yellow-500/20 h-12 px-6 rounded-2xl">
            <Plus className="h-4 w-4 mr-2" />
            New Campaign
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-0 shadow-sm bg-white rounded-3xl p-6">
          <CardHeader className="flex flex-row items-center justify-between pb-3 p-0">
            <CardTitle className="text-sm font-medium text-gray-500">Total Leads</CardTitle>
            <div className="p-3 bg-yellow-50 rounded-2xl">
              <Users className="h-5 w-5 text-yellow-600" />
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-3xl font-light text-gray-900">1,248</div>
            <div className="flex items-center text-sm text-green-600 mt-2">
              <TrendingUp className="h-3 w-3 mr-1" />
              <span>+8% from last month</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-white rounded-3xl p-6">
          <CardHeader className="flex flex-row items-center justify-between pb-3 p-0">
            <CardTitle className="text-sm font-medium text-gray-500">Active Campaigns</CardTitle>
            <div className="p-3 bg-yellow-50 rounded-2xl">
              <Zap className="h-5 w-5 text-yellow-600" />
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-3xl font-light text-gray-900">12</div>
            <div className="text-sm text-gray-400 mt-2">3 pending approval</div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-white rounded-3xl p-6">
          <CardHeader className="flex flex-row items-center justify-between pb-3 p-0">
            <CardTitle className="text-sm font-medium text-gray-500">Qualified Leads</CardTitle>
            <div className="p-3 bg-yellow-50 rounded-2xl">
              <Target className="h-5 w-5 text-yellow-600" />
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-3xl font-light text-gray-900">64</div>
            <div className="flex items-center text-sm text-green-600 mt-2">
              <TrendingUp className="h-3 w-3 mr-1" />
              <span>+12% from last week</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-white rounded-3xl p-6">
          <CardHeader className="flex flex-row items-center justify-between pb-3 p-0">
            <CardTitle className="text-sm font-medium text-gray-500">Pipeline Value</CardTitle>
            <div className="p-3 bg-yellow-50 rounded-2xl">
              <DollarSign className="h-5 w-5 text-yellow-600" />
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-3xl font-light text-gray-900">$3.2M</div>
            <div className="text-sm text-gray-400 mt-2">Estimated total value</div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-8 lg:grid-cols-3">
        {/* Recent Leads */}
        <div className="lg:col-span-2">
          <Card className="border-0 shadow-sm bg-white rounded-3xl">
            <CardHeader className="p-8 pb-6">
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl font-light text-gray-900">Recent Qualified Leads</CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-yellow-600 hover:text-yellow-700 hover:bg-yellow-50 rounded-2xl"
                >
                  View All
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="px-8 pb-8 space-y-4">
              {[
                {
                  name: "Sarah Johnson",
                  company: "TechGrowth Inc",
                  title: "VP of Marketing",
                  score: 92,
                  status: "Hot Lead",
                  time: "2 hours ago",
                  avatar: "SJ",
                },
                {
                  name: "Michael Chen",
                  company: "Innovate Solutions",
                  title: "CTO",
                  score: 88,
                  status: "Warm Lead",
                  time: "4 hours ago",
                  avatar: "MC",
                },
                {
                  name: "Jessica Miller",
                  company: "Global Retail Group",
                  title: "Director of Operations",
                  score: 85,
                  status: "Hot Lead",
                  time: "6 hours ago",
                  avatar: "JM",
                },
                {
                  name: "David Wilson",
                  company: "Finance Partners LLC",
                  title: "CFO",
                  score: 82,
                  status: "Warm Lead",
                  time: "8 hours ago",
                  avatar: "DW",
                },
              ].map((lead, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-6 rounded-2xl bg-gray-50/50 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center space-x-4">
                    <Avatar className="h-14 w-14 border-2 border-white shadow-sm">
                      <AvatarFallback className="bg-gradient-to-br from-yellow-400 to-yellow-500 text-white font-medium">
                        {lead.avatar}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-medium text-gray-900">{lead.name}</div>
                      <div className="text-sm text-gray-600">{lead.title}</div>
                      <div className="text-sm text-gray-400">{lead.company}</div>
                    </div>
                  </div>
                  <div className="text-right space-y-2">
                    <div className="flex items-center space-x-3">
                      <Badge
                        variant="outline"
                        className={`${
                          lead.status === "Hot Lead"
                            ? "border-red-200 bg-red-50 text-red-700"
                            : "border-yellow-200 bg-yellow-50 text-yellow-700"
                        } rounded-xl`}
                      >
                        {lead.status}
                      </Badge>
                      <div className="flex items-center space-x-1">
                        <Star className="h-3 w-3 text-yellow-500 fill-current" />
                        <span className="text-sm font-medium text-gray-900">{lead.score}</span>
                      </div>
                    </div>
                    <div className="text-xs text-gray-400">{lead.time}</div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions & Activity */}
        <div className="space-y-8">
          {/* Quick Actions */}
          <Card className="border-0 shadow-sm bg-white rounded-3xl">
            <CardHeader className="p-8 pb-6">
              <CardTitle className="text-xl font-light text-gray-900">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="px-8 pb-8 space-y-4">
              <Link href="/upload">
                <Button
                  variant="outline"
                  className="w-full justify-between group border-gray-100 hover:border-yellow-200 hover:bg-yellow-50 h-14 rounded-2xl"
                >
                  <div className="flex items-center">
                    <div className="p-3 bg-yellow-50 rounded-xl mr-4">
                      <Upload className="h-5 w-5 text-yellow-600" />
                    </div>
                    <span className="font-medium">Upload New Leads</span>
                  </div>
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform text-gray-400" />
                </Button>
              </Link>

              <Link href="/campaigns">
                <Button
                  variant="outline"
                  className="w-full justify-between group border-gray-100 hover:border-yellow-200 hover:bg-yellow-50 h-14 rounded-2xl"
                >
                  <div className="flex items-center">
                    <div className="p-3 bg-yellow-50 rounded-xl mr-4">
                      <MessageSquare className="h-5 w-5 text-yellow-600" />
                    </div>
                    <span className="font-medium">Create Campaign</span>
                  </div>
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform text-gray-400" />
                </Button>
              </Link>

              <Link href="/meetings">
                <Button
                  variant="outline"
                  className="w-full justify-between group border-gray-100 hover:border-yellow-200 hover:bg-yellow-50 h-14 rounded-2xl"
                >
                  <div className="flex items-center">
                    <div className="p-3 bg-yellow-50 rounded-xl mr-4">
                      <Calendar className="h-5 w-5 text-yellow-600" />
                    </div>
                    <span className="font-medium">Schedule Meeting</span>
                  </div>
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform text-gray-400" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card className="border-0 shadow-sm bg-white rounded-3xl">
            <CardHeader className="p-8 pb-6">
              <CardTitle className="text-xl font-light text-gray-900">Recent Activity</CardTitle>
            </CardHeader>
            <CardContent className="px-8 pb-8">
              <div className="space-y-6">
                {[
                  {
                    user: "John Doe",
                    action: "added 24 new leads to Tech Startups",
                    time: "2 hours ago",
                    icon: <Upload className="h-4 w-4" />,
                    color: "bg-green-50 text-green-600",
                  },
                  {
                    user: "Sarah Wilson",
                    action: "completed campaign setup for Enterprise",
                    time: "4 hours ago",
                    icon: <CheckCircle2 className="h-4 w-4" />,
                    color: "bg-blue-50 text-blue-600",
                  },
                  {
                    user: "Mike Chen",
                    action: "scheduled 3 new meetings",
                    time: "6 hours ago",
                    icon: <Calendar className="h-4 w-4" />,
                    color: "bg-yellow-50 text-yellow-600",
                  },
                ].map((activity, i) => (
                  <div key={i} className="flex items-start space-x-4">
                    <div className={`p-3 rounded-xl ${activity.color}`}>{activity.icon}</div>
                    <div className="flex-1 space-y-1">
                      <p className="text-sm">
                        <span className="font-medium text-gray-900">{activity.user}</span>{" "}
                        <span className="text-gray-600">{activity.action}</span>
                      </p>
                      <div className="flex items-center text-xs text-gray-400">
                        <Clock className="h-3 w-3 mr-1" />
                        {activity.time}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Performance Overview */}
      <Card className="border-0 shadow-sm bg-white rounded-3xl">
        <CardHeader className="p-8 pb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-yellow-50 rounded-2xl">
                <Activity className="h-6 w-6 text-yellow-600" />
              </div>
              <CardTitle className="text-xl font-light text-gray-900">Performance Overview</CardTitle>
            </div>
            <Button variant="outline" className="border-gray-200 text-gray-600 hover:bg-gray-50 h-12 px-6 rounded-2xl">
              <ArrowUpRight className="h-4 w-4 mr-2" />
              View Details
            </Button>
          </div>
        </CardHeader>
        <CardContent className="px-8 pb-8">
          <div className="grid gap-6 md:grid-cols-4">
            <div className="text-center p-8 rounded-2xl bg-gradient-to-br from-yellow-50 to-yellow-100/50">
              <div className="text-3xl font-light text-gray-900">68%</div>
              <div className="text-sm text-gray-600 mt-2">Email Open Rate</div>
              <div className="text-xs text-green-600 mt-1">+5% vs last month</div>
            </div>
            <div className="text-center p-8 rounded-2xl bg-gradient-to-br from-blue-50 to-blue-100/50">
              <div className="text-3xl font-light text-gray-900">42%</div>
              <div className="text-sm text-gray-600 mt-2">LinkedIn Response</div>
              <div className="text-xs text-green-600 mt-1">+8% vs last month</div>
            </div>
            <div className="text-center p-8 rounded-2xl bg-gradient-to-br from-green-50 to-green-100/50">
              <div className="text-3xl font-light text-gray-900">28</div>
              <div className="text-sm text-gray-600 mt-2">Meetings Booked</div>
              <div className="text-xs text-green-600 mt-1">+12% vs last month</div>
            </div>
            <div className="text-center p-8 rounded-2xl bg-gradient-to-br from-purple-50 to-purple-100/50">
              <div className="text-3xl font-light text-gray-900">$125K</div>
              <div className="text-sm text-gray-600 mt-2">Pipeline Added</div>
              <div className="text-xs text-green-600 mt-1">+15% vs last month</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
