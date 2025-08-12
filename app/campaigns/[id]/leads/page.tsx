"use client"

import { useState, useEffect, useMemo, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Download, FileText, Users, TrendingUp, Clock, CheckCircle, AlertCircle, Loader2, ArrowLeft, Eye, ExternalLink, Search, ChevronLeft, ChevronRight, Filter } from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"
import { useCampaign, usePersonalizationProgress } from "@/features/campaigns"

interface PersonalizedLead {
  [key: string]: string
}

interface LeadCellProps {
  value: string
  header: string
  isExpanded: boolean
  onToggle: () => void
  maxWidth?: number
}

function LeadCell({ value, header, isExpanded, onToggle, maxWidth = 200 }: LeadCellProps) {
  const isCategory = header.toLowerCase() === 'category'
  const displayValue = value || '-'
  const isLongContent = displayValue.length > 30
  
  if (isCategory) {
    const getTierBadge = (category: string) => {
      const upperCategory = category.toUpperCase()
      switch (upperCategory) {
        case 'TIER1':
          return <Badge className="bg-green-100 text-green-800 border-green-200">Tier 1</Badge>
        case 'TIER2':
          return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">Tier 2</Badge>
        case 'TIER3':
          return <Badge className="bg-red-100 text-red-800 border-red-200">Tier 3</Badge>
        default:
          return <Badge variant="secondary">{category}</Badge>
      }
    }
    return getTierBadge(value)
  }

  return (
    <div 
      className={`relative min-h-[40px] flex items-center ${
        isLongContent ? 'cursor-pointer hover:bg-blue-50' : ''
      }`}
      style={{ maxWidth: `${maxWidth}px` }}
      onClick={isLongContent ? onToggle : undefined}
    >
      <div className={`text-sm truncate ${isLongContent ? 'hover:text-blue-600' : ''}`}>
        {isExpanded ? (
          <div className="whitespace-pre-wrap break-words">
            {displayValue}
          </div>
        ) : (
          <span title={displayValue}>
            {isLongContent ? `${displayValue.substring(0, 30)}...` : displayValue}
          </span>
        )}
      </div>
      
      {isLongContent && !isExpanded && (
        <div className="absolute inset-0 bg-gradient-to-l from-white via-transparent to-transparent pointer-events-none" />
      )}
    </div>
  )
}

