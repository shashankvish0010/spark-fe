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
import { useDashboardUser, useDashboardMetrics } from "@/src/features/dashboard"

export default function Dashboard() {
  const { data: user, isLoading: userLoading, error: userError } = useDashboardUser();
  const { data: metrics, isLoading: metricsLoading, error: metricsError } = useDashboardMetrics();

  // Show loading state
  if (userLoading || metricsLoading) {
    return (
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-8 bg-gray-200 rounded animate-pulse w-64"></div>
            <div className="h-6 bg-gray-200 rounded animate-pulse w-80"></div>
          </div>
        </div>
        
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="border-0 shadow-sm bg-white rounded-3xl p-6">
              <div className="h-20 bg-gray-200 rounded animate-pulse"></div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // Show error state
  if (userError || metricsError) {
    return (
      <div className="space-y-8">
        <div className="text-center py-12">
          <h2 className="text-xl font-medium text-gray-900 mb-2">Failed to load dashboard</h2>
          <p className="text-gray-500">Please try refreshing the page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div>
            <h1 className="text-3xl font-light text-gray-900">Good to see you, {user?.name || 'User'}</h1>
            <p className="text-gray-500 text-lg">
              You have <span className="font-medium text-yellow-600">{metrics?.totalLeads || 0} total leads</span> waiting for you.
            </p>
          </div>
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
            <div className="text-3xl font-light text-gray-900">{(metrics?.totalLeads || 0).toLocaleString()}</div>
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
            <div className="text-3xl font-light text-gray-900">{metrics?.activeCampaigns || 0}</div>
            <div className="text-sm text-gray-400 mt-2">{metrics?.pendingApproval || 0} pending approval</div>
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
            <div className="text-3xl font-light text-gray-900">{metrics?.qualifiedLeads || 0}</div>
            <div className="flex items-center text-sm text-green-600 mt-2">
              <TrendingUp className="h-3 w-3 mr-1" />
              <span>+12% from last week</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions - Full Width */}
      <Card className="border-0 shadow-sm bg-white rounded-3xl">
        <CardHeader className="p-8 pb-6">
          <CardTitle className="text-xl font-light text-gray-900">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="px-8 pb-8">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-2">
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

            <Link href="/inbound-agent">
              <Button
                variant="outline"
                className="w-full justify-between group border-gray-100 hover:border-yellow-200 hover:bg-yellow-50 h-14 rounded-2xl"
              >
                <div className="flex items-center">
                  <div className="p-3 bg-yellow-50 rounded-xl mr-4">
                    <Calendar className="h-5 w-5 text-yellow-600" />
                  </div>
                  <span className="font-medium">Inbound Agent</span>
                </div>
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform text-gray-400" />
              </Button>
            </Link>

            <Link href="/sequencer">
              <Button
                variant="outline"
                className="w-full justify-between group border-gray-100 hover:border-yellow-200 hover:bg-yellow-50 h-14 rounded-2xl"
              >
                <div className="flex items-center">
                  <div className="p-3 bg-yellow-50 rounded-xl mr-4">
                    <Users className="h-5 w-5 text-yellow-600" />
                  </div>
                  <span className="font-medium">Create New Sequence</span>
                </div>
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform text-gray-400" />
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
