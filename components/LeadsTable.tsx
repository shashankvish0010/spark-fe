"use client"

import { useState, useEffect } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { 
  ExternalLink,
  MapPin,
  Building,
  Briefcase,
  GraduationCap,
  Users,
  Star,
  ChevronLeft,
  ChevronRight,
  Mail
} from "lucide-react"
import { cn } from "@/lib/utils"

interface Lead {
  firstName: string;
  lastName: string;
  linkedinUrl: string;
  company: string;
  title: string;
  location: string;
  industry: string;
  companySize: string;
  experience: string;
  education: string;
  skills: string;
  profilePicture: string;
  connections: string;
  summary: string;
  headline?: string;
  premium?: string;
  currentPosition: string;
  previousPositions: string;
  // Email enrichment fields
  email?: string;
  emailConfidence?: number;
  emailSource?: string;
  // Backend field names
  first_name?: string;
  last_name?: string;
  public_profile_url?: string;
  profile_picture_url?: string;
  shared_connections_count?: string;
}

interface LeadsTableProps {
  leads: Lead[];
  listName: string;
  onExport?: () => void;
  onEmailEnrichment?: () => void;
  isLoading?: boolean;
  isEnriching?: boolean;
  emailEnrichmentStatus?: string;
  exportOption?: 'emails_only' | 'all_leads';
  searchTerm?: string;
  onSearchChange?: (term: string) => void;
}

