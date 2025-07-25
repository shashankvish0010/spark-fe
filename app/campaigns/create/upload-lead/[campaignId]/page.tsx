"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter, useParams, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, ArrowRight, Loader2, Upload, CheckCircle, AlertTriangle, Workflow, Plus } from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"
import { useDropzone } from "react-dropzone"
import { useUpdateCampaignLeadList } from "@/features/campaigns"
import { useCSVProcessor } from "@/features/uploads"

// Mock sequencer options - replace with actual API call
const sequencerOptions = [
  { id: "1", name: "Enterprise Outreach", description: "Multi-touch sequence for enterprise prospects" },
  { id: "2", name: "SMB Follow-up", description: "Quick follow-up sequence for small businesses" },
  { id: "3", name: "Cold Outreach", description: "Initial contact sequence for cold prospects" },
]

export default function UploadLeadPage() {
  const router = useRouter()
  const params = useParams()
  const searchParams = useSearchParams()
  const [isMounted, setIsMounted] = useState(false)
  
  const campaignId = params.campaignId as string
  
  // Upload state
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [csvData, setCsvData] = useState<string[][]>([])
  const [columnMapping, setColumnMapping] = useState<Record<string, string>>({})
  const [uploadStep, setUploadStep] = useState(1)
  const [isProcessing, setIsProcessing] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadResults, setUploadResults] = useState<any>(null)
  const [csvDataSaved, setCsvDataSaved] = useState(false)
  
  // Sequencer state
  const [selectedSequencer, setSelectedSequencer] = useState<any>(null)
  const [isSavingData, setIsSavingData] = useState(false)
  
  // Hooks
  const updateLeadListMutation = useUpdateCampaignLeadList()
  const { processCSVFile, isProcessing: isCSVProcessing } = useCSVProcessor()
  
  useEffect(() => {
    setIsMounted(true)
  }, [])

  if (!campaignId) {
      return (
    <div className="w-full max-w-7xl mx-auto p-6">
        <div className="text-center">
          <h1 className="text-xl font-semibold text-red-600">Invalid Campaign</h1>
          <p className="text-gray-600 mt-2">No campaign ID found. Please start from the beginning.</p>
          <Link href="/campaigns/create" className="mt-4 inline-block">
            <Button>Start Over</Button>
          </Link>
        </div>
      </div>
    )
  }

  const parseCSV = (text: string): string[][] => {
    const lines = text.split('\n')
    return lines.map(line => line.split(',').map(cell => cell.trim()))
  }

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    if (file) {
      console.log('📁 File selected:', file.name)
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
    disabled: !isMounted,
  })

  const handleColumnMapping = (field: string, value: string) => {
    setColumnMapping(prev => {
      const newMapping = { ...prev, [field]: value }
      return newMapping
    })
  }

  const handleProcessLeads = async () => {
    if (!uploadedFile || !csvData.length) return

    setIsProcessing(true)
    setUploadProgress(0)

    try {
      // Validate required field mappings
      const hasNameMapping = Object.values(columnMapping).includes('name')
      const hasEmailMapping = Object.values(columnMapping).includes('email')
      
      if (!hasNameMapping || !hasEmailMapping) {
        throw new Error('Please map both Name and Email fields before processing.')
      }

      // Use the CSV processor hook for proper backend integration
      const result = await processCSVFile(
        uploadedFile,
        columnMapping,
        (progress) => setUploadProgress(progress),
        true, // enableEmailValidation
        false, // enablePhoneValidation
        undefined, // defaultCountry
        campaignId // campaignId for backend integration
      )

      const mockResults = {
        total: result.summary.totalRows,
        valid: result.summary.validLeads,
        invalid: result.summary.invalidLeads,
        issues: result.summary.issues,
      }

      setUploadResults(mockResults)
      setUploadStep(4)
      
      // Save the processed data to the campaign
      if (result.summary.validLeads > 0) {
        try {
          await updateLeadListMutation.mutateAsync({
            id: campaignId,
            data: {
              processedFileUrl: result.processed?.data?.fileUrl,
              originalFileUrl: result.original?.data?.fileUrl,
              totalLeads: result.summary.totalRows,
              validLeads: result.summary.validLeads,
              invalidLeads: result.summary.invalidLeads,
            }
          })
          setCsvDataSaved(true)
          toast.success('Lead data saved to campaign successfully!')
        } catch (error) {
          console.error('Failed to save lead data to campaign:', error)
          toast.error('Failed to save lead data to campaign')
        }
      }
      
      toast.success('Leads processed successfully!')
    } catch (error) {
      console.error('❌ Error processing leads:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to process leads')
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
    setCsvDataSaved(false)
  }

  const handleNextStep = async () => {
    // Check if user has either uploaded CSV or selected a sequencer
    const hasUploadResults = uploadResults && uploadResults.total > 0
    const hasSequencer = selectedSequencer !== null
    const hasSequenceId = searchParams.get('sequenceId')

    if (!hasUploadResults && !hasSequencer && !hasSequenceId) {
      toast.error('Please upload a CSV file or select a sequencer before proceeding')
      return
    }

    // If we have processed CSV data but haven't saved it yet, save it now
    if (hasUploadResults && !csvDataSaved && uploadResults.valid > 0) {
      setIsSavingData(true)
      try {
        await updateLeadListMutation.mutateAsync({
          id: campaignId,
          data: {
            totalLeads: uploadResults.total,
            validLeads: uploadResults.valid,
            invalidLeads: uploadResults.invalid,
          }
        })
        setCsvDataSaved(true)
        toast.success('Lead data saved to campaign!')
      } catch (error) {
        console.error('Failed to save lead data:', error)
        toast.error('Failed to save lead data to campaign')
        return
      } finally {
        setIsSavingData(false)
      }
    }

    router.push(`/campaigns/create/configuration/${campaignId}`)
  }

  if (!isMounted) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="w-full mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <Link href="/campaigns" className="flex items-center text-sm text-gray-600 hover:text-gray-900 mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Campaigns
        </Link>
        <h1 className="text-2xl font-bold">Upload Lead List & Select Sequencer</h1>
        <p className="text-gray-600 mt-2">Step 3 of 4: Upload your leads and choose your outreach sequence</p>
      </div>

      {/* Progress */}
      <div className="mb-8">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>Step 3 of 4</span>
          <span>75%</span>
        </div>
        <Progress value={75} className="h-2" />
        <div className="flex justify-between mt-2 text-xs text-gray-500">
          <span>Create</span>
          <span>Channels</span>
          <span>ICP</span>
          <span>Upload</span>
          <span>Config</span>
        </div>
      </div>

      {/* Content */}
      <div className="space-y-6">
        {/* CSV Upload Section */}
        <Card>
          <CardHeader>
            <CardTitle>Upload Lead List (Optional)</CardTitle>
            <CardDescription>
              {searchParams.get('sequenceId')
                ? "Upload a CSV file with your leads, or proceed with the sequence already associated with this campaign."
                : "Upload a CSV file with your leads, or select a sequencer below. You can do either or both."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 max-w-full overflow-hidden p-4 rounded-lg border-2 border-gray-200">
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
                                      return null
                                    }
                                    return (
                                      <SelectItem key={index} value={header}>
                                        {header}
                                      </SelectItem>
                                    )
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
                                      return null
                                    }
                                    return (
                                      <SelectItem key={index} value={header}>
                                        {header}
                                      </SelectItem>
                                    )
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
                            {['phone', 'linkedin', 'country'].map((field) => (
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
                                        return null
                                      }
                                      return (
                                        <SelectItem key={index} value={header}>
                                          {header}
                                        </SelectItem>
                                      )
                                    }).filter(Boolean)}
                                  </SelectContent>
                                </Select>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Process Button */}
                      <div className="pt-4 border-t">
                        <Button
                          onClick={handleProcessLeads}
                          className="w-full"
                          disabled={
                            !Object.values(columnMapping).includes('name') || 
                            !Object.values(columnMapping).includes('email') ||
                            isProcessing || isCSVProcessing
                          }
                        >
                          {isProcessing || isCSVProcessing ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Processing...
                            </>
                          ) : (
                            'Process Leads'
                          )}
                        </Button>
                        {(!Object.values(columnMapping).includes('name') || !Object.values(columnMapping).includes('email')) && (
                          <p className="text-sm text-red-600 mt-2 text-center">
                            Please map both Name and Email fields to continue
                          </p>
                        )}
                      </div>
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
                    {csvDataSaved && (
                      <div className="flex items-center justify-center gap-2 mt-2 text-sm text-green-600">
                        <CheckCircle className="h-4 w-4" />
                        <span>Data saved to campaign</span>
                      </div>
                    )}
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

                  <div className="flex justify-center">
                    <Button onClick={resetUploadDialog} variant="outline">
                      Upload Another File
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Sequencer Selection */}
        <Card>
          <CardHeader>
            <CardTitle>Select Sequencer (Optional)</CardTitle>
            <CardDescription>
              Choose a pre-built sequencer or create a custom one. This is independent of the CSV upload above.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Show when sequence is already associated via sequenceId */}
            {searchParams.get('sequenceId') && (
              <div className="flex items-center gap-2 text-sm text-blue-600 bg-blue-50 p-2 rounded mb-4">
                <CheckCircle className="h-4 w-4" />
                <span>Sequence already associated with this campaign</span>
              </div>
            )}

            {selectedSequencer && (
              <div className="flex items-center gap-2 text-sm text-green-600 bg-green-50 p-2 rounded mb-4">
                <CheckCircle className="h-4 w-4" />
                <span>Sequencer selected: {selectedSequencer.name}</span>
              </div>
            )}

            {/* Only show sequencer options if no sequenceId is provided */}
            {!searchParams.get('sequenceId') && (
              <div className="space-y-3">
                {sequencerOptions.map((sequencer) => (
                  <Card
                    key={sequencer.id}
                    className={`cursor-pointer hover:bg-gray-50 transition-colors ${
                      selectedSequencer?.id === sequencer.id ? 'ring-2 ring-emerald-500' : ''
                    }`}
                    onClick={() => setSelectedSequencer(sequencer)}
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
                          checked={selectedSequencer?.id === sequencer.id}
                          onChange={() => {}}
                        />
                      </div>
                    </CardContent>
                  </Card>
                ))}
                <Card
                  className="cursor-pointer hover:bg-gray-50 transition-colors border-dashed"
                  onClick={() => {
                    router.push(`/sequencer?campaignId=${campaignId}`)
                  }}
                >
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
            )}
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between pt-6">
          <Link href={`/campaigns/create/icp/${campaignId}`}>
            <Button variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Previous
            </Button>
          </Link>
          
          <Button 
            onClick={handleNextStep}
            disabled={isSavingData}
            className="min-w-[120px]"
          >
            {isSavingData ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                Next Step
                <ArrowRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  )
} 