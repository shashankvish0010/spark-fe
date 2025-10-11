"use client"

import { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useDropzone } from "react-dropzone"
import { 
  Upload, 
  FileText, 
  AlertCircle, 
  Loader2,
  Import,
  Linkedin,
  ChevronDown,
  Mail,
  Users
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useDailyUsage } from "@/src/features/lead-enrichment/hooks"

interface ImportLeadsDialogProps {
  onSalesNavImport: (url: string, listName: string, limit?: number, exportOption?: 'emails_only' | 'all_leads') => Promise<void>
  onCSVUpload: (file: File) => void
  isLoading?: boolean
  isCSVUploading?: boolean
}

export default function ImportLeadsDialog({ 
  onSalesNavImport, 
  onCSVUpload,
  isLoading = false,
  isCSVUploading = false
}: ImportLeadsDialogProps) {
  const [open, setOpen] = useState(false)
  const [salesNavUrl, setSalesNavUrl] = useState("")
  const [listName, setListName] = useState("")
  const [leadLimit, setLeadLimit] = useState(100)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState("sales-navigator")
  const [exportOption, setExportOption] = useState<'emails_only' | 'all_leads'>('all_leads')
  
  // Get daily usage stats
  const { data: usageData, isLoading: usageLoading } = useDailyUsage()

  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    if (file) {
      setSelectedFile(file)
    }
  }, [])

  const handleUpload = () => {
    if (selectedFile) {
      onCSVUpload(selectedFile)
      setOpen(false)
      setSelectedFile(null)
    }
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "text/csv": [".csv"],
    },
    maxFiles: 1,
  })

  const handleSalesNavImport = async () => {
    if (!salesNavUrl.trim()) {
      setError("Please enter a Sales Navigator URL")
      return
    }

    if (!salesNavUrl.includes("linkedin.com/sales/search")) {
      setError("Please enter a valid Sales Navigator search URL")
      return
    }

    setError(null)

    try {
      await onSalesNavImport(salesNavUrl, listName || "Sales Navigator Import", leadLimit, exportOption)
      setOpen(false)
      setSalesNavUrl("")
      setListName("")
      setLeadLimit(100)
      setExportOption('all_leads')
    } catch (err: any) {
      setError(err.message || "Failed to import leads from Sales Navigator")
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button 
          variant="default" 
          className="bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-white font-semibold px-6 py-3 rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105 border-0"
        >
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
              <Import className="h-3 w-3" />
            </div>
            <span className="font-medium">Import Leads</span>
          </div>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Import Leads</DialogTitle>
          <DialogDescription>
            Choose how you want to import your leads
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="sales-navigator">
              <Linkedin className="h-4 w-4 mr-2" />
              Sales Navigator
            </TabsTrigger>
            <TabsTrigger value="csv">
              <FileText className="h-4 w-4 mr-2" />
              Import CSV
            </TabsTrigger>
          </TabsList>

          <TabsContent value="sales-navigator" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="list-name">List Name (Optional)</Label>
              <Input
                id="list-name"
                placeholder="e.g., Tech Leads Q1 2024"
                value={listName}
                onChange={(e) => setListName(e.target.value)}
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="sales-nav-url">Sales Navigator Search URL</Label>
              <Input
                id="sales-nav-url"
                placeholder="https://www.linkedin.com/sales/search/..."
                value={salesNavUrl}
                onChange={(e) => {
                  setSalesNavUrl(e.target.value)
                  setError(null)
                }}
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="lead-limit">Number of Leads to Scrape</Label>
              <Input
                id="lead-limit"
                type="number"
                min="1"
                max={usageData?.usage?.remainingQuota || 2500}
                placeholder="10"
                value={leadLimit}
                onChange={(e) => setLeadLimit(Math.min(usageData?.usage?.remainingQuota || 2500, Math.max(1, parseInt(e.target.value) || 10)))}
                disabled={isLoading}
              />
              <p className="text-xs text-gray-500">
                Maximum {usageData?.usage?.remainingQuota || 2500} leads remaining today (daily limit: {usageData?.usage?.dailyLimit || 2400})
              </p>
            </div>

            {/* Daily Usage Quota Display */}
            {usageData?.usage && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-blue-900 flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    Daily Quota Status
                  </h4>
                  <span className="text-sm text-blue-700">
                    {usageData.usage.totalLeadsToday} / {usageData.usage.dailyLimit} used
                  </span>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-blue-700">Leads scraped today:</span>
                    <span className="font-medium text-blue-900">{usageData.usage.totalLeadsToday.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-blue-700">Quota remaining:</span>
                    <span className="font-medium text-blue-900">{usageData.usage.remainingQuota.toLocaleString()}</span>
                  </div>
                </div>
                
                <div className="w-full bg-blue-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                    style={{ 
                      width: `${Math.min(100, (usageData.usage.totalLeadsToday / usageData.usage.dailyLimit) * 100)}%` 
                    }}
                  ></div>
                </div>
                
                {usageData.usage.remainingQuota < leadLimit && (
                  <div className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded p-2">
                    ⚠️ You're requesting {leadLimit} leads but only have {usageData.usage.remainingQuota} remaining today.
                    {usageData.usage.remainingQuota > 0 && (
                      <span> We'll adjust the limit to {usageData.usage.remainingQuota} leads.</span>
                    )}
                  </div>
                )}
                
                {usageData.usage.remainingQuota === 0 && (
                  <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded p-2">
                    🚫 You've reached your daily limit of {usageData.usage.dailyLimit} leads. Try again tomorrow.
                  </div>
                )}
              </div>
            )}

            {/* Export Option */}
            <div className="space-y-2">
              <Label htmlFor="export-option">Export Option (After Enrichment)</Label>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-between"
                    disabled={isLoading}
                  >
                    <div className="flex items-center gap-2">
                      {exportOption === 'emails_only' ? (
                        <>
                          <Mail className="h-4 w-4" />
                          <span>Leads with Emails Only</span>
                        </>
                      ) : (
                        <>
                          <Users className="h-4 w-4" />
                          <span>All Leads</span>
                        </>
                      )}
                    </div>
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-full">
                  <DropdownMenuItem 
                    onClick={() => setExportOption('all_leads')}
                    className="flex items-center gap-2"
                  >
                    <Users className="h-4 w-4" />
                    <div>
                      <div className="font-medium">All Leads</div>
                      <div className="text-xs text-gray-500">Export all leads regardless of email status</div>
                    </div>
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => setExportOption('emails_only')}
                    className="flex items-center gap-2"
                  >
                    <Mail className="h-4 w-4" />
                    <div>
                      <div className="font-medium">Leads with Emails Only</div>
                      <div className="text-xs text-gray-500">Export only leads that have enriched emails</div>
                    </div>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <p className="text-xs text-gray-500">
                Choose what to export after email enrichment is completed
              </p>
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setOpen(false)
                  setSalesNavUrl("")
                  setListName("")
                  setError(null)
                }}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSalesNavImport}
                disabled={isLoading || !salesNavUrl.trim() || usageData?.usage?.remainingQuota === 0}
                className="bg-yellow-400 hover:bg-yellow-500 text-white disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Importing...
                  </>
                ) : usageData?.usage?.remainingQuota === 0 ? (
                  <>
                    <AlertCircle className="h-4 w-4 mr-2" />
                    Daily Limit Reached
                  </>
                ) : (
                  <>
                    <Linkedin className="h-4 w-4 mr-2" />
                    Import Leads
                  </>
                )}
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="csv" className="space-y-4 mt-4">
            <div
              {...getRootProps()}
              className={cn(
                "border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors",
                isDragActive ? "border-blue-500 bg-blue-50" : selectedFile ? "border-green-500 bg-green-50" : "border-gray-300 hover:border-gray-400"
              )}
            >
              <input {...getInputProps()} />
              <div className="flex flex-col items-center gap-2">
                <Upload className="h-12 w-12 text-gray-400" />
                {isDragActive ? (
                  <p className="text-sm text-gray-600">Drop the CSV file here...</p>
                ) : selectedFile ? (
                  <>
                    <p className="text-sm text-green-600 font-medium">
                      ✓ {selectedFile.name} selected
                    </p>
                    <p className="text-xs text-gray-500">
                      Click "Upload CSV" to process the file
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-sm text-gray-600">
                      Drag and drop your CSV file here, or click to select
                    </p>
                    <p className="text-xs text-gray-500">
                      CSV files only, max 10MB
                    </p>
                    <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded text-xs text-blue-700">
                      <strong>Required columns:</strong> First Name, Last Name, LinkedIn URL, Company
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setOpen(false)} disabled={isLoading}>
                Cancel
              </Button>
              <Button 
                onClick={handleUpload}
                disabled={isLoading || isCSVUploading || !selectedFile}
                className="bg-blue-500 hover:bg-blue-600 text-white disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading || isCSVUploading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <FileText className="h-4 w-4 mr-2" />
                    Upload CSV
                  </>
                )}
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}