export default function LeadsTable({ 
  leads, 
  listName, 
  onExport,
  onEmailEnrichment,
  isLoading = false,
  isEnriching = false,
  emailEnrichmentStatus = 'not_started',
  exportOption = 'all_leads',
  searchTerm: externalSearchTerm = "",
  onSearchChange
}: LeadsTableProps) {
  // Debug: Log the first lead to see what data we're receiving
  if (leads.length > 0) {
    console.log('First lead data:', leads[0]);
    console.log('Headline value:', leads[0].headline);
    console.log('Premium value:', leads[0].premium);
  }
  const [internalSearchTerm, setInternalSearchTerm] = useState("")
  const [sortField, setSortField] = useState<keyof Lead | null>(null)
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc')
  const [currentPage, setCurrentPage] = useState(1)
  const leadsPerPage = 20

  // Use external search term if provided, otherwise use internal
  const searchTerm = externalSearchTerm || internalSearchTerm
  const setSearchTerm = onSearchChange || setInternalSearchTerm

  const filteredLeads = leads.filter(lead => {
    if (!searchTerm) return true
    const searchLower = searchTerm.toLowerCase()
    return (
      lead.firstName.toLowerCase().includes(searchLower) ||
      lead.lastName.toLowerCase().includes(searchLower) ||
      lead.company.toLowerCase().includes(searchLower) ||
      lead.title.toLowerCase().includes(searchLower) ||
      lead.location.toLowerCase().includes(searchLower) ||
      (lead.currentPosition && lead.currentPosition.toLowerCase().includes(searchLower)) ||
      (lead.email && lead.email.toLowerCase().includes(searchLower))
    )
  })

  const sortedLeads = [...filteredLeads].sort((a, b) => {
    if (!sortField) return 0
    
    const aValue = (a[sortField] || '').toString()
    const bValue = (b[sortField] || '').toString()
    
    if (sortDirection === 'asc') {
      return aValue.localeCompare(bValue)
    } else {
      return bValue.localeCompare(aValue)
    }
  })

  // Pagination logic
  const totalPages = Math.ceil(sortedLeads.length / leadsPerPage)
  const startIndex = (currentPage - 1) * leadsPerPage
  const endIndex = startIndex + leadsPerPage
  const paginatedLeads = sortedLeads.slice(startIndex, endIndex)

  // Reset to first page when search term changes
  useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm])

  const handleSort = (field: keyof Lead) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('asc')
    }
  }

  const getSortIcon = (field: keyof Lead) => {
    if (sortField !== field) return null
    return sortDirection === 'asc' ? '↑' : '↓'
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Loading leads...
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            {listName} ({leads.length.toLocaleString()} leads)
          </CardTitle>
        </div>
        
      </CardHeader>
      
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead 
                  className="cursor-pointer hover:bg-gray-50"
                  onClick={() => handleSort('firstName')}
                >
                  Name {getSortIcon('firstName')}
                </TableHead>
                {(emailEnrichmentStatus === 'completed' || emailEnrichmentStatus === 'processing') && (
                  <TableHead 
                    className="cursor-pointer hover:bg-gradient-to-r hover:from-green-50 hover:to-emerald-50 bg-gradient-to-r from-green-100 to-emerald-100 font-bold text-gray-800 border-l-4 border-green-400 shadow-sm transition-all duration-300 hover:shadow-md hover:scale-105"
                    onClick={() => handleSort('email')}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <div className="flex items-center gap-1">
                        <span className="text-lg">📧</span>
                        <span className="text-sm font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                          Enriched Emails
                        </span>
                      </div>
                      {getSortIcon('email')}
                      {emailEnrichmentStatus === 'processing' && (
                        <div className="ml-2 flex items-center gap-1">
                          <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-600"></div>
                          <span className="text-xs bg-gradient-to-r from-blue-500 to-blue-600 text-white px-2 py-1 rounded-full font-medium shadow-sm">
                            Enriching...
                          </span>
                        </div>
                      )}
                      {emailEnrichmentStatus === 'completed' && (
                        <div className="ml-2 flex items-center gap-1">
                          <span className="text-xs bg-gradient-to-r from-green-500 to-green-600 text-white px-2 py-1 rounded-full font-medium shadow-sm">
                            ✓ Complete
                          </span>
                        </div>
                      )}
                    </div>
                  </TableHead>
                )}
                <TableHead 
                  className="cursor-pointer hover:bg-gray-50"
                  onClick={() => handleSort('company')}
                >
                  Company {getSortIcon('company')}
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-gray-50"
                  onClick={() => handleSort('title')}
                >
                  Title {getSortIcon('title')}
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-gray-50"
                  onClick={() => handleSort('location')}
                >
                  Location {getSortIcon('location')}
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-gray-50"
                  onClick={() => handleSort('currentPosition')}
                >
                  Current Position {getSortIcon('currentPosition')}
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-gray-50"
                  onClick={() => handleSort('connections')}
                >
                  Common Connections {getSortIcon('connections')}
                </TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedLeads.map((lead, index) => (
                <TableRow key={index} className="hover:bg-gray-50">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      {lead.profilePicture ? (
                        <img 
                          src={lead.profilePicture} 
                          alt={`${lead.firstName} ${lead.lastName}`}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                          <Users className="h-5 w-5 text-gray-400" />
                        </div>
                      )}
                      <div>
                        <div className="font-medium text-gray-900">
                          {lead.firstName} {lead.lastName}
                        </div>
                        {lead.connections && (
                          <div className="text-sm text-gray-500">
                            {lead.connections} common connections
                          </div>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  {(emailEnrichmentStatus === 'completed' || emailEnrichmentStatus === 'processing') && (
                    <TableCell>
                      {lead.email ? (
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4 text-green-600" />
                          <div>
                            <div className="font-medium text-green-700 bg-green-50 px-2 py-1 rounded-md text-sm">
                              {lead.email}
                            </div>
                            {lead.emailConfidence && (
                              <div className="text-xs text-green-600 mt-1">
                                Confidence: {Math.round(lead.emailConfidence * 100)}%
                              </div>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-gray-400">
                          <Mail className="h-4 w-4" />
                          <span className="text-sm italic">
                            {emailEnrichmentStatus === 'processing' ? 'Enriching...' : 'No email found'}
                          </span>
                        </div>
                      )}
                    </TableCell>
                  )}
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Building className="h-4 w-4 text-gray-400" />
                      <span className="font-medium">{lead.company}</span>
                      {lead.companySize && (
                        <Badge variant="secondary" className="text-xs">
                          {lead.companySize}
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Briefcase className="h-4 w-4 text-gray-400" />
                      <span>{lead.title}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-gray-400" />
                      <span>{lead.location}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Briefcase className="h-4 w-4 text-gray-400" />
                      <span className="truncate max-w-[200px]" title={lead.currentPosition}>
                        {lead.currentPosition || 'N/A'}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-gray-400" />
                      <span>{lead.connections || 'N/A'}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => window.open(lead.linkedinUrl, '_blank')}
                        className="h-8 px-2"
                      >
                        <ExternalLink className="h-3 w-3 mr-1" />
                        LinkedIn
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        
        {paginatedLeads.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            {searchTerm ? 'No leads found matching your search.' : 'No leads available.'}
          </div>
        )}
        
        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t">
            <div className="text-sm text-gray-500">
              Showing {startIndex + 1} to {Math.min(endIndex, sortedLeads.length)} of {sortedLeads.length} leads
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="h-8 w-8 p-0"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }
                  
                  return (
                    <Button
                      key={pageNum}
                      variant={currentPage === pageNum ? "default" : "outline"}
                      size="sm"
                      onClick={() => setCurrentPage(pageNum)}
                      className="h-8 w-8 p-0"
                    >
                      {pageNum}
                    </Button>
                  );
                })}
              </div>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="h-8 w-8 p-0"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
