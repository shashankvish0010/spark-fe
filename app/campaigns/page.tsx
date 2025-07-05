"use client"

import { useState, useCallback, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Progress } from "@/components/ui/progress"
import {
  Plus,
  Play,
  Pause,
  Mail,
  MessageSquare,
  Smartphone,
  Calendar,
  MoreHorizontal,
  Users,
  Workflow,
  ExternalLink,
  CheckCircle,
  AlertCircle,
  Loader2,
  Upload,
  FileText,
  X,
  Download,
  AlertTriangle,
} from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import Link from "next/link"
import { 
  useCampaigns, 
  useCreateCampaign, 
  useUpdateCampaignStatus, 
  useDeleteCampaign,
  CreateCampaignRequest,
  CampaignChannel,
  CampaignStatus,
  Campaign
} from "@/features/campaigns"
import { useDropzone } from "react-dropzone"
import { Table, TableHeader, TableBody, TableCell, TableHead, TableRow } from "@/components/ui/table"

// Mock sequencer options
const sequencerOptions = [
  { id: "seq_1", name: "High Net Worth Outreach", description: "Multi-channel sequence for high-value prospects" },
  { id: "seq_2", name: "Quick Follow-up", description: "Simple 2-step email sequence" },
  { id: "seq_3", name: "LinkedIn + Email Combo", description: "Professional networking approach" },
  { id: "seq_4", name: "SMS + Email Hybrid", description: "Text and email combination" },
]

