import { Mail } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog"
import { Label } from "../ui/label"
import { Pill } from "../ui/pill"
import { Badge } from "../ui/badge"
import { Input } from "../ui/input"
import { X } from "lucide-react"
import { CheckCircle } from "lucide-react"
import { Alert } from "../ui/alert"
import { AlertCircle } from "lucide-react"
import { AlertDescription } from "../ui/alert"
import { Button } from "../ui/button"
import { Loader2 } from "lucide-react"
import { Upload } from "lucide-react"
import { useState, useEffect } from "react"
import { useUploadEmailAccountsCSV } from "@/src/features/uploads/hooks"

// Email account CSV field requirements based on the API specification
const REQUIRED_EMAIL_FIELDS = [
  "Email",
  "First Name", 
  "Last Name",
  "IMAP Username",
  "IMAP Password",
  "IMAP Host",
  "IMAP Port",
  "SMTP Username",
  "SMTP Password",
  "SMTP Host",
  "SMTP Port"
];

const OPTIONAL_EMAIL_FIELDS = [
  "Daily Limit",
  "Warmup Enabled",
  "Warmup Limit",
  "Warmup Increment"
];

interface EmailAccountsProps {
  isEmailModalOpen: boolean
  setIsEmailModalOpen: (open: boolean) => void
}

