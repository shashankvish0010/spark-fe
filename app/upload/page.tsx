"use client"

import { useState, useCallback } from "react"
import { useDropzone } from "react-dropzone"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ModernProgressBar } from "@/components/ui/ModernProgressBar"
import { Badge } from "@/components/ui/badge"
import { Upload, AlertCircle, CheckCircle, ArrowRight } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import Link from "next/link"
import { useUploadCSV, useUploadProcessedCSV, parseCSV, processCSVData } from "@/src/features/uploads"

export default function UploadLeadsPage() {
  const [file, setFile] = useState<File | null>(null)
  const [isFileSelected, setIsFileSelected] = useState(false)
  const [isMapping, setIsMapping] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [isComplete, setIsComplete] = useState(false)
  const [progress, setProgress] = useState(0)
  const [validLeads, setValidLeads] = useState(0)
  const [flaggedLeads, setFlaggedLeads] = useState(0)
  const [issues, setIssues] = useState<string[]>([])
  const [uploadedFileData, setUploadedFileData] = useState<any>(null)
  const [processedFileData, setProcessedFileData] = useState<any>(null)

  // CSV data and mapping
  const [csvData, setCsvData] = useState<string[][]>([])
  const [processedData, setProcessedData] = useState<string[][]>([])
  const [columnMapping, setColumnMapping] = useState<Record<string, string>>({
    name: "",
    company: "",
    title: "",
    email: "",
    phone: "",
    linkedin: "",
  })

  // API hooks
  const uploadCSV = useUploadCSV()
  const uploadProcessedCSV = useUploadProcessedCSV()

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const selectedFile = acceptedFiles[0]
    if (selectedFile) {
      setFile(selectedFile)
      setIsFileSelected(true)
      
      // Parse CSV file locally without uploading
      const reader = new FileReader()
      reader.onload = (e) => {
        const text = e.target?.result as string
        const parsedData = parseCSV(text)
        setCsvData(parsedData)
        setIsMapping(true)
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

  const handleColumnMapping = (field: string, value: string) => {
    setColumnMapping((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleProcessLeads = () => {
    setIsProcessing(true)
    setProgress(0)

    // Process CSV data
    const result = processCSVData(csvData, columnMapping)
    setProcessedData(result.processedData)
    setValidLeads(result.validLeads)
    setFlaggedLeads(result.flaggedLeads)
    setIssues(result.issues)

    // Simulate processing progress
    let currentProgress = 0
    const interval = setInterval(() => {
      currentProgress += 15
      setProgress(currentProgress)

      if (currentProgress >= 75) {
        clearInterval(interval)
        
        // Now upload both original and processed files after processing is complete
        if (file) {
          // Upload original file first
          uploadCSV.mutate(file, {
            onSuccess: (originalData: any) => {
              setUploadedFileData(originalData.data)
              setProgress(85)
              
              // Then upload processed file
              if (result.processedData.length > 1) { // Has data beyond headers
                uploadProcessedCSV.mutate({
                  csvData: result.processedData,
                  originalFileName: file.name
                }, {
                  onSuccess: (processedData: any) => {
                    setProcessedFileData(processedData.data)
                    setProgress(100)
                    setIsComplete(true)
                  },
                  onError: (error: any) => {
                    console.error('Failed to upload processed file:', error)
                    setProgress(100)
                    setIsComplete(true) // Still show completion even if processed upload fails
                  }
                })
              } else {
                setProgress(100)
                setIsComplete(true)
              }
            },
            onError: (error: any) => {
              console.error('Failed to upload original file:', error)
              setProgress(100)
              setIsComplete(true) // Still show completion even if upload fails
            }
          })
        }
      }
    }, 300)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Upload Leads</h2>
        {isComplete && (
          <Link href="/campaigns">
            <Button>
              Go to Campaign Setup
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        )}
      </div>

      {!isFileSelected && (
        <Card>
          <CardContent className="pt-6">
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors ${
                isDragActive
                  ? "border-indigo-500 bg-indigo-50"
                  : "border-gray-300 hover:border-indigo-400 hover:bg-gray-50"
              }`}
            >
              <input {...getInputProps()} />
              <Upload className="h-12 w-12 mx-auto text-gray-400" />
              <p className="mt-4 text-lg font-medium">
                Drag and drop your CSV file here, or click to browse
              </p>
              <p className="mt-2 text-sm text-gray-500">Supported format: CSV</p>
            </div>
          </CardContent>
        </Card>
      )}

      {isFileSelected && file && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-3 p-4 bg-green-50 border border-green-200 rounded-lg">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <div>
                <p className="font-medium text-green-800">File Selected</p>
                <p className="text-sm text-green-600">{file.name}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {isFileSelected && isMapping && !isProcessing && csvData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Map CSV Columns</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="grid gap-4 md:grid-cols-3">
                {Object.keys(columnMapping).map((field) => (
                  <div key={field} className="space-y-2">
                    <label className="text-sm font-medium">{field.charAt(0).toUpperCase() + field.slice(1)}</label>
                    <Select value={columnMapping[field]} onValueChange={(value) => handleColumnMapping(field, value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select column" />
                      </SelectTrigger>
                      <SelectContent>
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

              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      {csvData[0]?.map((header, index) => (
                        <TableHead key={index}>{header}</TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {csvData.slice(1, 6).map((row, rowIndex) => (
                      <TableRow key={rowIndex}>
                        {row.map((cell, cellIndex) => (
                          <TableCell key={cellIndex}>
                            {cell || <span className="text-red-500 text-xs">Empty</span>}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <Alert variant="default">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Preview</AlertTitle>
                <AlertDescription>
                  Showing first 5 rows. Total rows: {csvData.length - 1}
                </AlertDescription>
              </Alert>

              <div className="flex justify-end">
                <Button onClick={handleProcessLeads} disabled={!Object.values(columnMapping).some(v => v)}>
                  Process Leads
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {isProcessing && (
        <Card>
          <CardHeader>
            <CardTitle>Processing Leads</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <ModernProgressBar
              value={progress}
              max={100}
              variant={progress >= 100 ? "success" : "primary"}
              size="md"
              showAnimation={progress < 100}
              showLabel={true}
              label={
                progress < 75 ? 'Processing and validating data...' : 
                progress < 85 ? 'Uploading original file...' :
                progress < 100 ? 'Uploading processed file...' : 'Complete!'
              }
              showPercentage={true}
              showIcon={true}
              status={progress >= 100 ? "success" : "loading"}
              animated={progress < 100}
              striped={progress < 100}
            />

            {isComplete && (
              <div className="space-y-4">
                <Alert>
                  <CheckCircle className="h-4 w-4" />
                  <AlertTitle>Processing Complete</AlertTitle>
                  <AlertDescription className="flex items-center space-x-2">
                    <span>{validLeads + flaggedLeads} leads processed.</span>
                    <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                      {validLeads} valid
                    </Badge>
                    <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
                      {flaggedLeads} flagged
                    </Badge>
                  </AlertDescription>
                </Alert>

                {uploadedFileData && (
                  <Alert>
                    <CheckCircle className="h-4 w-4" />
                    <AlertTitle>Original File Uploaded</AlertTitle>
                    <AlertDescription>
                      Original file saved: {uploadedFileData.fileName}
                    </AlertDescription>
                  </Alert>
                )}

                {processedFileData && (
                  <Alert>
                    <CheckCircle className="h-4 w-4" />
                    <AlertTitle>Processed File Uploaded</AlertTitle>
                    <AlertDescription>
                      Processed file saved: {processedFileData.fileName}
                    </AlertDescription>
                  </Alert>
                )}

                {issues.length > 0 && (
                  <div className="border rounded-lg p-4 space-y-2">
                    <h3 className="font-medium">Issues Found:</h3>
                    <ul className="text-sm space-y-1 text-gray-600 max-h-32 overflow-y-auto">
                      {issues.slice(0, 10).map((issue, index) => (
                        <li key={index}>• {issue}</li>
                      ))}
                      {issues.length > 10 && (
                        <li className="text-gray-500">... and {issues.length - 10} more issues</li>
                      )}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
