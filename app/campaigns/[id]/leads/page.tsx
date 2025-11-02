"use client"

import { useState, useMemo } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Download, Users, Loader2, ArrowLeft, Search, ChevronLeft, ChevronRight, Copy, CheckCircle2 } from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"
import { useCampaignLeadStates, useCampaign, type LeadState } from "@/features/campaigns"
import { formatDistanceToNow } from "date-fns"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

// Helper function to safely parse and format dates
function formatDateDistance(dateString: string | undefined | null): string {
  if (!dateString || dateString === '0' || dateString === '') {
    return '-'
  }
  
  try {
    let date: Date
    
    // Check if it's a Unix timestamp (all digits)
    if (/^\d+$/.test(dateString)) {
      // Convert Unix timestamp (in milliseconds) to Date
      const timestamp = parseInt(dateString, 10)
      date = new Date(timestamp)
    } else {
      // Try parsing as ISO date string
      date = new Date(dateString)
    }
    
    // Check if date is valid
    if (isNaN(date.getTime())) {
      return '-'
    }
    
    return formatDistanceToNow(date, { addSuffix: true })
  } catch (error) {
    return '-'
  }
}

// Status badge component
function StatusBadge({ status }: { status: string }) {
  const colors = {
    pending: 'bg-gray-100 text-gray-700 border-gray-300',
    active: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    completed: 'bg-green-100 text-green-700 border-green-300',
    replied: 'bg-blue-100 text-blue-700 border-blue-300',
    bounced: 'bg-red-100 text-red-700 border-red-300',
    failed: 'bg-red-100 text-red-700 border-red-300',
  }
  
  const colorClass = colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-700 border-gray-300'
  
  return (
    <Badge className={`${colorClass} text-xs font-medium px-2.5 py-0.5 rounded-full border`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </Badge>
  )
}

// Copy button component
function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false)
  
  const handleCopy = async () => {
    await navigator.clipboard.writeText(value)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  
  return (
    <button
      onClick={handleCopy}
      className="ml-2 p-1 hover:bg-gray-100 rounded transition-colors"
      title="Copy to clipboard"
    >
      {copied ? (
        <CheckCircle2 className="h-3 w-3 text-green-600" />
      ) : (
        <Copy className="h-3 w-3 text-gray-400" />
      )}
    </button>
  )
}

