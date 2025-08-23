"use client"

import React, { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Download,
  FileText,
  Users,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle,
  Loader2,
} from "lucide-react"

interface PersonalizedLead {
  [key: string]: string
}

interface PersonalizedLeadsModalProps {
  isOpen: boolean
  onClose: () => void
  leadListUrl: string
  campaignName: string
}

export function PersonalizedLeadsModal({ 
  isOpen, 
  onClose, 
  leadListUrl, 
  campaignName 
}: PersonalizedLeadsModalProps) {
  const [leads, setLeads] = useState<PersonalizedLead[]>([])
  const [headers, setHeaders] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [stats, setStats] = useState({
    total: 0,
    tier1: 0,
    tier2: 0,
    tier3: 0,
  })

  useEffect(() => {
    if (isOpen && leadListUrl) {
      fetchLeads()
    }
  }, [isOpen, leadListUrl])

  const fetchLeads = async () => {
    setIsLoading(true)
    setError(null)
    
    try {
      const response = await fetch(leadListUrl)
      if (!response.ok) {
        throw new Error('Failed to fetch leads data')
      }
      
      const csvText = await response.text()
      const parsedData = parseCSV(csvText)
      
      if (parsedData.length > 0) {
        const csvHeaders = parsedData[0]
        const csvRows = parsedData.slice(1)
        
        setHeaders(csvHeaders)
        setLeads(csvRows.map(row => {
          const lead: PersonalizedLead = {}
          csvHeaders.forEach((header, index) => {
            lead[header] = row[index] || ''
          })
          return lead
        }))
        
        // Calculate stats
        const total = csvRows.length
        const tier1 = csvRows.filter(row => {
          const tierIndex = csvHeaders.findIndex(h => h.toLowerCase().includes('tier'))
          return tierIndex !== -1 && row[tierIndex] === '1'
        }).length
        const tier2 = csvRows.filter(row => {
          const tierIndex = csvHeaders.findIndex(h => h.toLowerCase().includes('tier'))
          return tierIndex !== -1 && row[tierIndex] === '2'
        }).length
        const tier3 = csvRows.filter(row => {
          const tierIndex = csvHeaders.findIndex(h => h.toLowerCase().includes('tier'))
          return tierIndex !== -1 && row[tierIndex] === '3'
        }).length
        
        setStats({ total, tier1, tier2, tier3 })
      }
    } catch (err) {
      console.error('Error fetching leads:', err)
      setError('Failed to load personalized leads data')
    } finally {
      setIsLoading(false)
    }
  }

  const parseCSV = (csvText: string): string[][] => {
    const lines = csvText.split('\n').filter(line => line.trim())
    return lines.map(line => {
      const result: string[] = []
      let current = ''
      let inQuotes = false
      
      for (let i = 0; i < line.length; i++) {
        const char = line[i]
        if (char === '"') {
          if (inQuotes && line[i + 1] === '"') {
            // Handle escaped quotes
            current += '"'
            i++ // Skip next quote
          } else {
            // Toggle quote state
            inQuotes = !inQuotes
          }
        } else if (char === ',' && !inQuotes) {
          result.push(current.trim())
          current = ''
        } else {
          current += char
        }
      }
      result.push(current.trim())
      return result
    })
  }

  const downloadCSV = () => {
    if (leads.length === 0) return
    
    const csvContent = [
      headers.join(','),
      ...leads.map(lead => headers.map(header => `"${lead[header] || ''}"`).join(','))
    ].join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${campaignName}-personalized-leads.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)
  }

  const getTierBadge = (lead: PersonalizedLead) => {
    const tierKey = headers.find(h => h.toLowerCase().includes('tier'))
    if (!tierKey) return null
    
    const tier = lead[tierKey]
    switch (tier) {
      case '1':
        return <Badge className="bg-green-100 text-green-800 border-green-200">Tier 1</Badge>
      case '2':
        return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">Tier 2</Badge>
      case '3':
        return <Badge className="bg-red-100 text-red-800 border-red-200">Tier 3</Badge>
      default:
        return null
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Personalized Leads - {campaignName}
          </DialogTitle>
          <DialogDescription>
            View and manage your personalized leads with AI-powered clustering and tiering
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {/* Stats Cards */}
          <div className="grid grid-cols-4 gap-4">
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

          {/* Error State */}
          {error && (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <AlertCircle className="h-8 w-8 text-red-500 mx-auto mb-4" />
                <p className="text-red-600">{error}</p>
                <Button 
                  variant="outline" 
                  onClick={fetchLeads}
                  className="mt-4"
                >
                  Retry
                </Button>
              </div>
            </div>
          )}

          {/* Leads Table */}
          {!isLoading && !error && leads.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Personalized Leads</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="max-h-96 overflow-y-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        {headers.map((header, index) => (
                          <TableHead key={index} className="font-medium">
                            {header}
                          </TableHead>
                        ))}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {leads.map((lead, index) => (
                        <TableRow key={index}>
                          {headers.map((header, headerIndex) => (
                            <TableCell key={headerIndex}>
                              {header.toLowerCase().includes('tier') ? (
                                getTierBadge(lead)
                              ) : (
                                <span className="text-sm">{lead[header] || '-'}</span>
                              )}
                            </TableCell>
                          ))}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button onClick={downloadCSV} disabled={leads.length === 0}>
            <Download className="h-4 w-4 mr-2" />
            Download CSV
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
} 