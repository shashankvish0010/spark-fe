"use client"

import React, { useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { format } from 'date-fns'
import { CampaignAnalyticsDayData } from "@/features/campaigns"
import { Loader2 } from "lucide-react"

export interface CampaignAnalyticsChartProps {
  data: CampaignAnalyticsDayData[]
  isLoading?: boolean
  className?: string
  activeChannels?: {
    email?: boolean
    linkedin?: boolean
    sms?: boolean
  }
}

interface ChartDataPoint {
  date: string
  fullDate: string
  'Emails Sent': number
  'LinkedIn Connections': number
  'LinkedIn Messages': number
  'InMails': number
  'Connection Accepted': number
  'Email Replies': number
  'LinkedIn Replies': number
  'Leads Completed': number
  'Replies Received': number
}

export function CampaignAnalyticsChart({ 
  data, 
  isLoading = false, 
  className,
  activeChannels = { email: true, linkedin: true }
}: CampaignAnalyticsChartProps) {
  // Format data for the chart with memoization for performance
  const chartData: ChartDataPoint[] = useMemo(() => {
    if (!data || data.length === 0) return []

    return data.map(day => {
      // Safely parse and format date
      let formattedDate = day.date
      try {
        const dateObj = new Date(day.date)
        if (!isNaN(dateObj.getTime())) {
          formattedDate = format(dateObj, 'MMM dd')
        }
      } catch {
        // If date parsing fails, use the original string
        formattedDate = day.date
      }
      
      const emailsSent = Number(day.emailsSent) || 0
      const emailReplies = Number(day.emailReplies) || 0
      const linkedInConnections = Number(day.linkedInConnectionsSent) || 0
      const linkedInMessages = Number(day.linkedInMessagesSent) || 0
      const inMails = Number(day.inMailsSent) || 0
      const connectionAccepted = Number(day.connectionAccepted) || 0
      const linkedInReplies = Number(day.linkedInReplies) || 0
      const leadsCompleted = Number(day.leadsCompleted) || 0
      
      return {
        date: formattedDate,
        fullDate: day.date,
        'Emails Sent': emailsSent,
        'LinkedIn Connections': linkedInConnections,
        'LinkedIn Messages': linkedInMessages,
        'InMails': inMails,
        'Connection Accepted': connectionAccepted,
        'Email Replies': emailReplies,
        'LinkedIn Replies': linkedInReplies,
        'Leads Completed': leadsCompleted,
        'Replies Received': Number(day.repliesReceived) || emailReplies + linkedInReplies,
      }
    })
  }, [data])

  // Determine which bars to show based on active channels
  const barsToRender = useMemo(() => {
    const bars: React.ReactElement[] = []
    
    if (activeChannels?.email) {
      bars.push(
        <Bar 
          key="emails-sent"
          dataKey="Emails Sent" 
          fill="#FDB022" 
          radius={[4, 4, 0, 0]}
          maxBarSize={60}
        />
      )
      bars.push(
        <Bar 
          key="email-replies"
          dataKey="Email Replies" 
          fill="#10B981" 
          radius={[4, 4, 0, 0]}
          maxBarSize={60}
        />
      )
    }
    
    if (activeChannels?.linkedin) {
      bars.push(
        <Bar 
          key="linkedin-connections"
          dataKey="LinkedIn Connections" 
          fill="#0A66C2" 
          radius={[4, 4, 0, 0]}
          maxBarSize={60}
        />
      )
      bars.push(
        <Bar 
          key="linkedin-messages"
          dataKey="LinkedIn Messages" 
          fill="#378FE9" 
          radius={[4, 4, 0, 0]}
          maxBarSize={60}
        />
      )
      bars.push(
        <Bar 
          key="inmails"
          dataKey="InMails" 
          fill="#7FC4FD" 
          radius={[4, 4, 0, 0]}
          maxBarSize={60}
        />
      )
      bars.push(
        <Bar 
          key="connection-accepted"
          dataKey="Connection Accepted" 
          fill="#0D9488" 
          radius={[4, 4, 0, 0]}
          maxBarSize={60}
        />
      )
      bars.push(
        <Bar 
          key="linkedin-replies"
          dataKey="LinkedIn Replies" 
          fill="#059669" 
          radius={[4, 4, 0, 0]}
          maxBarSize={60}
        />
      )
    }
    
    // Always show leads completed
    bars.push(
      <Bar 
        key="leads-completed"
        dataKey="Leads Completed" 
        fill="#8B5CF6" 
        radius={[4, 4, 0, 0]}
        maxBarSize={60}
      />
    )
    
    return bars
  }, [activeChannels])

  // Calculate max value for Y-axis domain
  const maxValue = useMemo(() => {
    if (chartData.length === 0) return 10
    
    const allValues = chartData.flatMap(point => [
      point['Emails Sent'],
      point['Email Replies'],
      point['LinkedIn Connections'],
      point['LinkedIn Messages'],
      point['InMails'],
      point['Connection Accepted'],
      point['LinkedIn Replies'],
      point['Leads Completed'],
    ])
    
    const max = Math.max(...allValues, 0)
    // Round up to nearest 5 for better axis scaling
    return max === 0 ? 10 : Math.ceil(max / 5) * 5
  }, [chartData])

  if (isLoading) {
    return (
      <Card className={className}>
        <CardContent className="p-6">
          <div className="flex items-center justify-center h-[300px]">
            <Loader2 className="h-8 w-8 animate-spin text-yellow-500" />
          </div>
        </CardContent>
      </Card>
    )
  }

  if (chartData.length === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Campaign Activity</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="flex items-center justify-center h-[300px] text-gray-500">
            <p>No analytics data available yet</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Campaign Activity</CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <div className="w-full" style={{ height: '300px', minHeight: '300px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
              barCategoryGap="20%"
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 12, fill: '#6b7280' }}
                tickLine={false}
                axisLine={{ stroke: '#e5e7eb' }}
              />
              <YAxis 
                tick={{ fontSize: 12, fill: '#6b7280' }}
                tickLine={false}
                axisLine={{ stroke: '#e5e7eb' }}
                domain={[0, maxValue]}
                allowDecimals={false}
                width={50}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                  padding: '12px'
                }}
                labelStyle={{ 
                  fontWeight: 600, 
                  marginBottom: '8px',
                  color: '#111827'
                }}
                itemStyle={{ 
                  fontSize: '14px',
                  padding: '4px 0'
                }}
              />
              <Legend 
                wrapperStyle={{ 
                  paddingTop: '20px',
                  fontSize: '14px'
                }}
                iconType="circle"
              />
              {barsToRender}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
