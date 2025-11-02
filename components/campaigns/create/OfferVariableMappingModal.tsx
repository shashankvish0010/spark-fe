"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AlertCircle } from "lucide-react"

interface OfferVariableMappingModalProps {
  isOpen: boolean
  onClose: () => void
  variables: string[]
  csvHeaders: string[]
  existingMapping?: Record<string, string>
  onProceed: (mapping: Record<string, string>) => void
}

export function OfferVariableMappingModal({
  isOpen,
  onClose,
  variables,
  csvHeaders,
  existingMapping = {},
  onProceed,
}: OfferVariableMappingModalProps) {
  const [mapping, setMapping] = useState<Record<string, string>>(existingMapping || {})

  // Update mapping when modal opens or variables/existing mapping changes
  useEffect(() => {
    if (isOpen) {
      // If existing mapping exists, use it; otherwise start fresh
      setMapping(existingMapping || {})
    }
  }, [isOpen, variables, existingMapping])

  const handleMappingChange = (variable: string, csvColumn: string) => {
    setMapping(prev => ({
      ...prev,
      [variable]: csvColumn,
    }))
  }

  const allVariablesMapped = variables.length > 0 && variables.every(v => mapping[v] && mapping[v].trim() !== '')

  const handleProceed = () => {
    if (allVariablesMapped) {
      onProceed(mapping)
      onClose()
    }
  }

  if (variables.length === 0) {
    return null
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Map Offer Variables to CSV Columns</DialogTitle>
          <DialogDescription>
            Map each variable from your offer's prompts to a corresponding column in your uploaded CSV file.
            All variables must be mapped before proceeding.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          {variables.map((variable) => (
            <div key={variable} className="grid grid-cols-2 gap-4 items-center">
              <div className="flex items-center gap-2">
                <Label className="font-medium">{variable}</Label>
                {!mapping[variable] && (
                  <AlertCircle className="h-4 w-4 text-amber-500" />
                )}
              </div>
              <Select
                value={mapping[variable] || ''}
                onValueChange={(value) => handleMappingChange(variable, value)}
              >
                <SelectTrigger className={!mapping[variable] ? 'border-amber-300' : ''}>
                  <SelectValue placeholder="Select CSV column" />
                </SelectTrigger>
                <SelectContent>
                  {csvHeaders.map((header) => (
                    <SelectItem key={header} value={header}>
                      {header}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ))}

          {variables.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No variables found in the selected offer's prompts.
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button 
            onClick={handleProceed} 
            disabled={!allVariablesMapped}
            className="min-w-[120px]"
          >
            Proceed
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

