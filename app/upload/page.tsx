"use client"

import { useState, useCallback } from "react"
import { useDropzone } from "react-dropzone"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Upload, AlertCircle, CheckCircle, ArrowRight } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import Link from "next/link"

export default function UploadLeadsPage() {
  const [file, setFile] = useState<File | null>(null)
  const [isUploaded, setIsUploaded] = useState(false)
  const [isMapping, setIsMapping] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [isComplete, setIsComplete] = useState(false)
  const [progress, setProgress] = useState(0)
  const [validLeads, setValidLeads] = useState(0)
  const [flaggedLeads, setFlaggedLeads] = useState(0)

  // Mock CSV data
  const [csvData, setCsvData] = useState<string[][]>([
    ["name", "company", "title", "email", "phone", "linkedin"],
    ["John Smith", "Acme Inc", "CEO", "john@acme.com", "555-1234", "linkedin.com/john"],
    ["Jane Doe", "XYZ Corp", "CTO", "jane@xyz.com", "555-5678", "linkedin.com/jane"],
    ["Bob Johnson", "ABC Ltd", "VP Sales", "", "555-9012", "linkedin.com/bob"],
    ["Alice Brown", "Tech Co", "Director", "alice@tech.co", "", ""],
  ])

  // Mock column mapping
  const [columnMapping, setColumnMapping] = useState<Record<string, string>>({
    name: "",
    company: "",
    title: "",
    email: "",
    phone: "",
    linkedin: "",
  })

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const selectedFile = acceptedFiles[0]
    if (selectedFile) {
      setFile(selectedFile)
      setIsUploaded(true)

      // Simulate CSV parsing
      setTimeout(() => {
        setIsMapping(true)
      }, 500)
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

    // Simulate processing
    let currentProgress = 0
    const interval = setInterval(() => {
      currentProgress += 10
      setProgress(currentProgress)

      if (currentProgress >= 100) {
        clearInterval(interval)
        setIsComplete(true)
        setValidLeads(65)
        setFlaggedLeads(3)
      }
    }, 200)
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

      {!isUploaded && (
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
              <p className="mt-4 text-lg font-medium">Drag and drop your CSV file here, or click to browse</p>
              <p className="mt-2 text-sm text-gray-500">Supported format: CSV</p>
            </div>
          </CardContent>
        </Card>
      )}

      {isUploaded && isMapping && !isProcessing && (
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
                        {csvData[0].map((header, index) => (
                          <SelectItem key={index} value={header}>
                            {header}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                ))}
              </div>

              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      {csvData[0].map((header, index) => (
                        <TableHead key={index}>{header}</TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {csvData.slice(1).map((row, rowIndex) => (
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

              <Alert variant="warning">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Validation</AlertTitle>
                <AlertDescription>
                  Some leads are missing email addresses or phone numbers. These will be flagged during processing.
                </AlertDescription>
              </Alert>

              <div className="flex justify-end">
                <Button onClick={handleProcessLeads}>Process Leads</Button>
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
            <Progress value={progress} className="h-2" />

            <div className="flex justify-between text-sm">
              <span>Validating data...</span>
              <span>{progress}%</span>
            </div>

            {isComplete && (
              <div className="space-y-4">
                <Alert>
                  <CheckCircle className="h-4 w-4" />
                  <AlertTitle>Processing Complete</AlertTitle>
                  <AlertDescription className="flex items-center space-x-2">
                    <span>68 leads uploaded.</span>
                    <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                      {validLeads} valid
                    </Badge>
                    <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
                      {flaggedLeads} flagged
                    </Badge>
                  </AlertDescription>
                </Alert>

                <div className="border rounded-lg p-4 space-y-2">
                  <h3 className="font-medium">Issues Found:</h3>
                  <ul className="text-sm space-y-1 text-gray-600">
                    <li>• 2 leads missing email addresses</li>
                    <li>• 1 lead missing phone number</li>
                    <li>• 1 potential duplicate</li>
                  </ul>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