export default function LeadsPage() {
  const params = useParams()
  const router = useRouter()
  const campaignId = params.id as string
  
  const [allLeads, setAllLeads] = useState<PersonalizedLead[]>([])
  const [headers, setHeaders] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [stats, setStats] = useState({ total: 0, tier1: 0, tier2: 0, tier3: 0 })
  const [expandedCells, setExpandedCells] = useState<Set<string>>(new Set())
  
  // Pagination and filtering
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(100)
  const [searchTerm, setSearchTerm] = useState('')
  const [sortColumn, setSortColumn] = useState<string | null>(null)
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc')
  
  // Progress polling
  const [isPolling, setIsPolling] = useState(false)
  const [pollingInterval, setPollingInterval] = useState<NodeJS.Timeout | null>(null)

  // Fetch campaign data
  const { data: campaign, isLoading: isLoadingCampaign } = useCampaign(campaignId)
  const { data: campaignInformation } = usePersonalizationProgress(campaign?.personalizationJobId || null, !!campaign?.personalizationJobId && !!campaign?.config?.clustering)

  // Start polling when personalization is in progress
  useEffect(() => {
    if (campaign?.personalizationJobId && campaignInformation?.status !== 'completed' && campaignInformation?.status !== 'failed') {
      setIsPolling(true)
      
      // Poll every 3 seconds
      const interval = setInterval(() => {
        // The usePersonalizationProgress hook will automatically refetch
        // We just need to trigger a re-render
      }, 30000)
      
      setPollingInterval(interval)
      
      return () => {
        clearInterval(interval)
        setIsPolling(false)
      }
    } else {
      if (pollingInterval) {
        clearInterval(pollingInterval)
        setPollingInterval(null)
      }
      setIsPolling(false)
    }
  }, [campaign?.personalizationJobId, campaignInformation?.status])

  // Cleanup polling interval on unmount
  useEffect(() => {
    return () => {
      if (pollingInterval) {
        clearInterval(pollingInterval)
      }
    }
  }, [pollingInterval])

  // Fetch leads when campaign data is loaded and personalization is complete
  useEffect(() => {
    if (campaign && campaignInformation?.status === 'completed' && !isLoading && allLeads.length === 0) {
      fetchLeads()
    }
  }, [campaign, campaignInformation?.status, isLoading, allLeads.length])

  const fetchLeads = async () => {
    if (!campaign?.leadListUrl) {
      setError('No leads file URL found for this campaign')
      return
    }

    setIsLoading(true)
    setError(null)
    
    try {
      const leadListUrl = campaign.leadListUrl
      console.log('🔍 Fetching leads from URL:', leadListUrl)
      
      // Try to fetch using the API client first (for authenticated requests)
      let csvText: string
      
      try {
        const { apiClient } = await import('@/lib/api')
        const response = await apiClient.get(leadListUrl, {
          responseType: 'text',
          timeout: 30000,
        })
        csvText = response.data
      } catch (apiError) {
        console.log('🔍 API client failed, trying direct fetch:', apiError)
        
        const response = await fetch(leadListUrl, {
          method: 'GET',
          headers: {
            'Accept': 'text/csv,text/plain,*/*',
          },
        })
        
        if (!response.ok) {
          throw new Error(`Failed to fetch leads data: ${response.status} ${response.statusText}`)
        }
        
        csvText = await response.text()
      }
      
      console.log('🔍 CSV data received, length:', csvText.length)
      const parsedData = parseCSV(csvText)
      
      if (parsedData.length > 0) {
        const csvHeaders = parsedData[0]
        const csvRows = parsedData.slice(1)
        
        setHeaders(csvHeaders)
        const leadsData = csvRows.map(row => {
          const lead: PersonalizedLead = {}
          csvHeaders.forEach((header, index) => {
            lead[header] = row[index] || ''
          })
          return lead
        })
        
        setAllLeads(leadsData)
        
        // Calculate stats
        const total = csvRows.length
        const categoryIndex = csvHeaders.findIndex(h => h.toLowerCase() === 'category')
        
        let tier1 = 0, tier2 = 0, tier3 = 0
        
        if (categoryIndex !== -1) {
          tier1 = csvRows.filter(row => {
            const category = row[categoryIndex]?.toUpperCase() || ''
            return category === 'TIER1'
          }).length
          
          tier2 = csvRows.filter(row => {
            const category = row[categoryIndex]?.toUpperCase() || ''
            return category === 'TIER2'
          }).length
          
          tier3 = csvRows.filter(row => {
            const category = row[categoryIndex]?.toUpperCase() || ''
            return category === 'TIER3'
          }).length
        }
        setStats({ total, tier1, tier2, tier3 })
      }
    } catch (err) {
      console.error('Error fetching leads:', err)
      const errorMessage = err instanceof Error ? err.message : 'Unknown error'
      setError(`Failed to load personalized leads data: ${errorMessage}`)
      
      if (errorMessage.includes('Failed to fetch') || errorMessage.includes('CORS')) {
        setError('Unable to access the leads file. This might be due to CORS restrictions or the file not being publicly accessible.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const parseCSV = (csvText: string): string[][] => {
    const rows: string[][] = []
    let currentRow: string[] = []
    let currentField = ''
    let inQuotes = false
    let i = 0
    
    while (i < csvText.length) {
      const char = csvText[i]
      const nextChar = csvText[i + 1]
      
      if (char === '"') {
        if (inQuotes && nextChar === '"') {
          // Escaped quote
          currentField += '"'
          i += 2
          continue
        } else {
          // Toggle quote state
          inQuotes = !inQuotes
          i++
          continue
        }
      }
      
      if (char === ',' && !inQuotes) {
        // End of field
        currentRow.push(currentField.trim())
        currentField = ''
        i++
        continue
      }
      
      if (char === '\n' && !inQuotes) {
        // End of row
        currentRow.push(currentField.trim())
        if (currentRow.some(field => field.length > 0)) {
          rows.push(currentRow)
        }
        currentRow = []
        currentField = ''
        i++
        continue
      }
      
      if (char === '\r') {
        // Skip carriage return
        i++
        continue
      }
      
      // Add character to current field
      currentField += char
      i++
    }
    
    // Add the last field and row
    if (currentField.trim() || currentRow.length > 0) {
      currentRow.push(currentField.trim())
      if (currentRow.some(field => field.length > 0)) {
        rows.push(currentRow)
      }
    }
    
    return rows
  }

  // Filter and sort leads
  const filteredAndSortedLeads = useMemo(() => {
    let filtered = allLeads

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(lead => 
        Object.values(lead).some(value => 
          value.toLowerCase().includes(searchTerm.toLowerCase())
        )
      )
    }

    // Apply sorting
    if (sortColumn) {
      filtered = [...filtered].sort((a, b) => {
        const aVal = a[sortColumn] || ''
        const bVal = b[sortColumn] || ''
        
        if (sortDirection === 'asc') {
          return aVal.localeCompare(bVal)
        } else {
          return bVal.localeCompare(aVal)
        }
      })
    }

    return filtered
  }, [allLeads, searchTerm, sortColumn, sortDirection])

  // Paginate leads
  const paginatedLeads = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize
    const endIndex = startIndex + pageSize
    return filteredAndSortedLeads.slice(startIndex, endIndex)
  }, [filteredAndSortedLeads, currentPage, pageSize])

  const totalPages = Math.ceil(filteredAndSortedLeads.length / pageSize)

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortColumn(column)
      setSortDirection('asc')
    }
  }

  const downloadCSV = () => {
    if (allLeads.length === 0) return
    
    const csvContent = [
      headers.join(','),
      ...allLeads.map(lead => 
        headers.map(header => {
          const value = lead[header] || ''
          // Escape quotes and wrap in quotes if contains comma
          const escaped = value.replace(/"/g, '""')
          return value.includes(',') ? `"${escaped}"` : escaped
        }).join(',')
      )
    ].join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `personalized-leads-${campaignId}.csv`
    document.body.appendChild(a)
    a.click()
    window.URL.revokeObjectURL(url)
    document.body.removeChild(a)
    
    toast.success('CSV downloaded successfully!')
  }

  const toggleCellExpansion = (rowIndex: number, headerIndex: number) => {
    const cellKey = `${rowIndex}-${headerIndex}`
    const newExpandedCells = new Set(expandedCells)
    
    if (newExpandedCells.has(cellKey)) {
      newExpandedCells.delete(cellKey)
    } else {
      newExpandedCells.add(cellKey)
    }
    
    setExpandedCells(newExpandedCells)
  }

  if (isLoadingCampaign) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-500 mx-auto mb-4" />
          <p className="text-gray-600">Loading campaign...</p>
        </div>
      </div>
    )
  }

  if (!campaign) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center max-w-md">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Campaign Not Found</h2>
          <p className="text-gray-600 mb-4">The campaign you're looking for doesn't exist or has been deleted.</p>
          <Button onClick={() => router.push('/campaigns')}>
            Back to Campaigns
          </Button>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center max-w-md">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Error Loading Leads</h2>
          <p className="text-red-600 mb-4">{error}</p>
          <div className="space-y-3">
            <Button onClick={fetchLeads} className="w-full">
              Retry
            </Button>
            <Button variant="outline" onClick={() => router.push('/campaigns')} className="w-full">
              Back to Campaigns
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="w-full p-2">
        <div className="flex items-center justify-between mb-4">
          <Button variant="ghost" onClick={() => router.push('/campaigns')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Campaigns
          </Button>
        </div>
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Personalized Leads
                </h1>
                <p className="text-gray-600">Campaign: {campaign.name}</p>
              </div>
            </div>
            <Button onClick={downloadCSV} disabled={allLeads.length === 0}>
              <Download className="h-4 w-4 mr-2" />
              Download CSV
            </Button>
          </div>
        </div>

        {/* Personalization Status */}
        {campaignInformation && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg">Personalization Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Status</span>
                  <Badge 
                    className={
                      campaignInformation.status === 'completed' 
                        ? 'bg-green-100 text-green-800 border-green-200'
                        : campaignInformation.status === 'failed'
                        ? 'bg-red-100 text-red-800 border-red-200'
                        : 'bg-yellow-100 text-yellow-800 border-yellow-200'
                    }
                  >
                    {campaignInformation.status}
                  </Badge>
                </div>
                
                {campaignInformation.status !== 'completed' && (
                  <>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Progress</span>
                      <div className="flex items-center space-x-2">
                        <span className="font-medium">{campaignInformation.progress || 0}%</span>
                        {isPolling && (
                          <div className="flex space-x-1">
                            <div className="w-1 h-1 bg-blue-500 rounded-full animate-pulse"></div>
                            <div className="w-1 h-1 bg-blue-500 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                            <div className="w-1 h-1 bg-blue-500 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="relative">
                      <Progress 
                        value={campaignInformation.progress || 0} 
                        className="h-3 bg-gray-200"
                      />
                      {isPolling && (
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-blue-200 to-transparent animate-pulse opacity-50"></div>
                      )}
                    </div>
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>{campaignInformation.currentPhase || 'Initializing...'}</span>
                      {isPolling && (
                        <span className="text-blue-600 animate-pulse">Live updates...</span>
                      )}
                    </div>
                  </>
                )}

                {campaignInformation.status === 'completed' && (
                  <div className="text-sm text-green-600">
                    ✅ Personalization completed successfully
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Users className="h-4 w-4 text-blue-500" />
                <span className="text-sm text-gray-600">Total Leads</span>
              </div>
              <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <TrendingUp className="h-4 w-4 text-green-500" />
                <span className="text-sm text-gray-600">Tier 1</span>
              </div>
              <div className="text-2xl font-bold text-green-600">{stats.tier1}</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Clock className="h-4 w-4 text-yellow-500" />
                <span className="text-sm text-gray-600">Tier 2</span>
              </div>
              <div className="text-2xl font-bold text-yellow-600">{stats.tier2}</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <AlertCircle className="h-4 w-4 text-red-500" />
                <span className="text-sm text-gray-600">Tier 3</span>
              </div>
              <div className="text-2xl font-bold text-red-600">{stats.tier3}</div>
            </CardContent>
          </Card>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <Loader2 className="h-8 w-8 animate-spin text-blue-500 mx-auto mb-4" />
              <p className="text-gray-600">Loading personalized leads...</p>
            </div>
          </div>
        )}

        {/* Leads Table */}
        {!isLoading && allLeads.length > 0 && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">
                  Personalized Leads ({filteredAndSortedLeads.length} of {allLeads.length} total)
                </CardTitle>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <Search className="h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Search leads..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-64"
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-600">Show:</span>
                    <Select value={pageSize.toString()} onValueChange={(value) => setPageSize(Number(value))}>
                      <SelectTrigger className="w-20">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="50">50</SelectItem>
                        <SelectItem value="100">100</SelectItem>
                        <SelectItem value="250">250</SelectItem>
                        <SelectItem value="500">500</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="border-b border-gray-200">
                      {headers.map((header, index) => (
                        <th 
                          key={index} 
                          className="text-left p-3 font-medium text-gray-700 bg-gray-50 sticky top-0 cursor-pointer hover:bg-gray-100 transition-colors"
                          onClick={() => handleSort(header)}
                          style={{ minWidth: '150px', maxWidth: '300px' }}
                        >
                          <div className="flex items-center justify-between">
                            <span className="truncate">{header}</span>
                            {sortColumn === header && (
                              <span className="ml-2 text-xs">
                                {sortDirection === 'asc' ? '↑' : '↓'}
                              </span>
                            )}
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedLeads.map((lead, rowIndex) => (
                      <tr key={rowIndex} className="border-b border-gray-100 hover:bg-gray-50">
                        {headers.map((header, headerIndex) => (
                          <td key={headerIndex} className="p-3" style={{ minWidth: '150px', maxWidth: '300px' }}>
                            <LeadCell
                              value={lead[header] || ''}
                              header={header}
                              isExpanded={expandedCells.has(`${rowIndex}-${headerIndex}`)}
                              onToggle={() => toggleCellExpansion(rowIndex, headerIndex)}
                              maxWidth={280}
                            />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-6">
                  <div className="text-sm text-gray-600">
                    Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, filteredAndSortedLeads.length)} of {filteredAndSortedLeads.length} results
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      disabled={currentPage === 1}
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Previous
                    </Button>
                    <div className="flex items-center space-x-1">
                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        const pageNum = i + 1
                        return (
                          <Button
                            key={pageNum}
                            variant={currentPage === pageNum ? "default" : "outline"}
                            size="sm"
                            onClick={() => setCurrentPage(pageNum)}
                            className="w-8 h-8 p-0"
                          >
                            {pageNum}
                          </Button>
                        )
                      })}
                      {totalPages > 5 && (
                        <span className="text-gray-500">...</span>
                      )}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                      disabled={currentPage === totalPages}
                    >
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* No Leads State */}
        {!isLoading && allLeads.length === 0 && campaignInformation?.status === 'completed' && (
          <Card>
            <CardContent className="p-8 text-center">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Leads Found</h3>
              <p className="text-gray-600 mb-4">
                The personalization is complete but no leads data was found.
              </p>
              <Button variant="outline" onClick={() => router.push('/campaigns')}>
                Back to Campaigns
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
} 