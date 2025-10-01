"use client"

import React from 'react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ModernProgressBar } from "@/components/ui/ModernProgressBar"
import { CheckCircle, AlertTriangle, XCircle, Download, FileText } from "lucide-react"
import { ValidationResponse, LinkedInProfileCheckSummary } from '@/src/features/uploads/calls'

interface ValidationSummaryProps {
  validationResult: ValidationResponse
  onDownload?: (type: 'original' | 'processed') => void
}

export function ValidationSummary({ validationResult, onDownload }: ValidationSummaryProps) {
  const { data } = validationResult
  const { validation, duplicates, processed, original, leadModifications } = data

  const getValidationPercentage = (type: 'valid' | 'invalid') => {
    if (!validation || validation.total === 0) return 0
    const value = type === 'valid' ? validation.valid : validation.invalid
    return Math.round((value / validation.total) * 100)
  }

  const getValidationReasonCount = (reason: 'valid' | 'invalid_syntax' | 'domain_not_reachable' | 'no_mx_record') => {
    return validation?.validationReasons?.[reason] || 0
  }

  return (
    <div className="space-y-6">
      {/* Success Header */}
      <div className="text-center">
        <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
        <h3 className="text-lg font-semibold mb-2">Upload Complete!</h3>
        <p className="text-gray-600">Your leads have been processed and uploaded successfully.</p>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-4 gap-4 text-center">
        <div className="p-4 bg-blue-50 rounded-lg">
          <div className="text-2xl font-bold text-blue-600">{validation?.total}</div>
          <div className="text-sm text-gray-600">Total Rows</div>
        </div>
        <div className="p-4 bg-green-50 rounded-lg">
          <div className="text-2xl font-bold text-green-600">{validation?.valid}</div>
          <div className="text-sm text-gray-600">Valid Leads</div>
        </div>
        <div className="p-4 bg-red-50 rounded-lg">
          <div className="text-2xl font-bold text-red-600">{validation?.invalid}</div>
          <div className="text-sm text-gray-600">Invalid Rows</div>
        </div>
        <div className="p-4 bg-amber-50 rounded-lg">
          <div className="text-2xl font-bold text-amber-600">{duplicates?.duplicatesCount || 0}</div>
          <div className="text-sm text-gray-600">Duplicates</div>
        </div>
      </div>

      {/* Validation Details */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Email Validation Results</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <ModernProgressBar
                value={getValidationPercentage('valid')}
                max={100}
                variant="success"
                size="sm"
                showAnimation={false}
                showLabel={true}
                label="Valid Emails"
                showPercentage={true}
                animated={false}
              />
              <div className="text-xs text-gray-500 mt-1">{validation?.valid} emails</div>
            </div>
            <div>
              <ModernProgressBar
                value={getValidationPercentage('invalid')}
                max={100}
                variant="error"
                size="sm"
                showAnimation={false}
                showLabel={true}
                label="Invalid Emails"
                showPercentage={true}
                animated={false}
              />
              <div className="text-xs text-gray-500 mt-1">{validation?.invalid} emails</div>
            </div>
          </div>

          {/* Validation Reasons */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Validation Issues:</h4>
            <div className="grid grid-cols-2 gap-2">
              {getValidationReasonCount('invalid_syntax') > 0 && (
                <div className="flex items-center justify-between p-2 bg-red-50 rounded">
                  <span className="text-sm">Invalid Syntax</span>
                  <Badge variant="destructive">{getValidationReasonCount('invalid_syntax')}</Badge>
                </div>
              )}
              {getValidationReasonCount('domain_not_reachable') > 0 && (
                <div className="flex items-center justify-between p-2 bg-red-50 rounded">
                  <span className="text-sm">Domain Not Reachable</span>
                  <Badge variant="destructive">{getValidationReasonCount('domain_not_reachable')}</Badge>
                </div>
              )}
              {getValidationReasonCount('no_mx_record') > 0 && (
                <div className="flex items-center justify-between p-2 bg-red-50 rounded">
                  <span className="text-sm">No MX Record</span>
                  <Badge variant="destructive">{getValidationReasonCount('no_mx_record')}</Badge>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Duplicate Information */}
      {duplicates?.hasDuplicates && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center space-x-2">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              <span>Duplicate Handling</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-lg font-semibold">{duplicates?.totalLeads || 0}</div>
                <div className="text-sm text-gray-600">Total Leads</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold text-green-600">{duplicates?.uniqueLeadsCount || 0}</div>
                <div className="text-sm text-gray-600">Unique Leads</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold text-amber-600">{duplicates?.duplicatesCount || 0}</div>
                <div className="text-sm text-gray-600">Duplicates Removed</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* LinkedIn Profile Check Results */}
      {data.linkedinProfileCheck && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-blue-500" />
              <span>LinkedIn Profile Check Results</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4 mb-4">
              <div className="text-center">
                <div className="text-lg font-semibold text-blue-600">{data.linkedinProfileCheck.processed}</div>
                <div className="text-sm text-gray-600">Total Processed</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold text-green-600">{data.linkedinProfileCheck.success}</div>
                <div className="text-sm text-gray-600">Successful</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold text-red-600">{data.linkedinProfileCheck.failed}</div>
                <div className="text-sm text-gray-600">Failed</div>
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-lg font-semibold text-amber-600">{data.linkedinProfileCheck.skipped}</div>
                <div className="text-sm text-gray-600">Skipped</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold text-emerald-600">{data.linkedinProfileCheck.openProfiles}</div>
                <div className="text-sm text-gray-600">Open Profiles</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold text-gray-600">{data.linkedinProfileCheck.closedProfiles}</div>
                <div className="text-sm text-gray-600">Closed Profiles</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Lead Modifications (if available) */}
      {leadModifications && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Lead Modifications</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm">Original CSV Rows:</span>
                  <span className="font-medium">{leadModifications.originalCsvRows}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Excluded Leads:</span>
                  <span className="font-medium text-red-600">{leadModifications.excludedLeadsRemoved}</span>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm">Selected Leads:</span>
                  <span className="font-medium text-green-600">{leadModifications.selectedLeadsAdded}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Final Total:</span>
                  <span className="font-medium">{leadModifications.finalTotalRows}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* File Downloads */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center space-x-2">
            <FileText className="h-4 w-4" />
            <span>Download Files</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {original && (
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <div className="font-medium">Original CSV File</div>
                  <div className="text-sm text-gray-600">
                    {original.fileName} ({(original.size / 1024).toFixed(1)} KB)
                  </div>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => onDownload?.('original')}
                >
                  <Download className="h-4 w-4 mr-1" />
                  Download
                </Button>
              </div>
            )}
            {processed && (
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <div>
                  <div className="font-medium">Processed Leads CSV</div>
                  <div className="text-sm text-gray-600">
                    {processed.fileName} ({processed.processedRows} rows, {(processed.size / 1024).toFixed(1)} KB)
                  </div>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => onDownload?.('processed')}
                >
                  <Download className="h-4 w-4 mr-1" />
                  Download
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}