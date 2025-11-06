"use client"

import { useRouter } from "next/navigation"
import React, { useState, useCallback } from "react"
import { useDropzone } from "react-dropzone"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  ArrowLeft,
  Mail,
  MessageSquare,
  Smartphone,
  Calendar,
  Users,
  Workflow,
  Pause,
  Play,
  Settings,
  Info,
  Star,
  Download,
  Upload,
  Plus,
  CheckCircle,
  AlertTriangle,
  FileText,
  X,
} from "lucide-react"
import Link from "next/link"
import { DuplicateLeadsSelector } from "@/components/DuplicateLeadsSelector"
import { ValidationSummary } from "@/components/ValidationSummary"
import { DragDropFieldMapping } from "@/components/DragDropFieldMapping"
import { useEnhancedCSVProcessor, parseCSV, validateCSVFile, useJobStatus } from "@/src/features/uploads/hooks"
import { DuplicatesFoundResponse, ValidationResponse, DuplicateLead, QueueUploadResponse } from "@/src/features/uploads/calls"
import { useCampaignChannels } from "@/features/campaigns"
import { toast } from "sonner"

// Mock campaign data
const campaignData = {
  id: 1,
  name: "Tech Startups Outreach",
  description: "Targeting early-stage tech startups for product demo",
  status: "running",
  leads: 124,
  channels: ["email", "linkedin", "sms"],
  progress: 68,
  startDate: "2023-05-15",
  endDate: "2023-07-15",
  sequencer: "High Net Worth Outreach",
  metrics: {
    email: {
      sent: 342,
      delivered: 336,
      opened: 189,
      clicked: 76,
      replied: 28,
      bounced: 6,
      openRate: 56.3,
      clickRate: 22.6,
      replyRate: 8.3,
      opportunities: 5,
      opportunityValue: 12500,
    },
    linkedin: {
      connectionsSent: 98,
      connectionsAccepted: 64,
      messagesSent: 72,
      messagesReplied: 31,
      inMailsSent: 26,
      inMailsReplied: 8,
      connectionRate: 65.3,
      messageReplyRate: 43.1,
      inMailReplyRate: 30.8,
    },
    sms: {
      sent: 86,
      delivered: 83,
      replied: 19,
      optOut: 3,
      deliveryRate: 96.5,
      replyRate: 22.9,
      optOutRate: 3.5,
    },
  },
  timeline: [
    { date: "2023-05-15", event: "Campaign started", type: "status" },
    { date: "2023-05-15", event: "First email batch sent (50)", type: "email" },
    { date: "2023-05-16", event: "LinkedIn connections started", type: "linkedin" },
    { date: "2023-05-18", event: "First SMS batch sent (30)", type: "sms" },
    { date: "2023-05-20", event: "First opportunity created ($2,500)", type: "opportunity" },
    { date: "2023-05-22", event: "Second email batch sent (50)", type: "email" },
    { date: "2023-05-25", event: "Second opportunity created ($3,000)", type: "opportunity" },
    { date: "2023-05-28", event: "Third email batch sent (50)", type: "email" },
    { date: "2023-06-01", event: "Second SMS batch sent (30)", type: "sms" },
    { date: "2023-06-05", event: "Third opportunity created ($2,000)", type: "opportunity" },
  ],
}

