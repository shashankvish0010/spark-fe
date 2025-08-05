"use client"

import React, { useState, useMemo } from 'react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { AlertTriangle, Users, CheckCircle, XCircle } from "lucide-react"
import { DuplicateLead } from '@/src/features/uploads/calls'

interface DuplicateLeadsSelectorProps {
  duplicates: DuplicateLead[]
  onConfirm: (selectedLeads: DuplicateLead[], excludedLeads: DuplicateLead[]) => void
  onCancel: () => void
  isLoading?: boolean
}

export function DuplicateLeadsSelector({ 
  duplicates, 
  onConfirm, 
  onCancel, 
  isLoading = false 
}: DuplicateLeadsSelectorProps) {
  const [selectedLeads, setSelectedLeads] = useState<Set<string>>(new Set())

  // Create a unique key for each lead
  const getLeadKey = (lead: DuplicateLead) => `${lead.email}-${lead.firstname}-${lead.lastname}`

  // Toggle selection for a lead
  const toggleLeadSelection = (lead: DuplicateLead) => {
    const key = getLeadKey(lead)
    const newSelected = new Set(selectedLeads)
    
    if (newSelected.has(key)) {
      newSelected.delete(key)
    } else {
      newSelected.add(key)
    }
    
    setSelectedLeads(newSelected)
  }

  // Select all leads
  const selectAll = () => {
    const allKeys = duplicates.map(getLeadKey)
    setSelectedLeads(new Set(allKeys))
  }

  // Deselect all leads
  const deselectAll = () => {
    setSelectedLeads(new Set())
  }

  // Get selected and excluded leads
  const { selectedLeadsList, excludedLeadsList } = useMemo(() => {
    const selected = duplicates.filter(lead => selectedLeads.has(getLeadKey(lead)))
    const excluded = duplicates.filter(lead => !selectedLeads.has(getLeadKey(lead)))
    return { selectedLeadsList: selected, excludedLeadsList: excluded }
  }, [duplicates, selectedLeads])

  const handleConfirm = () => {
    onConfirm(selectedLeadsList, excludedLeadsList)
  }

  const isAllSelected = selectedLeads.size === duplicates.length
  const isSomeSelected = selectedLeads.size > 0 && selectedLeads.size < duplicates.length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-3">
        <AlertTriangle className="h-6 w-6 text-amber-500" />
        <div>
          <h3 className="text-lg font-semibold">Duplicate Leads Found</h3>
          <p className="text-sm text-gray-600">
            {duplicates.length} leads were found in other campaigns. Select which ones to keep.
          </p>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Users className="h-4 w-4 text-gray-500" />
              <span className="text-sm text-gray-600">Total Duplicates</span>
            </div>
            <div className="text-2xl font-bold">{duplicates.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <span className="text-sm text-gray-600">Selected</span>
            </div>
            <div className="text-2xl font-bold text-green-600">{selectedLeadsList.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <XCircle className="h-4 w-4 text-red-500" />
              <span className="text-sm text-gray-600">Excluded</span>
            </div>
            <div className="text-2xl font-bold text-red-600">{excludedLeadsList.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Bulk Actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Checkbox
            checked={isAllSelected}
            ref={(el) => {
              if (el) {
                (el as any).indeterminate = isSomeSelected
              }
            }}
            onCheckedChange={(checked) => {
              if (checked) {
                selectAll()
              } else {
                deselectAll()
              }
            }}
          />
          <span className="text-sm font-medium">
            {isAllSelected ? 'Deselect All' : 'Select All'}
          </span>
        </div>
        <div className="text-sm text-gray-500">
          {selectedLeadsList.length} of {duplicates.length} selected
        </div>
      </div>

      {/* Duplicates Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Duplicate Leads</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="max-h-96 overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">Keep</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Used In Campaigns</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {duplicates.map((lead, index) => {
                  const key = getLeadKey(lead)
                  const isSelected = selectedLeads.has(key)
                  
                  return (
                    <TableRow key={index} className={isSelected ? 'bg-green-50' : ''}>
                      <TableCell>
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={() => toggleLeadSelection(lead)}
                        />
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">
                          {lead.firstname} {lead.lastname}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm text-gray-600">{lead.email}</div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {lead.usedInCampaigns.map((campaign, campaignIndex) => (
                            <Badge key={campaignIndex} variant="outline" className="text-xs">
                              {campaign.name}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex items-center justify-end space-x-3">
        <Button variant="outline" onClick={onCancel} disabled={isLoading}>
          Cancel
        </Button>
        <Button 
          onClick={handleConfirm} 
          disabled={isLoading || selectedLeadsList.length === 0}
        >
          {isLoading ? 'Processing...' : `Confirm (${selectedLeadsList.length} selected)`}
        </Button>
      </div>
    </div>
  )
}