export default function CampaignsPage() {
  const router = useRouter()
  const [isMounted, setIsMounted] = useState(false)
  
  const [activeTab, setActiveTab] = useState("all")
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [campaignStep, setCampaignStep] = useState(1)
  const [connectedChannels, setConnectedChannels] = useState({
    email: false,
    linkedin: false,
    sms: false,
  })

  // CSV Upload state
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [csvData, setCsvData] = useState<string[][]>([])
  const [columnMapping, setColumnMapping] = useState<Record<string, string>>({})
  const [uploadStep, setUploadStep] = useState(1)
  const [isProcessing, setIsProcessing] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadResults, setUploadResults] = useState<{
    total: number
    valid: number
    invalid: number
    issues: string[]
    originalFileUrl?: string
    processedFileUrl?: string
  } | null>(null)

  // Form state
  const [formData, setFormData] = useState<CreateCampaignRequest>({
    name: "",
    description: "",
    channels: [],
    connectedChannels: { email: false, linkedin: false, sms: false },
    dailyLimit: 50,
    timeZone: "est",
    sendingWindow: "business-hours",
    startDate: new Date().toISOString().split('T')[0],
    advancedSettings: {
      autoStopOnReply: true,
      channelSpacing: true,
      personalization: true,
      trackEngagement: true,
    },
  })

  // API hooks
  const { data: campaignsData, isLoading, error } = useCampaigns({
    status: activeTab === "all" ? undefined : activeTab,
  })
  
  const createCampaignMutation = useCreateCampaign()
  const updateStatusMutation = useUpdateCampaignStatus()
  const deleteCampaignMutation = useDeleteCampaign()

  const campaigns = campaignsData || []

  // Handle client-side mounting
  useEffect(() => {
    setIsMounted(true)
  }, [])

  const getChannelIcon = (channel: string) => {
    switch (channel) {
      case "email":
        return <Mail className="h-3 w-3" />
      case "linkedin":
        return <MessageSquare className="h-3 w-3" />
      case "sms":
        return <Smartphone className="h-3 w-3" />
      default:
        return <Mail className="h-3 w-3" />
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

  const handleConnectChannel = (channel: string) => {
    setConnectedChannels((prev) => ({
      ...prev,
      [channel]: true,
    }))
    
    // Update form data
    setFormData(prev => ({
      ...prev,
      connectedChannels: {
        ...prev.connectedChannels,
        [channel]: true,
      },
      channels: prev.connectedChannels[channel as keyof typeof prev.connectedChannels] 
        ? prev.channels 
        : [...prev.channels, channel as CampaignChannel]
    }))
  }

  const handleCreateCampaign = (isDraft?: boolean) => {
    const campaignData: CreateCampaignRequest = {
      ...formData,
      status: (isDraft ?? false) ? 'draft' : 'running',
      connectedChannels,
    }

    createCampaignMutation.mutate(campaignData, {
      onSuccess: () => {
        setIsCreateDialogOpen(false)
        setCampaignStep(1)
        // Reset form
        setFormData({
          name: "",
          description: "",
          channels: [],
          connectedChannels: { email: false, linkedin: false, sms: false },
          dailyLimit: 50,
          timeZone: "est",
          sendingWindow: "business-hours",
          startDate: new Date().toISOString().split('T')[0],
          advancedSettings: {
            autoStopOnReply: true,
            channelSpacing: true,
            personalization: true,
            trackEngagement: true,
          },
        })
        setConnectedChannels({ email: false, linkedin: false, sms: false })
        // Reset upload state
        resetUploadDialog()
      }
    })
  }

  const handleStatusChange = (campaignId: string, newStatus: CampaignStatus) => {
    updateStatusMutation.mutate({ id: campaignId, status: newStatus })
  }

  const handleDeleteCampaign = (campaignId: string) => {
    if (window.confirm('Are you sure you want to delete this campaign?')) {
      deleteCampaignMutation.mutate(campaignId)
    }
  }

  const handleEditCampaign = (campaignId: string) => {
    router.push(`/campaigns/${campaignId}/edit`)
  }

  // CSV Upload functions
  const parseCSV = (text: string): string[][] => {
    const lines = text.split('\n').filter(line => line.trim())
    return lines.map(line => {
      const result: string[] = []
      let current = ''
      let inQuotes = false
      
      for (let i = 0; i < line.length; i++) {
        const char = line[i]
        if (char === '"') {
          inQuotes = !inQuotes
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

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    if (file) {
      setUploadedFile(file)
      const reader = new FileReader()
      reader.onload = (e) => {
        const text = e.target?.result as string
        const parsed = parseCSV(text)
        setCsvData(parsed)
        setUploadStep(2)
      }
      reader.readAsText(file)
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.ms-excel': ['.csv'],
    },
    maxFiles: 1,
    disabled: !isMounted, // Disable until mounted to prevent hydration issues
  })

  const handleColumnMapping = (field: string, value: string) => {
    setColumnMapping(prev => ({ ...prev, [field]: value }))
  }

  const handleProcessLeads = async () => {
    if (!uploadedFile || !csvData.length) return

    // Check if required mappings exist
    const hasNameMapping = Object.values(columnMapping).includes('name')
    const hasEmailMapping = Object.values(columnMapping).includes('email')
    
    if (!hasNameMapping || !hasEmailMapping) {
      alert('Please map both Name and Email fields before processing.')
      return
    }

    setIsProcessing(true)
    setUploadStep(3)
    setUploadProgress(0)

    try {
      // Upload original CSV file
      const formData = new FormData()
      formData.append('file', uploadedFile)
      
      const uploadResponse = await fetch('/api/upload/csv', {
        method: 'POST',
        body: formData,
      })

      if (!uploadResponse.ok) {
        throw new Error('Failed to upload file')
      }

      const uploadData = await uploadResponse.json()
      
      // Process CSV data locally
      const results = {
        total: csvData.length - 1, // Exclude header
        valid: 0,
        invalid: 0,
        issues: [] as string[],
        originalFileUrl: uploadData.fileUrl,
        processedFileUrl: '',
      }

      const processedData: string[][] = [csvData[0]] // Include header

      // Find column indexes for mapped fields
      const nameColumnIndex = csvData[0].findIndex(header => columnMapping[header] === 'name')
      const emailColumnIndex = csvData[0].findIndex(header => columnMapping[header] === 'email')

      for (let i = 1; i < csvData.length; i++) {
        const row = csvData[i]
        setUploadProgress((i / (csvData.length - 1)) * 100)
        
        // Validate required fields
        const name = nameColumnIndex >= 0 ? row[nameColumnIndex]?.trim() : ''
        const email = emailColumnIndex >= 0 ? row[emailColumnIndex]?.trim() : ''
        
        if (!name || !email) {
          results.invalid++
          if (!name) results.issues.push(`Row ${i + 1}: Missing name`)
          if (!email) results.issues.push(`Row ${i + 1}: Missing email`)
        } else {
          results.valid++
          processedData.push(row)
        }
        
        // Simulate processing delay
        await new Promise(resolve => setTimeout(resolve, 50))
      }

      // Upload processed data
      const processedCsv = processedData.map(row => row.join(',')).join('\n')
      const processedBlob = new Blob([processedCsv], { type: 'text/csv' })
      const processedFormData = new FormData()
      processedFormData.append('file', processedBlob, `processed_${uploadedFile.name}`)
      
      const processedUploadResponse = await fetch('/api/upload/csv/processed', {
        method: 'POST',
        body: processedFormData,
      })

      if (processedUploadResponse.ok) {
        const processedUploadData = await processedUploadResponse.json()
        results.processedFileUrl = processedUploadData.fileUrl
      }

      setUploadResults(results)
      setUploadStep(4)
    } catch (error) {
      console.error('Error processing leads:', error)
      setUploadResults({
        total: csvData.length - 1,
        valid: 0,
        invalid: csvData.length - 1,
        issues: ['Failed to process leads. Please try again.'],
      })
      setUploadStep(4)
    } finally {
      setIsProcessing(false)
    }
  }

  const resetUploadDialog = () => {
    setUploadedFile(null)
    setCsvData([])
    setColumnMapping({})
    setUploadStep(1)
    setIsProcessing(false)
    setUploadProgress(0)
    setUploadResults(null)
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Error loading campaigns</h3>
          <p className="text-gray-600">Please try again later</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Campaigns</h2>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              New Campaign
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[700px] max-h-[85vh] overflow-y-auto overflow-x-hidden">
            <DialogHeader>
              <DialogTitle>Create New Campaign</DialogTitle>
              <DialogDescription>Set up your multi-channel outreach campaign.</DialogDescription>
            </DialogHeader>

            {campaignStep === 1 && (
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Campaign Name</Label>
                  <Input 
                    id="name" 
                    placeholder="E.g., Q3 Enterprise Outreach" 
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea 
                    id="description" 
                    placeholder="Brief description of campaign goals and target audience"
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  />
                </div>
              </div>
            )}

            {campaignStep === 2 && (
              <div className="grid gap-6 py-4">
                <div className="space-y-4">
                  <Label className="text-base font-medium">Connect Your Channels</Label>
                  <p className="text-sm text-gray-600">
                    Connect the channels you want to use for this campaign. You can use any combination.
                  </p>

                  {/* Email Connection */}
                  <Card className="border-2">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="p-2 rounded-full bg-blue-100">
                            <Mail className="h-5 w-5 text-blue-600" />
                          </div>
                          <div>
                            <div className="font-medium">Email (Instantly)</div>
                            <div className="text-sm text-gray-500">Connect your email accounts for outreach</div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          {connectedChannels.email ? (
                            <div className="flex items-center space-x-2 text-green-600">
                              <CheckCircle className="h-4 w-4" />
                              <span className="text-sm">Connected</span>
                            </div>
                          ) : (
                            <Button variant="outline" size="sm" onClick={() => handleConnectChannel("email")}>
                              <ExternalLink className="h-4 w-4 mr-1" />
                              Connect
                            </Button>
                          )}
                          <Switch checked={connectedChannels.email} />
                        </div>
                      </div>
                      {connectedChannels.email && (
                        <div className="mt-3 pt-3 border-t">
                          <div className="text-sm text-gray-600">
                            <strong>Connected accounts:</strong> john@wealthtree.com, sales@wealthtree.com
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* LinkedIn Connection */}
                  <Card className="border-2">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="p-2 rounded-full bg-blue-100">
                            <MessageSquare className="h-5 w-5 text-blue-700" />
                          </div>
                          <div>
                            <div className="font-medium">LinkedIn (HeyReach)</div>
                            <div className="text-sm text-gray-500">Automate LinkedIn outreach and connections</div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          {connectedChannels.linkedin ? (
                            <div className="flex items-center space-x-2 text-green-600">
                              <CheckCircle className="h-4 w-4" />
                              <span className="text-sm">Connected</span>
                            </div>
                          ) : (
                            <Button variant="outline" size="sm" onClick={() => handleConnectChannel("linkedin")}>
                              <ExternalLink className="h-4 w-4 mr-1" />
                              Connect
                            </Button>
                          )}
                          <Switch checked={connectedChannels.linkedin} />
                        </div>
                      </div>
                      {connectedChannels.linkedin && (
                        <div className="mt-3 pt-3 border-t">
                          <div className="text-sm text-gray-600">
                            <strong>Connected account:</strong> John Doe (Wealth Tree)
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* SMS Connection */}
                  <Card className="border-2">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="p-2 rounded-full bg-green-100">
                            <Smartphone className="h-5 w-5 text-green-600" />
                          </div>
                          <div>
                            <div className="font-medium">SMS (Twilio)</div>
                            <div className="text-sm text-gray-500">Send text messages for direct outreach</div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          {connectedChannels.sms ? (
                            <div className="flex items-center space-x-2 text-green-600">
                              <CheckCircle className="h-4 w-4" />
                              <span className="text-sm">Connected</span>
                            </div>
                          ) : (
                            <Button variant="outline" size="sm" onClick={() => handleConnectChannel("sms")}>
                              <ExternalLink className="h-4 w-4 mr-1" />
                              Connect
                            </Button>
                          )}
                          <Switch checked={connectedChannels.sms} />
                        </div>
                      </div>
                      {connectedChannels.sms && (
                        <div className="mt-3 pt-3 border-t">
                          <div className="text-sm text-gray-600">
                            <strong>Connected number:</strong> +1 (555) 123-4567
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {Object.values(connectedChannels).some((connected) => !connected) && (
                    <div className="flex items-start space-x-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                      <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5" />
                      <div className="text-sm text-amber-800">
                        <strong>Note:</strong> You can connect additional channels later, but we recommend setting up
                        all desired channels before launching your campaign for the best results.
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {campaignStep === 3 && (
              <div className="grid gap-4 py-4">
                <div className="space-y-4">
                  <Label className="text-base font-medium">Upload Lead List</Label>
                  <p className="text-sm text-gray-600">
                    Upload a CSV file with your leads. Make sure it includes Name and Email columns.
                  </p>
                  
                  <div className="space-y-4 max-w-full overflow-hidden">
                    {uploadStep === 1 && (
                      <div className="space-y-4">
                        {isMounted ? (
                          <div
                            {...getRootProps()}
                            className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors max-w-full ${
                              isDragActive
                                ? "border-blue-400 bg-blue-50"
                                : "border-gray-300 hover:border-gray-400"
                            }`}
                          >
                            <input {...getInputProps()} />
                            <div className="space-y-2">
                              <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                              <div className="text-gray-500">
                                {isDragActive ? (
                                  "Drop the CSV file here..."
                                ) : (
                                  "Drag & drop a CSV file here, or click to browse"
                                )}
                              </div>
                              {uploadedFile && (
                                <div className="text-sm text-green-600 font-medium">
                                  Selected: {uploadedFile.name}
                                </div>
                              )}
                            </div>
                          </div>
                        ) : (
                          <div className="border-2 border-dashed rounded-lg p-8 text-center">
                            <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                            <div className="text-gray-500">Loading upload area...</div>
                          </div>
                        )}
                      </div>
                    )}

                    {uploadStep === 2 && csvData.length > 0 && (
                      <div className="space-y-6 max-w-full">
                        <Card>
                          <CardHeader>
                            <CardTitle className="text-lg">Field Mapping</CardTitle>
                            <CardDescription>
                              Map your required fields to the corresponding columns in your CSV file.
                            </CardDescription>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <div className="grid gap-4 sm:grid-cols-2">
                              {/* Required Fields */}
                              <div className="space-y-3">
                                <h4 className="font-medium text-sm text-red-600">Required Fields</h4>
                                <div className="space-y-3">
                                  <div className="space-y-2">
                                    <Label className="text-sm font-medium">Name *</Label>
                                    <Select 
                                      value={Object.entries(columnMapping).find(([_, value]) => value === 'name')?.[0] || "skip"}
                                      onValueChange={(csvColumn) => {
                                        // Clear previous mapping for this field
                                        const newMapping = { ...columnMapping }
                                        Object.keys(newMapping).forEach(key => {
                                          if (newMapping[key] === 'name') delete newMapping[key]
                                        })
                                        if (csvColumn && csvColumn !== 'skip') newMapping[csvColumn] = 'name'
                                        setColumnMapping(newMapping)
                                      }}
                                    >
                                      <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Select CSV column" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="skip">-- Skip --</SelectItem>
                                        {csvData[0]?.map((header, index) => {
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
                                  
                                  <div className="space-y-2">
                                    <Label className="text-sm font-medium">Email *</Label>
                                    <Select 
                                      value={Object.entries(columnMapping).find(([_, value]) => value === 'email')?.[0] || "skip"}
                                      onValueChange={(csvColumn) => {
                                        const newMapping = { ...columnMapping }
                                        Object.keys(newMapping).forEach(key => {
                                          if (newMapping[key] === 'email') delete newMapping[key]
                                        })
                                        if (csvColumn && csvColumn !== 'skip') newMapping[csvColumn] = 'email'
                                        setColumnMapping(newMapping)
                                      }}
                                    >
                                      <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Select CSV column" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="skip">-- Skip --</SelectItem>
                                        {csvData[0]?.map((header, index) => {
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
                                </div>
                              </div>

                              {/* Optional Fields */}
                              <div className="space-y-3">
                                <h4 className="font-medium text-sm text-gray-600">Optional Fields</h4>
                                <div className="space-y-3">
                                  {['phone', 'company', 'title', 'location', 'linkedin', 'notes'].map((field) => (
                                    <div key={field} className="space-y-2">
                                      <Label className="text-sm font-medium capitalize">{field}</Label>
                                      <Select 
                                        value={Object.entries(columnMapping).find(([_, value]) => value === field)?.[0] || "skip"}
                                        onValueChange={(csvColumn) => {
                                          const newMapping = { ...columnMapping }
                                          Object.keys(newMapping).forEach(key => {
                                            if (newMapping[key] === field) delete newMapping[key]
                                          })
                                          if (csvColumn && csvColumn !== 'skip') newMapping[csvColumn] = field
                                          setColumnMapping(newMapping)
                                        }}
                                      >
                                        <SelectTrigger className="w-full">
                                          <SelectValue placeholder="Select CSV column" />
                                        </SelectTrigger>
                                        <SelectContent>
                                          <SelectItem value="skip">-- Skip --</SelectItem>
                                          {csvData[0]?.map((header, index) => {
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
                            </div>
                          </CardContent>
                        </Card>

                        <Card>
                          <CardHeader>
                            <CardTitle className="text-lg">CSV Preview</CardTitle>
                            <CardDescription>
                              Preview of your CSV data (showing first 5 rows)
                            </CardDescription>
                          </CardHeader>
                          <CardContent>
                            <div className="w-full overflow-x-auto border rounded-md">
                              <Table className="table-fixed w-full min-w-[500px]">
                                <TableHeader>
                                  <TableRow>
                                    {csvData[0]?.slice(0, 4).map((header, index) => (
                                      <TableHead key={index} className="w-28 min-w-20 max-w-32 truncate px-2 text-xs" title={header}>
                                        {header.length > 12 ? header.substring(0, 12) + '...' : header}
                                      </TableHead>
                                    ))}
                                    {csvData[0]?.length > 4 && (
                                      <TableHead className="w-16 text-xs text-gray-400">+{csvData[0].length - 4} more</TableHead>
                                    )}
                                  </TableRow>
                                </TableHeader>
                                <TableBody>
                                  {csvData.slice(1, 6).map((row, rowIndex) => (
                                    <TableRow key={rowIndex}>
                                      {row.slice(0, 4).map((cell, cellIndex) => (
                                        <TableCell key={cellIndex} className="w-28 min-w-20 max-w-32 truncate px-2 text-xs" title={cell}>
                                          {cell.length > 15 ? cell.substring(0, 15) + '...' : cell}
                                        </TableCell>
                                      ))}
                                      {row.length > 4 && (
                                        <TableCell className="w-16 text-xs text-gray-400">...</TableCell>
                                      )}
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                            </div>
                            {csvData[0]?.length > 4 && (
                              <div className="text-xs text-gray-500 mt-2">
                                Showing first 4 columns. All {csvData[0].length} columns will be processed.
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      </div>
                    )}

                    {uploadStep === 3 && (
                      <div className="space-y-4 text-center">
                        <Loader2 className="h-12 w-12 animate-spin mx-auto text-blue-600" />
                        <div className="space-y-2">
                          <h3 className="text-lg font-medium">Processing Leads...</h3>
                          <p className="text-gray-600">Validating and uploading your lead data</p>
                          <div className="w-full bg-gray-200 rounded-full h-2 max-w-xs mx-auto">
                            <div 
                              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${uploadProgress}%` }}
                            ></div>
                          </div>
                          <p className="text-sm text-gray-500">{Math.round(uploadProgress)}% complete</p>
                        </div>
                      </div>
                    )}

                    {uploadStep === 4 && uploadResults && (
                      <div className="space-y-4">
                        <div className="text-center">
                          <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-4" />
                          <h3 className="text-lg font-medium text-green-900">Upload Complete!</h3>
                        </div>

                        <div className="grid gap-4 md:grid-cols-3">
                          <div className="text-center p-4 bg-blue-50 rounded-lg">
                            <div className="text-2xl font-bold text-blue-600">{uploadResults.total}</div>
                            <div className="text-sm text-gray-600">Total Rows</div>
                          </div>
                          <div className="text-center p-4 bg-green-50 rounded-lg">
                            <div className="text-2xl font-bold text-green-600">{uploadResults.valid}</div>
                            <div className="text-sm text-gray-600">Valid Leads</div>
                          </div>
                          <div className="text-center p-4 bg-red-50 rounded-lg">
                            <div className="text-2xl font-bold text-red-600">{uploadResults.invalid}</div>
                            <div className="text-sm text-gray-600">Invalid Rows</div>
                          </div>
                        </div>

                        {uploadResults.issues.length > 0 && (
                          <div className="space-y-2">
                            <Label className="flex items-center space-x-2">
                              <AlertTriangle className="h-4 w-4 text-yellow-600" />
                              <span>Issues Found</span>
                            </Label>
                            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 max-h-32 overflow-y-auto">
                              <ul className="text-sm text-yellow-800 space-y-1">
                                {uploadResults.issues.slice(0, 5).map((issue, index) => (
                                  <li key={index}>• {issue}</li>
                                ))}
                                {uploadResults.issues.length > 5 && (
                                  <li className="text-yellow-600">... and {uploadResults.issues.length - 5} more issues</li>
                                )}
                              </ul>
                            </div>
                          </div>
                        )}

                        <div className="space-y-2">
                          <Label>Download Files</Label>
                          <div className="flex space-x-2">
                            {uploadResults.originalFileUrl && (
                              <Button variant="outline" size="sm" asChild>
                                <a href={uploadResults.originalFileUrl} download>
                                  <Download className="h-4 w-4 mr-1" />
                                  Original CSV
                                </a>
                              </Button>
                            )}
                            {uploadResults.processedFileUrl && (
                              <Button variant="outline" size="sm" asChild>
                                <a href={uploadResults.processedFileUrl} download>
                                  <Download className="h-4 w-4 mr-1" />
                                  Processed Leads
                                </a>
                              </Button>
                            )}
                          </div>
                        </div>

                        <div className="flex justify-center">
                          <Button onClick={resetUploadDialog} variant="outline">
                            Upload Another File
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <Label>Select Sequencer</Label>
                  <div className="space-y-3">
                    {sequencerOptions.map((sequencer) => (
                      <Card 
                        key={sequencer.id} 
                        className={`cursor-pointer hover:bg-gray-50 transition-colors ${
                          formData.sequencerId === sequencer.id ? 'ring-2 ring-emerald-500' : ''
                        }`}
                        onClick={() => setFormData(prev => ({ ...prev, sequencerId: sequencer.id }))}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <Workflow className="h-5 w-5 text-emerald-600" />
                              <div>
                                <div className="font-medium">{sequencer.name}</div>
                                <div className="text-sm text-gray-500">{sequencer.description}</div>
                              </div>
                            </div>
                            <input 
                              type="radio" 
                              name="sequencer" 
                              value={sequencer.id}
                              checked={formData.sequencerId === sequencer.id}
                              onChange={() => {}}
                            />
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                    <Card className="cursor-pointer hover:bg-gray-50 transition-colors border-dashed">
                      <CardContent className="p-4">
                        <div className="flex items-center space-x-3">
                          <Plus className="h-5 w-5 text-gray-400" />
                          <div>
                            <div className="font-medium">Create Custom Sequencer</div>
                            <div className="text-sm text-gray-500">Build a new sequence from scratch</div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </div>
            )}

            {campaignStep === 4 && (
              <div className="grid gap-4 py-4">
                <div className="space-y-4">
                  <h3 className="font-medium">Campaign Settings</h3>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="daily-limit">Daily Contact Limit</Label>
                      <Input 
                        id="daily-limit" 
                        type="number" 
                        placeholder="50"
                        value={formData.dailyLimit}
                        onChange={(e) => setFormData(prev => ({ ...prev, dailyLimit: parseInt(e.target.value) || 50 }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="start-date">Start Date</Label>
                      <Input 
                        id="start-date" 
                        type="date"
                        value={formData.startDate}
                        onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="time-zone">Time Zone</Label>
                    <Select value={formData.timeZone} onValueChange={(value) => setFormData(prev => ({ ...prev, timeZone: value }))}>
                      <SelectTrigger id="time-zone">
                        <SelectValue placeholder="Select time zone" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="est">Eastern Time (EST)</SelectItem>
                        <SelectItem value="cst">Central Time (CST)</SelectItem>
                        <SelectItem value="mst">Mountain Time (MST)</SelectItem>
                        <SelectItem value="pst">Pacific Time (PST)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="sending-window">Sending Window</Label>
                    <Select value={formData.sendingWindow} onValueChange={(value) => setFormData(prev => ({ ...prev, sendingWindow: value }))}>
                      <SelectTrigger id="sending-window">
                        <SelectValue placeholder="Select time window" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="business-hours">Business Hours (9 AM - 5 PM)</SelectItem>
                        <SelectItem value="extended">Extended Hours (8 AM - 8 PM)</SelectItem>
                        <SelectItem value="custom">Custom Hours</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Separator />

                  <div className="space-y-3">
                    <Label>Advanced Settings</Label>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="auto-stop">Auto-stop on reply</Label>
                        <Switch 
                          id="auto-stop" 
                          checked={formData.advancedSettings.autoStopOnReply}
                          onCheckedChange={(checked) => setFormData(prev => ({
                            ...prev,
                            advancedSettings: { ...prev.advancedSettings, autoStopOnReply: checked }
                          }))}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <Label htmlFor="channel-spacing">Space out channels (recommended)</Label>
                        <Switch 
                          id="channel-spacing" 
                          checked={formData.advancedSettings.channelSpacing}
                          onCheckedChange={(checked) => setFormData(prev => ({
                            ...prev,
                            advancedSettings: { ...prev.advancedSettings, channelSpacing: checked }
                          }))}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <Label htmlFor="personalization">Enable AI personalization</Label>
                        <Switch 
                          id="personalization" 
                          checked={formData.advancedSettings.personalization}
                          onCheckedChange={(checked) => setFormData(prev => ({
                            ...prev,
                            advancedSettings: { ...prev.advancedSettings, personalization: checked }
                          }))}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <Label htmlFor="track-engagement">Track engagement</Label>
                        <Switch 
                          id="track-engagement" 
                          checked={formData.advancedSettings.trackEngagement}
                          onCheckedChange={(checked) => setFormData(prev => ({
                            ...prev,
                            advancedSettings: { ...prev.advancedSettings, trackEngagement: checked }
                          }))}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <DialogFooter>
              <div className="flex justify-between w-full">
                <div className="flex space-x-1">
                  {[1, 2, 3, 4].map((step) => (
                    <div
                      key={step}
                      className={`w-2 h-2 rounded-full ${step <= campaignStep ? "bg-emerald-600" : "bg-gray-200"}`}
                    />
                  ))}
                </div>
                <div className="flex space-x-2">
                  {campaignStep > 1 && (
                    <Button variant="outline" onClick={() => setCampaignStep(campaignStep - 1)}>
                      Back
                    </Button>
                  )}
                  {campaignStep < 4 ? (
                    <Button onClick={() => setCampaignStep(campaignStep + 1)}>Next</Button>
                  ) : (
                    <div className="flex space-x-2">
                      <Button 
                        variant="outline" 
                        onClick={() => handleCreateCampaign(true)}
                        disabled={createCampaignMutation.isPending}
                      >
                        {createCampaignMutation.isPending ? (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : null}
                        Save as Draft
                      </Button>
                      <Button 
                        onClick={() => handleCreateCampaign(false)}
                        disabled={createCampaignMutation.isPending}
                      >
                        {createCampaignMutation.isPending ? (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : null}
                        Create & Launch
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">All Campaigns</TabsTrigger>
          <TabsTrigger value="running">Running</TabsTrigger>
          <TabsTrigger value="paused">Paused</TabsTrigger>
          <TabsTrigger value="draft">Drafts</TabsTrigger>
        </TabsList>
      </Tabs>

      {isLoading || !isMounted ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {campaigns.map((campaign: Campaign) => (
            <Card key={campaign.id} className="overflow-hidden">
              <CardHeader className="pb-4">
                <div className="flex justify-between items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <CardTitle className="truncate">{campaign.name}</CardTitle>
                    <CardDescription className="mt-2 line-clamp-2">{campaign.description}</CardDescription>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="shrink-0">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleEditCampaign(campaign.id)}>Edit</DropdownMenuItem>
                      <DropdownMenuItem>Duplicate</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleDeleteCampaign(campaign.id)}>
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardHeader>
              <CardContent className="pb-4">
                <div className="flex flex-wrap gap-2 mb-4">
                  <Badge
                    variant={
                      campaign.status === "running" ? "default" : campaign.status === "paused" ? "secondary" : "outline"
                    }
                  >
                    {campaign.status === "running" ? "Running" : campaign.status === "paused" ? "Paused" : "Draft"}
                  </Badge>
                  {campaign.channels.map((channel: string) => (
                    <Badge
                      key={channel}
                      variant="outline"
                      className={`flex items-center gap-1.5 ${getChannelColor(channel)}`}
                    >
                      {getChannelIcon(channel)}
                      <span>{channel.toUpperCase()}</span>
                    </Badge>
                  ))}
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-gray-500" />
                      <span>{campaign.leadsCount} leads</span>
                    </div>
                    {campaign.startDate && (
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-gray-500" />
                        <span>{new Date(campaign.startDate).toLocaleDateString()}</span>
                      </div>
                    )}
                  </div>

                  {campaign.sequencerId && (
                    <div className="flex items-center gap-2 text-sm">
                      <Workflow className="h-4 w-4 text-emerald-500" />
                      <span className="text-emerald-600">
                        {sequencerOptions.find(s => s.id === campaign.sequencerId)?.name || 'Custom Sequencer'}
                      </span>
                    </div>
                  )}

                  {campaign.status !== "draft" && (
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Progress</span>
                        <span>{campaign.progress}%</span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-600 rounded-full transition-all duration-300"
                          style={{ width: `${campaign.progress}%` }}
                        ></div>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
              <CardFooter className="pt-4 pb-6">
                <div className="flex flex-col gap-3 w-full">
                  <Button variant="outline" className="w-full" asChild>
                    <Link href={`/campaigns/${campaign.id}/dashboard`}>View Campaign Dashboard</Link>
                  </Button>
                  {campaign.status === "running" ? (
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => handleStatusChange(campaign.id, CampaignStatus.PAUSED)}
                      disabled={updateStatusMutation.isPending}
                    >
                      <Pause className="mr-2 h-4 w-4" />
                      Pause Campaign
                    </Button>
                  ) : campaign.status === "paused" ? (
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => handleStatusChange(campaign.id, CampaignStatus.RUNNING)}
                      disabled={updateStatusMutation.isPending}
                    >
                      <Play className="mr-2 h-4 w-4" />
                      Resume Campaign
                    </Button>
                  ) : (
                    <Button 
                      className="w-full"
                      onClick={() => handleStatusChange(campaign.id, CampaignStatus.RUNNING)}
                      disabled={updateStatusMutation.isPending}
                    >
                      <Play className="mr-2 h-4 w-4" />
                      Launch Campaign
                    </Button>
                  )}
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
