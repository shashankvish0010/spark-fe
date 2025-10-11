"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Input } from "@/components/ui/input"
import { 
  Users,
  Grid3X3,
  List,
  Search,
  Download,
  Mail
} from "lucide-react"
import { cn } from "@/lib/utils"
import LeadEnrichmentErrorBoundary from "@/components/LeadEnrichmentErrorBoundary"
import { useUserLists, useListDetails, useImportSalesNavigator, useDownloadEnrichedCSV, useDeleteList, useStartEmailEnrichment, useUploadCSV } from "@/src/features/lead-enrichment"
import ImportLeadsDialog from "@/components/ImportLeadsDialog"
import ListCard from "@/components/ListCard"
import LeadsTable from "@/components/LeadsTable"

export default function LeadEnrichmentPage() {
  const [selectedListId, setSelectedListId] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [error, setError] = useState<string | null>(null)
  const [isEnriching, setIsEnriching] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")

  // API hooks
  const { data: listsData, isLoading: listsLoading, error: listsError } = useUserLists()
  const { data: listDetails, isLoading: listDetailsLoading } = useListDetails(selectedListId)
  const importSalesNavigator = useImportSalesNavigator()
  const downloadEnrichedCSV = useDownloadEnrichedCSV()
  const deleteList = useDeleteList()
  const startEmailEnrichment = useStartEmailEnrichment()
  const uploadCSV = useUploadCSV()

  const handleSalesNavImport = async (url: string, listName: string, limit: number = 10, exportOption: 'emails_only' | 'all_leads' = 'all_leads') => {
    try {
      setError(null)
      
      const result = await importSalesNavigator.mutateAsync({
        salesNavigatorUrl: url,
        listName,
        limit: Math.min(2500, Math.max(1, limit)),
        exportOption
      })
      
      console.log('Sales Navigator import started:', result)
      console.log('Export option:', exportOption)
      
    } catch (error: any) {
      console.error('Failed to import from Sales Navigator:', error)
      setError(error.message || 'Failed to import leads from Sales Navigator')
    }
  }

  const handleCSVUploadFromDialog = async (file: File) => {
    try {
      setError(null)
      
      const result = await uploadCSV.mutateAsync({
        file,
        listName: file.name.replace('.csv', '')
      })
      
      console.log('CSV uploaded successfully:', result)
      
    } catch (error: any) {
      console.error('Failed to upload CSV file:', error)
      setError(error.message || 'Failed to upload CSV file. Please check the file format and required columns.')
    }
  }

  const handleListSelect = (listId: string) => {
    setSelectedListId(listId)
  }

  const handleExportList = async () => {
    if (!listDetails?.list) return
    
    try {
      // Get export option from the list data - check multiple possible locations
      const exportOption = (listDetails.list as any)?.exportOption || 
                          (listDetails.list as any)?.enrichedData?.exportOption || 
                          'all_leads'
      const leads = listDetails.list.leads || []
      
      console.log('List data:', listDetails.list)
      console.log('Export option:', exportOption)
      console.log('Total leads:', leads.length)
      
      let filteredLeads = leads
      if (exportOption === 'emails_only') {
        filteredLeads = leads.filter((lead: any) => lead.email && lead.email.trim() !== '')
        console.log('Filtered leads (emails only):', filteredLeads.length)
      }
      
      // Create CSV content
      if (filteredLeads.length === 0) {
        setError('No leads to export based on the selected export option.')
        return
      }
      
      // Get headers from the first lead
      const headers = Object.keys(filteredLeads[0])
      const csvContent = [
        headers.join(','),
        ...filteredLeads.map((lead: any) => 
          headers.map(header => `"${(lead[header] || '').toString().replace(/"/g, '""')}"`).join(',')
        )
      ].join('\n')
      
      const blob = new Blob([csvContent], { type: 'text/csv' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      const suffix = exportOption === 'emails_only' ? '-emails-only' : '-all-leads'
      a.download = `${listDetails.list.name}${suffix}-${new Date().toISOString().split('T')[0]}.csv`
      a.click()
      window.URL.revokeObjectURL(url)
      
      console.log(`✅ Exported ${filteredLeads.length} leads (${exportOption})`)
    } catch (err) {
      console.error('Export error:', err)
      setError('Failed to export CSV file. Please try again.')
    }
  }

  const handleEmailEnrichment = async () => {
    // Prevent duplicate calls
    if (isEnriching) {
      console.log('⚠️ Email enrichment already in progress, ignoring duplicate call')
      return
    }

    if (!selectedListId) {
      setError('No list selected for email enrichment')
      return
    }

    try {
      setIsEnriching(true)
      setError(null)
      
      console.log(`🚀 Starting email enrichment for list: ${selectedListId}`)
      
      const result = await startEmailEnrichment.mutateAsync({
        listId: selectedListId
      })
      
      console.log('✅ Email enrichment started:', result)
      
      // Show success message - enrichment is now running in background
      setError(null)
      // The list will automatically refresh when status changes to completed
      
    } catch (error: any) {
      console.error('❌ Failed to start email enrichment:', error)
      setError(error.message || 'Failed to start email enrichment')
    } finally {
      // Reset the enriching flag after a delay to prevent rapid re-clicks
      setTimeout(() => {
        setIsEnriching(false)
      }, 2000)
    }
  }

  const handleDeleteList = async (listId: string) => {
    if (!confirm('Are you sure you want to delete this list? This action cannot be undone.')) {
      return
    }

    try {
      await deleteList.mutateAsync(listId)
      // If we're currently viewing the deleted list, go back to lists view
      if (selectedListId === listId) {
        setSelectedListId(null)
      }
    } catch (error: any) {
      setError(error.message || 'Failed to delete list. Please try again.')
    }
  }

  return (
    <LeadEnrichmentErrorBoundary>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900"></h1>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
              className="flex items-center gap-2"
            >
              {viewMode === 'grid' ? (
                <>
                  <List className="h-4 w-4" />
                  List View
                </>
              ) : (
                <>
                  <Grid3X3 className="h-4 w-4" />
                  Grid View
                </>
              )}
            </Button>
            <ImportLeadsDialog
              onSalesNavImport={handleSalesNavImport}
              onCSVUpload={handleCSVUploadFromDialog}
              isLoading={importSalesNavigator.isPending}
              isCSVUploading={uploadCSV.isPending}
            />
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Main Content */}
        {!selectedListId ? (
          <div className="space-y-6">

              {/* Lists Grid/List */}
              {listsLoading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="flex items-center gap-2">
                    <span>Loading your lists...</span>
                  </div>
                </div>
              ) : listsError ? (
                <Alert variant="destructive">
                  <AlertDescription>
                    Failed to load lists. Please try again.
                  </AlertDescription>
                </Alert>
              ) : !listsData?.lists || listsData.lists.length === 0 ? (
                <Card className="text-center py-12">
                  <CardContent>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No lists yet</h3>
                    <p className="text-gray-600 mb-4">
                      Create your first lead list by importing from Sales Navigator or uploading a CSV file.
                    </p>
                    <ImportLeadsDialog
                      onSalesNavImport={handleSalesNavImport}
                      onCSVUpload={handleCSVUploadFromDialog}
                      isLoading={importSalesNavigator.isPending}
                      isCSVUploading={uploadCSV.isPending}
                    />
                  </CardContent>
                </Card>
              ) : (
                <div className={cn(
                  "grid gap-4",
                  viewMode === 'grid' 
                    ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3" 
                    : "grid-cols-1"
                )}>
                  {listsData.lists.map((list) => (
                    <ListCard
                      key={list.id}
                      list={list}
                      onSelect={handleListSelect}
                      isSelected={selectedListId === list.id}
                      onDownload={handleExportList}
                      onDelete={handleDeleteList}
                      isDeleting={deleteList.isPending}
                    />
                  ))}
                </div>
              )}
          </div>
        ) : (
          <div className="space-y-6">
            {/* Back Button, Search Box, and Action Buttons */}
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4 flex-1">
                <Button
                  variant="outline"
                  onClick={() => setSelectedListId(null)}
                  className="flex items-center gap-2"
                >
                  ← Back to Lists
                </Button>
                <div className="flex-1 max-w-md">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      placeholder="Search leads..."
                      className="pl-10"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {listDetails?.list && (
                  <>
                    <Button
                      onClick={handleExportList}
                      className="bg-yellow-400 hover:bg-yellow-500 text-white"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Export CSV
                    </Button>
                    <Button
                      onClick={handleEmailEnrichment}
                      className="bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                      disabled={isEnriching}
                    >
                      {isEnriching ? (
                        <div className="flex items-center gap-2">
                          <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                          <span className="font-medium">Enriching Emails...</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <div className="w-5 h-5 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                            <Mail className="h-3 w-3" />
                          </div>
                          <span className="font-medium">Enrich Emails</span>
                        </div>
                      )}
                    </Button>
                  </>
                )}
              </div>
            </div>

            {/* Leads Table */}
            {listDetailsLoading ? (
              <Card>
                <CardContent className="py-12">
                  <div className="flex items-center justify-center">
                    <div className="flex items-center gap-2">
                      <span>Loading leads...</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : listDetails?.list ? (
              <LeadsTable
                leads={listDetails.list.leads || []}
                listName={listDetails.list.name}
                onExport={handleExportList}
                onEmailEnrichment={handleEmailEnrichment}
                isLoading={listDetailsLoading}
                isEnriching={isEnriching}
                emailEnrichmentStatus={(listDetails.list as any).emailEnrichmentStatus || 'not_started'}
                exportOption={(listDetails.list as any).exportOption || 'all_leads'}
                searchTerm={searchTerm}
                onSearchChange={setSearchTerm}
              />
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Failed to load leads</h3>
                  <p className="text-gray-600">Please try again or contact support if the issue persists.</p>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </LeadEnrichmentErrorBoundary>
  )
}