export default function LeadJourneyPage() {
  const params = useParams()
  const router = useRouter()
  const campaignId = params.id as string
  
  // State for filters and pagination
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize] = useState(100)
  
  // Fetch campaign data
  const { data: campaign, isLoading: isLoadingCampaign } = useCampaign(campaignId)
  
  // Fetch lead states with filters
  const { data: leadStatesData, isLoading: isLoadingLeads, error } = useCampaignLeadStates(
    campaignId,
    {
      status: statusFilter === 'all' ? undefined : statusFilter as any,
      limit: 1000, // Fetch more for client-side filtering
    }
  )
  
  const leads = leadStatesData?.leads || []
  
  // Get dynamic column headers from the first lead (excluding system fields)
  const systemFields = new Set([
    'email', 'user_provider_id', 'primaryIdentifier',
    'campaignStatus', 'currentNode', 'stepsCompleted', 'totalSteps',
    'lastExecutedAt', 'completedAt', 'repliedAt', 'replyChannel',
    'enrichmentStatus', 'enrichmentAttempts', 'lastEnrichmentAttempt',
    'createdAt'
  ])
  
  const dynamicColumns = useMemo(() => {
    if (leads.length === 0) return []
    const firstLead = leads[0]
    return Object.keys(firstLead).filter(key => !systemFields.has(key))
  }, [leads])
  
  // Client-side search filter
  const filteredLeads = useMemo(() => {
    if (!searchTerm) return leads
    
    return leads.filter(lead => {
      const searchLower = searchTerm.toLowerCase()
      return (
        lead.email.toLowerCase().includes(searchLower) ||
        dynamicColumns.some(col => lead[col]?.toLowerCase().includes(searchLower))
      )
    })
  }, [leads, searchTerm, dynamicColumns])
  
  // Pagination
  const totalPages = Math.ceil(filteredLeads.length / pageSize)
  const paginatedLeads = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize
    return filteredLeads.slice(startIndex, startIndex + pageSize)
  }, [filteredLeads, currentPage, pageSize])
  
  // Export to CSV
  const exportToCSV = () => {
    if (leads.length === 0) {
      toast.error('No leads to export')
      return
    }
    
    const headers = ['Email', 'Status', 'Progress', 'Steps Completed', 'Total Steps', 'Last Activity', ...dynamicColumns]
    const rows = filteredLeads.map(lead => [
      lead.email,
      lead.campaignStatus,
      `${lead.stepsCompleted}/${lead.totalSteps}`,
      lead.stepsCompleted,
      lead.totalSteps,
      lead.lastExecutedAt,
      ...dynamicColumns.map(col => lead[col] || '')
    ])
    
    const csv = [
      headers.join(','),
      ...rows.map(row => row.map(cell => {
        const str = String(cell)
        return str.includes(',') ? `"${str.replace(/"/g, '""')}"` : str
      }).join(','))
    ].join('\n')
    
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `campaign-${campaignId}-lead-journey.csv`
    document.body.appendChild(a)
    a.click()
    URL.revokeObjectURL(url)
    document.body.removeChild(a)
    
    toast.success('CSV exported successfully!')
  }
  
  // Calculate stats
  const stats = useMemo(() => {
    const total = leads.length
    const active = leads.filter(l => l.campaignStatus === 'active').length
    const completed = leads.filter(l => l.campaignStatus === 'completed').length
    const replied = leads.filter(l => l.campaignStatus === 'replied').length
    
    return { total, active, completed, replied }
  }, [leads])
  
  if (isLoadingCampaign || isLoadingLeads) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-yellow-500 mx-auto mb-4" />
          <p className="text-gray-600">Loading lead journey...</p>
        </div>
      </div>
    )
  }
  
  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="max-w-md">
          <CardContent className="p-6 text-center">
            <div className="text-red-500 mb-4">Error loading leads</div>
            <Button onClick={() => router.push(`/campaigns/${campaignId}/dashboard`)}>
              Back to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }
  
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-[1600px] mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.push(`/campaigns/${campaignId}/dashboard`)}
                className="text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft className="h-4 w-4 mr-1" />
                Back to Dashboard
              </Button>
            </div>
            <h1 className="text-2xl font-semibold text-gray-900">Lead Journey</h1>
            <p className="text-sm text-gray-600">{campaign?.name || 'Campaign'}</p>
          </div>
        </div>
        
        {/* Stats Cards */}
        <div className="grid grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="space-y-1">
                <p className="text-sm text-gray-600">Total Leads</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="space-y-1">
                <p className="text-sm text-gray-600">Active</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.active}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="space-y-1">
                <p className="text-sm text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="space-y-1">
                <p className="text-sm text-gray-600">Replied</p>
                <p className="text-2xl font-bold text-blue-600">{stats.replied}</p>
              </div>
            </CardContent>
          </Card>
        </div>
        
        {/* Filters and Search */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search by email or name..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value)
                    setCurrentPage(1) // Reset to first page on search
                  }}
                  className="pl-10"
                />
              </div>
              
              <Select value={statusFilter} onValueChange={(value) => {
                setStatusFilter(value)
                setCurrentPage(1) // Reset to first page on filter
              }}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="replied">Replied</SelectItem>
                  <SelectItem value="bounced">Bounced</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectContent>
              </Select>
              
              <Button variant="outline" onClick={exportToCSV} disabled={leads.length === 0}>
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
            </div>
          </CardContent>
        </Card>
        
        {/* Leads Table */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold">
              Showing {filteredLeads.length} of {leads.length} leads
            </CardTitle>
          </CardHeader>
          <CardContent>
            {paginatedLeads.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <Users className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                <p>No leads found matching your filters</p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                          Email
                        </th>
                        {dynamicColumns.map(col => (
                          <th 
                            key={col} 
                            className={`text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider whitespace-nowrap ${
                              col.toLowerCase().includes('personalized_content') || col.toLowerCase().includes('content')
                                ? 'w-[350px]'
                                : 'w-[180px]'
                            }`}
                          >
                            {col.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                          </th>
                        ))}
                        <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                          Progress
                        </th>
                        <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                          Last Activity
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {paginatedLeads.map((lead, index) => (
                        <tr key={`${lead.email}-${index}`} className="hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <div className="flex items-center">
                              <span className="text-sm font-medium text-gray-900">{lead.email}</span>
                              <CopyButton value={lead.email} />
                            </div>
                          </td>
                          {dynamicColumns.map(col => {
                            const value = lead[col] || '-'
                            const isLongText = typeof value === 'string' && value.length > 100
                            const isContentField = col.toLowerCase().includes('personalized_content') || col.toLowerCase().includes('content')
                            
                            return (
                              <td 
                                key={col} 
                                className={`py-3 px-4 align-top ${
                                  isContentField
                                    ? 'w-[350px]'
                                    : 'w-[180px]'
                                }`}
                              >
                                <TooltipProvider>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <div className={`text-sm text-gray-600 ${
                                        isLongText 
                                          ? 'line-clamp-3 cursor-help break-words' 
                                          : 'break-words'
                                      }`}>
                                        {value}
                                      </div>
                                    </TooltipTrigger>
                                    {isLongText && (
                                      <TooltipContent 
                                        className="max-w-md p-3 text-sm break-words whitespace-normal"
                                        side="top"
                                      >
                                        <p className="font-medium mb-2">{col.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</p>
                                        <p>{value}</p>
                                      </TooltipContent>
                                    )}
                                  </Tooltip>
                                </TooltipProvider>
                              </td>
                            )
                          })}
                          <td className="py-3 px-4">
                            <StatusBadge status={lead.campaignStatus} />
                          </td>
                          <td className="py-3 px-4">
                            <div className="space-y-1 min-w-[120px]">
                              <div className="flex items-center justify-between">
                                <span className="text-xs text-gray-600">
                                  {lead.stepsCompleted}/{lead.totalSteps} steps
                                </span>
                                <span className="text-xs text-gray-500">
                                  {lead.totalSteps && parseInt(lead.totalSteps) > 0
                                    ? `${Math.round((parseInt(lead.stepsCompleted) / parseInt(lead.totalSteps)) * 100)}%`
                                    : '0%'}
                                </span>
                              </div>
                              {/* <Progress 
                                value={lead.totalSteps && parseInt(lead.totalSteps) > 0
                                  ? (parseInt(lead.stepsCompleted) / parseInt(lead.totalSteps)) * 100
                                  : 0}
                                className="h-1.5"
                              /> */}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-sm text-gray-600">
                              {formatDateDistance(lead.lastExecutedAt)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                
                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200">
                    <p className="text-sm text-gray-600">
                      Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, filteredLeads.length)} of {filteredLeads.length} results
                    </p>
                    
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                        disabled={currentPage === 1}
                      >
                        <ChevronLeft className="h-4 w-4 mr-1" />
                        Previous
                      </Button>
                      
                      <div className="flex items-center gap-1">
                        <span className="text-sm text-gray-600">
                          Page {currentPage} of {totalPages}
                        </span>
                      </div>
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                        disabled={currentPage === totalPages}
                      >
                        Next
                        <ChevronRight className="h-4 w-4 ml-1" />
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