const EmailAccounts = ({
  isEmailModalOpen,
  setIsEmailModalOpen
}: EmailAccountsProps) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [validationErrors, setValidationErrors] = useState<{ field: string; message: string }[]>([]);
  const [csvPreview, setCsvPreview] = useState<string[][]>([]);
  const [uploadResults, setUploadResults] = useState<{
    total: number;
    successful: number;
    failed: number;
    skipped: number;
    errors: string[];
    skippedEmails: string[];
  } | null>(null);
  
  const uploadEmailAccounts = useUploadEmailAccountsCSV();

  // Validate CSV file structure
  const validateCSVStructure = async (file: File) => {
    return new Promise<{ isValid: boolean; errors: { field: string; message: string }[]; preview: string[][] }>((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const csvText = e.target?.result as string;
        const lines = csvText.split('\n').filter(line => line.trim());
        
        // Proper CSV parsing function that handles quoted fields
        const parseCSVLine = (line: string): string[] => {
          const result: string[] = [];
          let current = '';
          let inQuotes = false;
          
          for (let i = 0; i < line.length; i++) {
            const char = line[i];
            
            if (char === '"') {
              if (inQuotes && line[i + 1] === '"') {
                // Handle escaped quotes
                current += '"';
                i++; // Skip next quote
              } else {
                // Toggle quote state
                inQuotes = !inQuotes;
              }
            } else if (char === ',' && !inQuotes) {
              // End of field
              result.push(current.trim());
              current = '';
            } else {
              current += char;
            }
          }
          
          // Add the last field
          result.push(current.trim());
          return result;
        };
        
        const preview = lines.slice(0, 6).map(line => parseCSVLine(line));
        
        if (lines.length < 2) {
          resolve({
            isValid: false,
            errors: [{ field: 'File', message: 'CSV must have at least a header row and one data row' }],
            preview: []
          });
          return;
        }

        const headers = parseCSVLine(lines[0]);
        const errors: { field: string; message: string }[] = [];
        
        // Check for required fields
        REQUIRED_EMAIL_FIELDS.forEach(requiredField => {
          if (!headers.includes(requiredField)) {
            errors.push({
              field: 'Missing Required Field',
              message: `Required field "${requiredField}" is missing from CSV headers`
            });
          }
        });

        // Check for duplicate headers
        const duplicateHeaders = headers.filter((header, index) => headers.indexOf(header) !== index);
        if (duplicateHeaders.length > 0) {
          errors.push({
            field: 'Duplicate Headers',
            message: `Duplicate headers found: ${duplicateHeaders.join(', ')}`
          });
        }

        resolve({
          isValid: errors.length === 0,
          errors,
          preview
        });
      };
      reader.readAsText(file);
    });
  };

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Basic file validation
    if (!file.name.endsWith('.csv')) {
      setValidationErrors([{ field: 'File Type', message: 'Please select a CSV file' }]);
      return;
    }

    if (file.size > 10 * 1024 * 1024) { // 10MB limit
      setValidationErrors([{ field: 'File Size', message: 'File size must be less than 10MB' }]);
      return;
    }

    // Validate CSV structure
    const validation = await validateCSVStructure(file);
    setValidationErrors(validation.errors);
    setCsvPreview(validation.preview);
    
    if (validation.isValid) {
      setSelectedFile(file);
    } else {
      setSelectedFile(null);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    try {
      const result = await uploadEmailAccounts.mutateAsync(selectedFile);
      
      // Check if this is the "all duplicates" case (handled by API client)
      if (result.message && (result.message.includes('all emails already exist') || 
                             result.message.includes('No new email accounts were created'))) {
        // This is a valid business logic response - all emails are duplicates
        // Create a meaningful result object to show the user
        const allDuplicatesResult = {
          total: 0, // We don't know the exact count from the error message
          successful: 0,
          failed: 0,
          skipped: 0, // All were skipped as duplicates
          errors: [],
          skippedEmails: []
        };
        
        setUploadResults(allDuplicatesResult);
      } else {
        // Store normal results for display
        setUploadResults(result.data);
      }
      
      // Don't close modal immediately - show results first
      // User can close manually after reviewing results
    } catch (error: any) {
      // Handle other errors normally
      console.error('Upload failed:', error);
    }
  };

  const handleUploadAnother = () => {
    // Reset state for new upload
    setSelectedFile(null);
    setValidationErrors([]);
    setCsvPreview([]);
    setUploadResults(null);
    
    // Reset file input
    const fileInput = document.getElementById('email-csv-upload') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
  };

  const handleClose = () => {
    setIsEmailModalOpen(false);
    setSelectedFile(null);
    setValidationErrors([]);
    setCsvPreview([]);
    setUploadResults(null);
  };

  return (
    <Dialog open={isEmailModalOpen} onOpenChange={handleClose}>
    <DialogContent className="w-full max-h-[90vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle className="text-2xl font-bold text-gray-900 flex items-center">
          <Mail className="h-6 w-6 mr-2 text-blue-600" />
          Connect Email Accounts
        </DialogTitle>
        <p className="text-gray-600 mt-2">
          Upload a CSV file with your email account details to connect them to your campaigns.
        </p>
      </DialogHeader>

      <div className="space-y-6 w-full">
        {/* Required Fields */}
        <div className="space-y-3">
          <Label className="text-sm font-medium text-gray-900">Required Fields</Label>
          <div className="flex flex-wrap gap-2">
            {REQUIRED_EMAIL_FIELDS.map((field) => (
              <Pill key={field} variant="email" className="text-xs w-fit">
                {field}
              </Pill>
            ))}
          </div>
        </div>

        {/* Optional Fields */}
        <div className="space-y-3">
          <Label className="text-sm font-medium text-gray-700">Optional Fields</Label>
          <div className="flex flex-wrap gap-2">
            {OPTIONAL_EMAIL_FIELDS.map((field) => (
              <Pill key={field} variant="email" className="text-xs w-fit">
                {field}
              </Pill>
            ))}
          </div>
        </div>

        {/* Download Sample CSV */}
        <div className="space-y-3">
          <div className="flex flex-col justify-center space-y-3">
          <span className="text-xs text-gray-500">
              Download a sample CSV file to see the required format
            </span>
            <Button
              variant="secondary"
              className="bg-yellow-500 text-white hover:bg-yellow-600"
              size="sm"
              onClick={() => {
                const sampleData = [
                  REQUIRED_EMAIL_FIELDS.concat(OPTIONAL_EMAIL_FIELDS),
                  [
                    'john.doe@example.com',
                    'John',
                    'Doe',
                    'john.doe@example.com',
                    'password123',
                    'imap.example.com',
                    '993',
                    'john.doe@example.com',
                    'password123',
                    'smtp.example.com',
                    '587',
                    '100',
                    'true',
                    '50',
                    '10'
                  ],
                  [
                    'jane.smith@example.com',
                    'Jane',
                    'Smith',
                    'jane.smith@example.com',
                    'securepass456',
                    'imap.example.com',
                    '993',
                    'jane.smith@example.com',
                    'securepass456',
                    'smtp.example.com',
                    '587',
                    '150',
                    'false',
                    '75',
                    '15'
                  ]
                ];
                
                const csvContent = sampleData.map(row => row.join(',')).join('\n');
                const blob = new Blob([csvContent], { type: 'text/csv' });
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'email-accounts-sample.csv';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                window.URL.revokeObjectURL(url);
              }}
            >
              Download Sample CSV
            </Button>
          </div>
        </div>

        {/* File Upload */}
        <div className="space-y-3">
          <Label htmlFor="email-csv-upload">Upload CSV File</Label>
          
          {/* Hidden file input */}
          <input
            id="email-csv-upload"
            type="file"
            accept=".csv"
            onChange={handleFileSelect}
            disabled={uploadEmailAccounts.isPending}
            className="hidden"
          />
          
          {/* Upload Button */}
          <Button
            onClick={() => document.getElementById('email-csv-upload')?.click()}
            variant="outline"
            className="w-full max-w-xl h-auto border-2 border-dashed border-gray-300 hover:border-gray-400 hover:bg-gray-50 transition-colors"
            disabled={uploadEmailAccounts.isPending}
          >
            <div className="flex flex-col items-center space-y-2">
              {selectedFile ? (
                <>
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <span className="text-sm font-medium text-green-600">{selectedFile.name}</span>
                  <span className="text-xs text-gray-500">Click to change file</span>
                </>
              ) : (
                <>
                  <Upload className="h-5 w-5 text-gray-400" />
                  <span className="text-sm font-medium text-gray-600">Click to upload CSV</span>
                  <span className="text-xs text-gray-500">or drag and drop</span>
                </>
              )}
            </div>
          </Button>
          
          {/* File info and remove button */}
          {selectedFile && (
            <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center space-x-2 text-sm text-green-700">
                <CheckCircle className="h-4 w-4" />
                <span>{selectedFile.name} selected</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSelectedFile(null);
                  setValidationErrors([]);
                  setCsvPreview([]);
                  const fileInput = document.getElementById('email-csv-upload') as HTMLInputElement;
                  if (fileInput) fileInput.value = '';
                }}
                disabled={uploadEmailAccounts.isPending}
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                Remove
              </Button>
            </div>
          )}

          {/* CSV Preview */}
          {/* {csvPreview.length > 0 && (
            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-700">CSV Preview (First 5 rows)</Label>
              <div className="border rounded-lg overflow-hidden">
                <div className="bg-gray-50 p-3 border-b">
                  <span className="text-sm font-medium text-gray-700">Headers: {csvPreview[0]?.join(', ')}</span>
                </div>
                {csvPreview.slice(1).map((row, index) => (
                  <div key={index} className="p-3 border-b last:border-b-0">
                    <span className="text-sm text-gray-600">Row {index + 1}: {row.join(', ')}</span>
                  </div>
                ))}
              </div>
            </div>
          )} */}

          {/* Upload Results */}
          {uploadResults && (
            <div className="space-y-3">
              {/* Helpful message */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <div className="flex items-start space-x-2">
                  <div className="text-blue-600 mt-0.5">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="text-sm text-blue-800">
                    <p className="font-medium">Upload Complete!</p>
                    <p className="text-blue-700 mt-1">
                      {uploadResults.successful === 0 && uploadResults.skipped === 0 && uploadResults.failed === 0
                        ? 'All email accounts already exist in the system.'
                        : 'Review the results below. You can upload another file or close this modal.'
                      }
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <Label className="text-sm font-medium text-gray-700">Upload Results</Label>
              </div>
              <div className="border rounded-lg overflow-hidden bg-green-50 border-green-200">
                {/* Summary */}
                <div className="bg-green-100 p-3 border-b border-green-200">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-green-800">Summary</span>
                    <div className="flex items-center space-x-4 text-xs">
                      <span className="text-green-700 font-medium">✓ {uploadResults.successful} successful</span>
                      {uploadResults.skipped > 0 && (
                        <span className="text-yellow-700 font-medium">⚠ {uploadResults.skipped} skipped</span>
                      )}
                      {uploadResults.failed > 0 && (
                        <span className="text-red-700 font-medium">✗ {uploadResults.failed} failed</span>
                      )}
                    </div>
                  </div>
                </div>
                
                {/* Detailed Results */}
                <div className="p-3 space-y-2">
                  {/* Successful */}
                  {uploadResults.successful > 0 && (
                    <div className="text-sm text-green-700 bg-green-100 p-2 rounded">
                      <span className="font-medium">Successfully created:</span> {uploadResults.successful} new email account(s)
                    </div>
                  )}
                  
                  {/* Skipped */}
                  {uploadResults.skipped > 0 && (
                    <div className="text-sm text-yellow-700 bg-yellow-100 p-2 rounded">
                      <span className="font-medium">Skipped (duplicates):</span> {uploadResults.skipped} email account(s) already exist
                      {uploadResults.skippedEmails.length > 0 && (
                        <div className="mt-1 text-xs text-yellow-600">
                          Emails: {uploadResults.skippedEmails.join(', ')}
                        </div>
                      )}
                    </div>
                  )}
                  
                  {/* Failed */}
                  {uploadResults.failed > 0 && (
                    <div className="text-sm text-red-700 bg-red-100 p-2 rounded">
                      <span className="font-medium">Failed:</span> {uploadResults.failed} email account(s) had errors
                      {uploadResults.errors.length > 0 && (
                        <div className="mt-1 text-xs text-red-600">
                          Errors: {uploadResults.errors.join(', ')}
                        </div>
                      )}
                    </div>
                  )}
                  
                  {/* Total */}
                  <div className="text-sm text-gray-700 pt-2 border-t border-green-200">
                    <span className="font-medium">Total processed:</span> {uploadResults.total} email account(s)
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Validation Errors */}
        {validationErrors.length > 0 && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              <div className="space-y-1">
                {validationErrors.map((error, index) => (
                  <div key={index} className="text-sm">
                    <strong>{error.field}:</strong> {error.message}
                  </div>
                ))}
              </div>
            </AlertDescription>
          </Alert>
        )}        
      </div>

      <div className="flex justify-end space-x-3 pt-6 border-t">
        <Button 
          variant="outline" 
          onClick={handleClose}
          disabled={uploadEmailAccounts.isPending}
        >
          {uploadResults ? 'Close' : 'Cancel'}
        </Button>
        
        {!uploadResults && (
          <Button 
            onClick={handleUpload}
            disabled={!selectedFile || validationErrors.length > 0 || uploadEmailAccounts.isPending}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {uploadEmailAccounts.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="mr-2 h-4 w-4" />
                Upload Accounts
              </>
            )}
          </Button>
        )}
        
        {uploadResults && (
          <Button 
            onClick={handleUploadAnother}
            disabled={uploadEmailAccounts.isPending}
            className="bg-green-600 hover:bg-green-700"
          >
            <Upload className="mr-2 h-4 w-4" />
            Upload Another File
          </Button>
        )}
      </div>
    </DialogContent>
  </Dialog>
  )
}

export default EmailAccounts