export default function CampaignDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const resolvedParams = React.use(params)
  const campaignId = resolvedParams.id
  
  // Fetch campaign channels to determine which fields to show in column mapping
  const { data: campaignChannels } = useCampaignChannels(campaignId)
  
  // Determine which channels are associated with the campaign
  const hasEmailChannels = campaignChannels && 
    Array.isArray(campaignChannels.emails) && 
    campaignChannels.emails.length > 0
  
  const hasLinkedInChannels = campaignChannels && 
    Array.isArray(campaignChannels.linkedin) && 
    campaignChannels.linkedin.length > 0
  
  // Initialize column mapping conditionally based on campaign channels
  const initialColumnMapping = React.useMemo(() => {
    const baseMapping: Record<string, string> = {
      name: "",
      company: "",
      title: "",
      phone: "",
    }
    
    // Only include email if email channels are associated
    if (hasEmailChannels) {
      baseMapping.email = ""
    }
    
    // Only include linkedin if LinkedIn channels are associated
    if (hasLinkedInChannels) {
      baseMapping.linkedin = ""
    }
    
    return baseMapping
  }, [hasEmailChannels, hasLinkedInChannels])
  
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false)
  const [uploadStep, setUploadStep] = useState(1)
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [csvData, setCsvData] = useState<string[][]>([])
  const [columnMapping, setColumnMapping] = useState<Record<string, string>>(initialColumnMapping)
  
  // Update column mapping when campaign channels change
  React.useEffect(() => {
    setColumnMapping(initialColumnMapping)
  }, [initialColumnMapping])
  const [isProcessing, setIsProcessing] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  
  // New state for enhanced flow
  const [duplicatesData, setDuplicatesData] = useState<DuplicateLead[]>([])
  const [validationResult, setValidationResult] = useState<ValidationResponse | null>(null)
  const [uploadResult, setUploadResult] = useState<DuplicatesFoundResponse | ValidationResponse | null>(null)

  // New state for queue-based system
  const [jobId, setJobId] = useState<string | null>(null)
  const [currentPhase, setCurrentPhase] = useState<string>('')

  // Enhanced CSV processor hook
  const { processCSVFileWithDuplicates, handleDuplicateResolution, isProcessing: isEnhancedProcessing } = useEnhancedCSVProcessor()
  
  // Job status polling
  const { data: jobStatus, isLoading: isJobLoading } = useJobStatus(jobId, true)
  
  // Handle job status updates
  React.useEffect(() => {
    if (jobStatus) {
      setUploadProgress(jobStatus.progress)
      setCurrentPhase(jobStatus.currentPhase)
      
      if (jobStatus.status === 'completed' && jobStatus.result) {
        const result = jobStatus.result
        
        // Check if we have duplicates that need user selection
        // Only show duplicate selection if we haven't already processed duplicates
        if (result.duplicates && result.duplicates.hasDuplicates && result.duplicates.duplicates.length > 0 && uploadStep !== 4) {
          setDuplicatesData(result.duplicates.duplicates)
          setUploadStep(4) // Show duplicate selection
        } else {
          // No duplicates or duplicates already handled, show validation summary
          const validationResponse: ValidationResponse = {
            message: 'Processing completed successfully',
            data: result
          }
          setValidationResult(validationResponse)
          setUploadStep(5) // Show validation summary
        }
        
        // Reset job tracking and processing state
        setJobId(null)
        setCurrentPhase('')
        setIsProcessing(false) // Reset processing state when job completes
      } else if (jobStatus.status === 'failed') {
        toast.error(jobStatus.error || 'Job processing failed')
        setJobId(null)
        setCurrentPhase('')
        setIsProcessing(false)
        setUploadStep(6) // Show error step
      }
    }
  }, [jobStatus, uploadStep])

  // CSV parsing function
  const parseCSV = (text: string): string[][] => {
    const lines = text.split('\n').filter(line => line.trim())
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

  // File upload handling
  const onDrop = useCallback((acceptedFiles: File[]) => {
    const selectedFile = acceptedFiles[0]
    if (selectedFile) {
      setUploadedFile(selectedFile)
      const reader = new FileReader()
      reader.onload = (e) => {
        const text = e.target?.result as string
        const parsedData = parseCSV(text)
        setCsvData(parsedData)
        setUploadStep(2)
      }
      reader.readAsText(selectedFile)
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "text/csv": [".csv"],
    },
    maxFiles: 1,
  })

  // Column mapping handling
  const handleColumnMapping = (field: string, value: string) => {
    setColumnMapping((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  // Enhanced process leads with duplicate handling
  const handleProcessLeads = async () => {
    if (!uploadedFile) {
      return;
    }

    setUploadStep(3);
    setIsProcessing(true);

    try {
      // Use the enhanced CSV processor
      const result = await processCSVFileWithDuplicates(
        uploadedFile,
        (progress) => setUploadProgress(progress)
      );

      setUploadResult(result as unknown as DuplicatesFoundResponse | ValidationResponse);

      // Check if we have duplicates
      if ((result.data as unknown as DuplicatesFoundResponse).data.duplicates?.hasDuplicates) {
        setDuplicatesData((result.data as unknown as DuplicatesFoundResponse).data.duplicates.duplicates);
        setUploadStep(4); // Show duplicate selection
      } else {
        // No duplicates, show validation summary
        setValidationResult(result as unknown as ValidationResponse);
        setUploadStep(5); // Show validation summary
      }
    } catch (error) {
      console.error('Error processing leads:', error);
      setUploadStep(6); // Show error
    } finally {
      setIsProcessing(false);
      setUploadProgress(100);
    }
  };

  // Handle duplicate resolution
  const handleDuplicateResolutionConfirm = async (selectedLeads: DuplicateLead[], excludedLeads: DuplicateLead[]) => {
    if (!uploadedFile) return;

    setIsProcessing(true);
    setUploadProgress(0);

    try {
      const result = await handleDuplicateResolution(
        uploadedFile,
        selectedLeads,
        excludedLeads,
        (progress) => setUploadProgress(progress)
      );

      // Set the jobId for polling
      setJobId(result.data.jobId);
      setCurrentPhase('Processing duplicate resolution...');
      setUploadStep(3); // Show processing step
      
      toast.success(`Duplicate resolution started. Processing ${selectedLeads.length} selected leads...`);
    } catch (error) {
      console.error('Error resolving duplicates:', error);
      toast.error('Failed to process duplicate selections');
      setUploadStep(6); // Show error
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle file download
  const handleDownload = (type: 'original' | 'processed') => {
    if (!uploadResult) return;

    const fileUrl = type === 'original' 
      ? uploadResult.data.original.fileUrl 
      : 'processed' in uploadResult.data && uploadResult.data.processed?.fileUrl;

    if (fileUrl) {
      window.open(fileUrl, '_blank');
    }
  };

  // Reset upload dialog
  const resetUploadDialog = () => {
    setUploadStep(1)
    setUploadedFile(null)
    setCsvData([])
    setColumnMapping({
      name: "",
      company: "",
      title: "",
      email: "",
      phone: "",
      linkedin: "",
    })
    setUploadProgress(0)
    setUploadResult(null)
    setDuplicatesData([])
    setValidationResult(null)
    setIsProcessing(false)
    setJobId(null)
    setCurrentPhase('')
  }

  const getChannelIcon = (channel: string) => {
    switch (channel) {
      case "email":
        return <Mail className="h-4 w-4" />
      case "linkedin":
        return <MessageSquare className="h-4 w-4" />
      case "sms":
        return <Smartphone className="h-4 w-4" />
      default:
        return <Mail className="h-4 w-4" />
    }
  }

  const getChannelColor = (channel: string) => {
    switch (channel) {
      case "email":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "linkedin":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "sms":
        return "bg-green-100 text-green-800 border-green-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/campaigns">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold">{campaignData.name}</h1>
            <p className="text-gray-500">{campaignData.description}</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Dialog open={isUploadDialogOpen} onOpenChange={(open) => {
            setIsUploadDialogOpen(open)
            if (!open) resetUploadDialog()
          }}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Upload className="mr-2 h-4 w-4" />
                Upload Leads
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Upload Leads to Campaign</DialogTitle>
                <DialogDescription>
                  Add new leads to "{campaignData.name}" by uploading a CSV file
                </DialogDescription>
              </DialogHeader>

              {/* Step 1: File Upload */}
              {uploadStep === 1 && (
                <div className="space-y-4">
                  <div
                    {...getRootProps()}
                    className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                      isDragActive
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-300 hover:border-blue-400 hover:bg-gray-50"
                    }`}
                  >
                    <input {...getInputProps()} />
                    <Upload className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                    <p className="text-lg font-medium">
                      Drag and drop your CSV file here, or click to browse
                    </p>
                    <p className="text-sm text-gray-500 mt-2">
                      Supported format: CSV files with lead information
                    </p>
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h4 className="font-medium text-blue-900 mb-2">CSV Format Requirements:</h4>
                    <ul className="text-sm text-blue-800 space-y-1">
                      <li>• Include headers in the first row</li>
                      <li>• Required columns: Name, Email</li>
                      <li>• Optional columns: Company, Title, Phone, LinkedIn</li>
                      <li>• Maximum file size: 10MB</li>
                    </ul>
                  </div>
                </div>
              )}

              {/* Step 2: Column Mapping */}
              {uploadStep === 2 && csvData.length > 0 && (
                <div className="space-y-4">
                  {/* File Info and Change File Button */}
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <Upload className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-sm">{uploadedFile?.name}</p>
                        <p className="text-xs text-gray-500">
                          {uploadedFile?.size ? `${(uploadedFile.size / 1024).toFixed(1)} KB` : 'Unknown size'} • {csvData.length - 1} rows
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setUploadedFile(null)
                        setCsvData([])
                        setColumnMapping(initialColumnMapping)
                        setUploadStep(1)
                      }}
                    >
                      <Upload className="mr-2 h-4 w-4" />
                      Upload Different File
                    </Button>
                  </div>

                  <div className="flex items-center space-x-2 mb-4">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span className="font-medium">File uploaded successfully!</span>
                    <span className="text-sm text-gray-500">({csvData.length - 1} leads found)</span>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <h4 className="font-medium mb-3">Map CSV Columns to Lead Fields</h4>
                      <div className="space-y-3">
                        {Object.entries(columnMapping).map(([field, value]) => (
                          <div key={field} className="space-y-1">
                            <Label htmlFor={field} className="capitalize">
                              {field === "linkedin" ? "LinkedIn URL" : field}
                              {field === "name" || (field === "email" && hasEmailChannels) ? (
                                <span className="text-red-500 ml-1">*</span>
                              ) : null}
                            </Label>
                            <Select value={value} onValueChange={(val) => handleColumnMapping(field, val)}>
                              <SelectTrigger>
                                <SelectValue placeholder={`Select column for ${field}`} />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="skip">Skip this field</SelectItem>
                                {csvData[0]?.map((header, index) => {
                                  // Skip empty headers or provide fallback
                                  if (!header || header.trim() === '') {
                                    return null;
                                  }
                                  return (
                                    <SelectItem key={index} value={header}>
                                      {header}
                                    </SelectItem>
                                  );
                                }).filter(Boolean)}
                              </SelectContent>
                            </Select>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium mb-3">Preview (First 5 rows)</h4>
                      <div className="border rounded-lg overflow-hidden">
                        <div className="max-h-60 overflow-y-auto">
                          <table className="w-full text-sm">
                            <thead className="bg-gray-50">
                              <tr>
                                {csvData[0]?.map((header, index) => (
                                  <th key={index} className="px-3 py-2 text-left font-medium">
                                    {header}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {csvData.slice(1, 6).map((row, rowIndex) => (
                                <tr key={rowIndex} className="border-t">
                                  {row.map((cell, cellIndex) => (
                                    <td key={cellIndex} className="px-3 py-2">
                                      {cell}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3: Processing */}
              {uploadStep === 3 && (
                <div className="space-y-4 text-center py-8">
                  <div className="animate-spin h-12 w-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto"></div>
                  <h4 className="text-lg font-medium">Processing Leads...</h4>
                  <p className="text-sm text-gray-500">Validating and importing your leads</p>
                  <div className="max-w-xs mx-auto">
                    <Progress value={uploadProgress} className="h-2" />
                    <p className="text-sm text-gray-500 mt-2">{uploadProgress}% complete</p>
                  </div>
                </div>
              )}

              {/* Step 4: Duplicate Selection */}
              {uploadStep === 4 && duplicatesData.length > 0 && (
                <DuplicateLeadsSelector
                  duplicates={duplicatesData}
                  onConfirm={handleDuplicateResolutionConfirm}
                  onCancel={() => setUploadStep(3)}
                  isLoading={isProcessing}
                />
              )}

              {/* Step 5: Validation Summary */}
              {uploadStep === 5 && validationResult && (
                <ValidationSummary 
                  validationResult={validationResult} 
                  onDownload={handleDownload}
                />
              )}

              {/* Step 6: Error */}
              {uploadStep === 6 && (
                <div className="text-center py-8">
                  <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Upload Failed</h3>
                  <p className="text-gray-600">There was an error processing your file. Please try again.</p>
                </div>
              )}

              <DialogFooter>
                {uploadStep === 1 && (
                  <Button variant="outline" onClick={() => setIsUploadDialogOpen(false)}>
                    Cancel
                  </Button>
                )}
                {uploadStep === 2 && (
                  <>
                    <Button variant="outline" onClick={() => setUploadStep(1)}>
                      Back
                    </Button>
                    <Button 
                      onClick={handleProcessLeads}
                      disabled={!columnMapping.name || (hasEmailChannels && !columnMapping.email)}
                    >
                      Process Leads
                    </Button>
                  </>
                )}
                {uploadStep === 3 && (
                  <div className="w-full text-center">
                    <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-2"></div>
                    <p className="text-sm text-gray-500">Processing...</p>
                  </div>
                )}
                {uploadStep === 5 && (
                  <Button onClick={() => setIsUploadDialogOpen(false)}>
                    Done
                  </Button>
                )}
                {uploadStep === 6 && (
                  <Button onClick={() => setIsUploadDialogOpen(false)}>
                    Close
                  </Button>
                )}
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Export Data
          </Button>
          {campaignData.status === "running" ? (
            <Button variant="outline">
              <Pause className="mr-2 h-4 w-4" />
              Pause Campaign
            </Button>
          ) : (
            <Button>
              <Play className="mr-2 h-4 w-4" />
              Resume Campaign
            </Button>
          )}
          <Button variant="outline">
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Campaign Status Card */}
      <Card>
        <CardContent className="p-6">
          <div className="grid gap-6 md:grid-cols-4">
            <div className="space-y-1">
              <div className="text-sm text-gray-500">Status</div>
              <div className="flex items-center space-x-2">
                <Badge variant={campaignData.status === "running" ? "default" : "secondary"} className="capitalize">
                  {campaignData.status}
                </Badge>
                <span className="text-sm text-gray-500">
                  {campaignData.status === "running" ? "Active" : "Inactive"}
                </span>
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-sm text-gray-500">Channels</div>
              <div className="flex flex-wrap gap-1">
                {campaignData.channels.map((channel) => (
                  <Badge
                    key={channel}
                    variant="outline"
                    className={`flex items-center gap-1 ${getChannelColor(channel)}`}
                  >
                    {getChannelIcon(channel)}
                    <span className="capitalize">{channel}</span>
                  </Badge>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-sm text-gray-500">Timeline</div>
              <div className="flex items-center space-x-2">
                <Calendar className="h-4 w-4 text-gray-500" />
                <span>
                  {new Date(campaignData.startDate).toLocaleDateString()} -{" "}
                  {new Date(campaignData.endDate).toLocaleDateString()}
                </span>
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-sm text-gray-500">Sequencer</div>
              <div className="flex items-center space-x-2">
                <Workflow className="h-4 w-4 text-emerald-600" />
                <span className="text-emerald-600">{campaignData.sequencer}</span>
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-2">
            <div className="flex justify-between text-sm">
              <div className="flex items-center space-x-2">
                <Users className="h-4 w-4 text-gray-500" />
                <span>{campaignData.leads} leads</span>
              </div>
              <span>
                Progress: {campaignData.progress}% ({Math.round((campaignData.progress / 100) * campaignData.leads)}/
                {campaignData.leads} leads)
              </span>
            </div>
            <Progress value={campaignData.progress} className="h-2" />
          </div>
        </CardContent>
      </Card>

      {/* Campaign Summary */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center space-x-2">
              <Mail className="h-5 w-5 text-blue-600" />
              <CardTitle>Email Summary</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <div className="text-sm text-gray-500">Sent</div>
                <div className="text-2xl font-bold">{campaignData.metrics.email.sent}</div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-gray-500">Delivered</div>
                <div className="text-2xl font-bold">{campaignData.metrics.email.delivered}</div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-gray-500">Open Rate</div>
                <div className="text-2xl font-bold">{campaignData.metrics.email.openRate}%</div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-gray-500">Click Rate</div>
                <div className="text-2xl font-bold">{campaignData.metrics.email.clickRate}%</div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-gray-500">Reply Rate</div>
                <div className="text-2xl font-bold">{campaignData.metrics.email.replyRate}%</div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-gray-500">Opportunities</div>
                <div className="text-2xl font-bold">{campaignData.metrics.email.opportunities}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center space-x-2">
              <MessageSquare className="h-5 w-5 text-blue-700" />
              <CardTitle>LinkedIn Summary</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <div className="text-sm text-gray-500">Connections Sent</div>
                <div className="text-2xl font-bold">{campaignData.metrics.linkedin.connectionsSent}</div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-gray-500">Connections Accepted</div>
                <div className="text-2xl font-bold">{campaignData.metrics.linkedin.connectionsAccepted}</div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-gray-500">Messages Sent</div>
                <div className="text-2xl font-bold">{campaignData.metrics.linkedin.messagesSent}</div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-gray-500">Message Replies</div>
                <div className="text-2xl font-bold">{campaignData.metrics.linkedin.messagesReplied}</div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-gray-500">InMails Sent</div>
                <div className="text-2xl font-bold">{campaignData.metrics.linkedin.inMailsSent}</div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-gray-500">InMail Replies</div>
                <div className="text-2xl font-bold">{campaignData.metrics.linkedin.inMailsReplied}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center space-x-2">
              <Smartphone className="h-5 w-5 text-green-600" />
              <CardTitle>SMS Summary</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <div className="text-sm text-gray-500">Sent</div>
                <div className="text-2xl font-bold">{campaignData.metrics.sms.sent}</div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-gray-500">Delivered</div>
                <div className="text-2xl font-bold">{campaignData.metrics.sms.delivered}</div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-gray-500">Replied</div>
                <div className="text-2xl font-bold">{campaignData.metrics.sms.replied}</div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-gray-500">Opt-outs</div>
                <div className="text-2xl font-bold">{campaignData.metrics.sms.optOut}</div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-gray-500">Delivery Rate</div>
                <div className="text-2xl font-bold">{campaignData.metrics.sms.deliveryRate}%</div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-gray-500">Reply Rate</div>
                <div className="text-2xl font-bold">{campaignData.metrics.sms.replyRate}%</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed LinkedIn Metrics */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-2">
            <MessageSquare className="h-5 w-5 text-blue-700" />
            <CardTitle>LinkedIn Performance</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-6">
            <div className="space-y-1 text-center">
              <div className="text-3xl font-bold">{campaignData.metrics.linkedin.connectionsSent}</div>
              <div className="text-sm text-gray-500">Connections Sent</div>
            </div>
            <div className="space-y-1 text-center">
              <div className="text-3xl font-bold">
                {campaignData.metrics.linkedin.connectionsAccepted}{" "}
                <span className="text-sm text-green-600">{campaignData.metrics.linkedin.connectionRate}%</span>
              </div>
              <div className="text-sm text-gray-500">Connections Accepted</div>
            </div>
            <div className="space-y-1 text-center">
              <div className="text-3xl font-bold">{campaignData.metrics.linkedin.messagesSent}</div>
              <div className="text-sm text-gray-500">Messages Sent</div>
            </div>
            <div className="space-y-1 text-center">
              <div className="text-3xl font-bold">
                {campaignData.metrics.linkedin.messagesReplied}{" "}
                <span className="text-sm text-green-600">{campaignData.metrics.linkedin.messageReplyRate}%</span>
              </div>
              <div className="text-sm text-gray-500">Message Replies</div>
            </div>
            <div className="space-y-1 text-center">
              <div className="text-3xl font-bold">{campaignData.metrics.linkedin.inMailsSent}</div>
              <div className="text-sm text-gray-500">InMails Sent</div>
            </div>
            <div className="space-y-1 text-center">
              <div className="text-3xl font-bold">
                {campaignData.metrics.linkedin.inMailsReplied}{" "}
                <span className="text-sm text-green-600">{campaignData.metrics.linkedin.inMailReplyRate}%</span>
              </div>
              <div className="text-sm text-gray-500">InMail Replies</div>
            </div>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span>Connection Rate</span>
                <span>{campaignData.metrics.linkedin.connectionRate}%</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-700 rounded-full"
                  style={{ width: `${campaignData.metrics.linkedin.connectionRate}%` }}
                ></div>
              </div>
            </div>
            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span>Message Reply Rate</span>
                <span>{campaignData.metrics.linkedin.messageReplyRate}%</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-700 rounded-full"
                  style={{ width: `${campaignData.metrics.linkedin.messageReplyRate}%` }}
                ></div>
              </div>
            </div>
            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span>InMail Reply Rate</span>
                <span>{campaignData.metrics.linkedin.inMailReplyRate}%</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-700 rounded-full"
                  style={{ width: `${campaignData.metrics.linkedin.inMailReplyRate}%` }}
                ></div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Email Metrics */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-2">
            <Mail className="h-5 w-5 text-blue-600" />
            <CardTitle>Email Performance</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-5">
            <div className="space-y-1 text-center">
              <div className="text-3xl font-bold">{campaignData.metrics.email.sent}</div>
              <div className="text-sm text-gray-500">Total sent</div>
            </div>
            <div className="space-y-1 text-center">
              <div className="text-3xl font-bold">{campaignData.metrics.email.openRate}%</div>
              <div className="text-sm text-gray-500">Open rate</div>
              <div className="text-xs text-gray-500">({campaignData.metrics.email.opened} opened)</div>
            </div>
            <div className="space-y-1 text-center">
              <div className="text-3xl font-bold">{campaignData.metrics.email.clickRate}%</div>
              <div className="text-sm text-gray-500">Click rate</div>
              <div className="text-xs text-gray-500">({campaignData.metrics.email.clicked} clicked)</div>
            </div>
            <div className="space-y-1 text-center">
              <div className="text-3xl font-bold">{campaignData.metrics.email.replyRate}%</div>
              <div className="text-sm text-gray-500">Reply rate</div>
              <div className="text-xs text-gray-500">({campaignData.metrics.email.replied} replied)</div>
            </div>
            <div className="space-y-1 text-center">
              <div className="text-3xl font-bold flex items-center justify-center">
                {campaignData.metrics.email.opportunities}{" "}
                <span className="text-green-600 text-lg ml-2">
                  ${campaignData.metrics.email.opportunityValue.toLocaleString()}
                </span>
              </div>
              <div className="text-sm text-gray-500">Opportunities</div>
            </div>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span>Open Rate</span>
                <span>{campaignData.metrics.email.openRate}%</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-600 rounded-full"
                  style={{ width: `${campaignData.metrics.email.openRate}%` }}
                ></div>
              </div>
            </div>
            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span>Click Rate</span>
                <span>{campaignData.metrics.email.clickRate}%</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-600 rounded-full"
                  style={{ width: `${campaignData.metrics.email.clickRate}%` }}
                ></div>
              </div>
            </div>
            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span>Reply Rate</span>
                <span>{campaignData.metrics.email.replyRate}%</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-600 rounded-full"
                  style={{ width: `${campaignData.metrics.email.replyRate}%` }}
                ></div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detailed SMS Metrics */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-2">
            <Smartphone className="h-5 w-5 text-green-600" />
            <CardTitle>SMS Performance</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-4">
            <div className="space-y-1 text-center">
              <div className="text-3xl font-bold">{campaignData.metrics.sms.sent}</div>
              <div className="text-sm text-gray-500">Total sent</div>
            </div>
            <div className="space-y-1 text-center">
              <div className="text-3xl font-bold">
                {campaignData.metrics.sms.delivered}{" "}
                <span className="text-sm text-green-600">{campaignData.metrics.sms.deliveryRate}%</span>
              </div>
              <div className="text-sm text-gray-500">Delivered</div>
            </div>
            <div className="space-y-1 text-center">
              <div className="text-3xl font-bold">
                {campaignData.metrics.sms.replied}{" "}
                <span className="text-sm text-green-600">{campaignData.metrics.sms.replyRate}%</span>
              </div>
              <div className="text-sm text-gray-500">Replies</div>
            </div>
            <div className="space-y-1 text-center">
              <div className="text-3xl font-bold">
                {campaignData.metrics.sms.optOut}{" "}
                <span className="text-sm text-red-600">{campaignData.metrics.sms.optOutRate}%</span>
              </div>
              <div className="text-sm text-gray-500">Opt-outs</div>
            </div>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span>Delivery Rate</span>
                <span>{campaignData.metrics.sms.deliveryRate}%</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-green-600 rounded-full"
                  style={{ width: `${campaignData.metrics.sms.deliveryRate}%` }}
                ></div>
              </div>
            </div>
            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span>Reply Rate</span>
                <span>{campaignData.metrics.sms.replyRate}%</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-green-600 rounded-full"
                  style={{ width: `${campaignData.metrics.sms.replyRate}%` }}
                ></div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Campaign Timeline */}
      <Card>
        <CardHeader>
          <CardTitle>Campaign Timeline</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {campaignData.timeline.map((event, index) => (
              <div key={index} className="flex items-start space-x-3">
                <div className="flex-shrink-0">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      event.type === "email"
                        ? "bg-blue-100 text-blue-600"
                        : event.type === "linkedin"
                          ? "bg-blue-100 text-blue-700"
                          : event.type === "sms"
                            ? "bg-green-100 text-green-600"
                            : event.type === "opportunity"
                              ? "bg-amber-100 text-amber-600"
                              : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {event.type === "email" ? (
                      <Mail className="h-4 w-4" />
                    ) : event.type === "linkedin" ? (
                      <MessageSquare className="h-4 w-4" />
                    ) : event.type === "sms" ? (
                      <Smartphone className="h-4 w-4" />
                    ) : event.type === "opportunity" ? (
                      <Star className="h-4 w-4" />
                    ) : (
                      <Info className="h-4 w-4" />
                    )}
                  </div>
                </div>
                <div className="flex-grow">
                  <div className="text-sm text-gray-500">{new Date(event.date).toLocaleDateString()}</div>
                  <div className="font-medium">{event.event}</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
