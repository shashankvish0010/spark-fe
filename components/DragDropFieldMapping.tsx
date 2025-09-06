"use client"

import React, { useState, useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Star, Info, GripVertical, CheckCircle, AlertTriangle } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Field {
  name: string
  label: string
  type: string
  required: boolean
}

interface DragDropFieldMappingProps {
  requiredFields: Field[]
  recommendedFields: Field[]
  csvHeaders: string[]
  columnMapping: Record<string, string>
  onMappingChange: (mapping: Record<string, string>) => void
  onFieldsChange?: (requiredFields: Field[], recommendedFields: Field[]) => void
  onProcessLeads: () => void
  isProcessing: boolean
}

interface DraggedItem {
  type: 'field' | 'header'
  data: Field | string
  sourceSection: 'required' | 'recommended' | 'headers'
}

export function DragDropFieldMapping({
  requiredFields,
  recommendedFields,
  csvHeaders,
  columnMapping,
  onMappingChange,
  onFieldsChange,
  onProcessLeads,
  isProcessing
}: DragDropFieldMappingProps) {
  const [draggedItem, setDraggedItem] = useState<DraggedItem | null>(null)
  const [dragOverSection, setDragOverSection] = useState<string | null>(null)
  const [mappedFields, setMappedFields] = useState<Record<string, string>>(columnMapping)
  const [localRequiredFields, setLocalRequiredFields] = useState<Field[]>(requiredFields)
  const [localRecommendedFields, setLocalRecommendedFields] = useState<Field[]>(recommendedFields)

  // Sync internal state with external prop changes
  React.useEffect(() => {
    setMappedFields(columnMapping)
  }, [columnMapping])

  React.useEffect(() => {
    setLocalRequiredFields(requiredFields)
  }, [requiredFields])

  React.useEffect(() => {
    setLocalRecommendedFields(recommendedFields)
  }, [recommendedFields])
  
  // Get unmapped fields for each section
  const getUnmappedFields = (fields: Field[]) => {
    return fields.filter(field => !Object.values(mappedFields).includes(field.name))
  }

  // Get all fields for display (both mapped and unmapped)
  const getAllFields = (fields: Field[]) => {
    return fields
  }

  const getAllHeaders = () => {
    return csvHeaders
  }

  const handleDragStart = (e: React.DragEvent, item: DraggedItem) => {
    setDraggedItem(item)
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', '')
  }

  const handleDragOver = (e: React.DragEvent, section: string) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    setDragOverSection(section)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOverSection(null)
  }

  const handleDrop = (e: React.DragEvent, targetSection: 'required' | 'recommended') => {
    e.preventDefault()
    setDragOverSection(null)

    if (!draggedItem) return

    if (draggedItem.type === 'header') {
      // Dropping a CSV header onto a field section
      const header = draggedItem.data as string
      
      // Find the first unmapped field in the target section
      const targetFields = targetSection === 'required' ? localRequiredFields : localRecommendedFields
      const unmappedField = targetFields.find(field => !Object.values(mappedFields).includes(field.name))
      
      if (unmappedField) {
        // Remove any existing mapping for this header
        const newMapping = { ...mappedFields }
        delete newMapping[header]
        
        // Add the new mapping
        newMapping[header] = unmappedField.name
        setMappedFields(newMapping)
        onMappingChange(newMapping)
        
        console.log(`Mapped header "${header}" to ${targetSection} field "${unmappedField.name}"`)
        // Show a brief success feedback
        setTimeout(() => {
          // You could add a toast notification here if needed
        }, 100)
      } else {
        console.log(`No unmapped ${targetSection} fields available for header "${header}"`)
      }
    } else if (draggedItem.type === 'field') {
      // Dropping a field onto a field section (moving between required/recommended)
      const field = draggedItem.data as Field
      const sourceSection = draggedItem.sourceSection
      
      // If the field is already in the target section, do nothing
      if (sourceSection === targetSection) {
        setDraggedItem(null)
        return
      }

      // Create updated field with new required status
      const updatedField = { ...field, required: targetSection === 'required' }
      
      console.log(`Moving field "${field.name}" from ${sourceSection} to ${targetSection}, required: ${updatedField.required}`)
      
      // Update local state
      let newRequiredFields = [...localRequiredFields]
      let newRecommendedFields = [...localRecommendedFields]
      
      // Remove from source section
      if (sourceSection === 'required') {
        newRequiredFields = newRequiredFields.filter(f => f.name !== field.name)
      } else {
        newRecommendedFields = newRecommendedFields.filter(f => f.name !== field.name)
      }
      
      // Add to target section
      if (targetSection === 'required') {
        newRequiredFields.push(updatedField)
      } else {
        newRecommendedFields.push(updatedField)
      }
      
      // Update local state
      setLocalRequiredFields(newRequiredFields)
      setLocalRecommendedFields(newRecommendedFields)
      
      // Notify parent component if callback is provided
      if (onFieldsChange) {
        onFieldsChange(newRequiredFields, newRecommendedFields)
      }
      
      console.log(`Moved field "${field.name}" from ${sourceSection} to ${targetSection}`)
    }

    setDraggedItem(null)
  }

  const handleHeaderDrop = (e: React.DragEvent, header: string) => {
    e.preventDefault()
    setDragOverSection(null)

    if (!draggedItem || draggedItem.type !== 'field') return

    const field = draggedItem.data as Field
    const newMapping = { ...mappedFields, [header]: field.name }
    setMappedFields(newMapping)
    onMappingChange(newMapping)
    setDraggedItem(null)
  }

  const removeMapping = (header: string) => {
    const newMapping = { ...mappedFields }
    delete newMapping[header]
    setMappedFields(newMapping)
    onMappingChange(newMapping)
  }

  const validateRequiredFields = () => {
    // Only validate fields that are currently in the required section (localRequiredFields)
    // These are the fields that should be required based on user's drag and drop actions
    const currentRequiredFields = localRequiredFields
    
    const mappedRequiredFields = currentRequiredFields.filter(field => 
      Object.values(mappedFields).includes(field.name)
    )
    
    const missingRequiredFields = currentRequiredFields.filter(field => 
      !Object.values(mappedFields).includes(field.name)
    )
    
    console.log('Validation check:', {
      currentRequiredFields: currentRequiredFields.map(f => f.name),
      mappedRequiredFields: mappedRequiredFields.map(f => f.name),
      missingRequiredFields: missingRequiredFields.map(f => f.name),
      allMappedFields: Object.values(mappedFields)
    })
    
    return {
      isValid: missingRequiredFields.length === 0,
      missingRequiredFields,
      mappedRequiredFields
    }
  }

  const validation = validateRequiredFields()
  
  // Debug logging
  React.useEffect(() => {
    console.log('Current field state:', {
      localRequiredFields: localRequiredFields.map(f => ({ name: f.name, required: f.required })),
      localRecommendedFields: localRecommendedFields.map(f => ({ name: f.name, required: f.required })),
      validation: validation
    })
  }, [localRequiredFields, localRecommendedFields, validation])

  const renderFieldCard = (field: Field, isRequired: boolean, uniqueKey: string) => {
    const isMapped = Object.values(mappedFields).includes(field.name)
    const mappedHeader = Object.keys(mappedFields).find(key => mappedFields[key] === field.name)
    
    return (
      <div
        key={uniqueKey}
        draggable
        onDragStart={(e) => handleDragStart(e, { type: 'field', data: field, sourceSection: isRequired ? 'required' : 'recommended' })}
        className={cn(
          "p-3 rounded-lg border-2 border-dashed transition-all duration-200 cursor-move",
          isMapped 
            ? "bg-green-50 border-green-200 hover:border-green-300" 
            : "bg-gray-50 border-gray-200 hover:border-gray-300",
          dragOverSection === (isRequired ? 'required' : 'recommended') && "border-blue-400 bg-blue-50"
        )}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GripVertical className="h-4 w-4 text-gray-400" />
            <div>
              <div className="flex items-center gap-2">
                <span className={cn("font-medium text-sm", isMapped ? "text-green-700" : "text-gray-700")}>
                  {field.label}
                </span>
                {isRequired && <span className="text-red-500 text-xs">*</span>}
                <Badge 
                  variant={isMapped ? "default" : (isRequired ? "destructive" : "secondary")} 
                  className="text-xs"
                >
                  {field.type}
                </Badge>
                {isMapped && (
                  <Badge variant="outline" className="text-xs bg-green-100 text-green-700 border-green-300">
                    Mapped
                  </Badge>
                )}
              </div>
              {isMapped && mappedHeader && (
                <div className="text-xs text-green-600 mt-1">
                  ✓ Mapped to: {mappedHeader}
                </div>
              )}
              {!isMapped && (
                <div className="text-xs text-gray-500 mt-1">
                  {isRequired ? "Required - needs mapping" : "Optional - can be mapped"}
                </div>
              )}
            </div>
          </div>
          {isMapped && (
            <CheckCircle className="h-4 w-4 text-green-600" />
          )}
        </div>
      </div>
    )
  }

  const renderHeaderCard = (header: string, uniqueKey: string) => {
    const isMapped = Object.keys(mappedFields).includes(header)
    const mappedField = Object.values(mappedFields).includes(header) 
      ? [...localRequiredFields, ...localRecommendedFields].find(f => f.name === mappedFields[header])
      : null

    return (
      <div
        key={uniqueKey}
        draggable
        onDragStart={(e) => handleDragStart(e, { type: 'header', data: header, sourceSection: 'headers' })}
        onDrop={(e) => handleHeaderDrop(e, header)}
        onDragOver={(e) => e.preventDefault()}
        className={cn(
          "p-3 rounded-lg border-2 border-dashed transition-all duration-200 cursor-move",
          isMapped 
            ? "bg-blue-50 border-blue-200 hover:border-blue-300" 
            : "bg-gray-50 border-gray-200 hover:border-gray-300",
          dragOverSection === 'headers' && "border-blue-400 bg-blue-50"
        )}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GripVertical className="h-4 w-4 text-gray-400" />
            <div>
              <div className="font-medium text-sm">{header}</div>
              {isMapped && mappedField && (
                <div className="text-xs text-blue-600 mt-1">
                  ✓ Mapped to: {mappedField.label}
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isMapped && (
              <CheckCircle className="h-4 w-4 text-blue-600" />
            )}
            {isMapped && (
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0 text-gray-400 hover:text-red-500"
                onClick={() => removeMapping(header)}
              >
                ×
              </Button>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Instructions */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-center gap-2 mb-2">
          <Info className="h-4 w-4 text-blue-600" />
          <span className="font-medium text-blue-800">How to Map Fields</span>
        </div>
        <div className="text-sm text-blue-700 space-y-1">
          <p>• <strong>Drag CSV headers</strong> to Required/Recommended sections to auto-map them</p>
          <p>• <strong>Drag fields</strong> between Required/Recommended sections to customize requirements</p>
          <p>• <strong>Mapped fields</strong> show in green with checkmarks and mapping info</p>
          <p>• <strong>Click ×</strong> on mapped headers to remove mapping</p>
          <p>• <strong>Required fields</strong> (red) must be mapped before processing</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* CSV Headers */}
        <div className="space-y-3">
          <h4 className="font-medium text-sm text-gray-600 flex items-center gap-2">
            <GripVertical className="h-4 w-4" />
            CSV Headers
          </h4>
          <div 
            className={cn(
              "space-y-2 min-h-[200px] p-3 border-2 border-dashed rounded-lg transition-colors",
              dragOverSection === 'headers' 
                ? "border-gray-400 bg-gray-50" 
                : "border-gray-200"
            )}
            onDragOver={(e) => handleDragOver(e, 'headers')}
            onDragLeave={handleDragLeave}
          >
            {getAllHeaders().map((header, index) => renderHeaderCard(header, `header-${header}-${index}`))}
            {getAllHeaders().length === 0 && (
              <div className="text-center text-gray-500 text-sm py-8">
                No CSV headers available
              </div>
            )}
          </div>
        </div>

        {/* Required Fields */}
        <div className="space-y-3">
          <h4 className="font-medium text-sm text-red-600 flex items-center gap-2">
            <Star className="h-4 w-4" />
            Required Fields *
          </h4>
          <div 
            className={cn(
              "space-y-2 min-h-[200px] p-3 border-2 border-dashed rounded-lg transition-colors",
              dragOverSection === 'required' 
                ? "border-red-400 bg-red-50" 
                : "border-red-200"
            )}
            onDragOver={(e) => handleDragOver(e, 'required')}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, 'required')}
          >
            {getAllFields(localRequiredFields).map((field, index) => renderFieldCard(field, true, `required-${field.name}-${index}`))}
            {getAllFields(localRequiredFields).length === 0 && (
              <div className="text-center text-gray-500 text-sm py-8">
                No required fields available
              </div>
            )}
            {draggedItem?.type === 'header' && dragOverSection === 'required' && (
              <div className="text-center text-red-600 text-sm py-4 border-2 border-dashed border-red-300 rounded-lg bg-red-50">
                Drop here to map to required field
              </div>
            )}
            {draggedItem?.type === 'field' && dragOverSection === 'required' && draggedItem.sourceSection !== 'required' && (
              <div className="text-center text-red-600 text-sm py-4 border-2 border-dashed border-red-300 rounded-lg bg-red-50">
                Drop here to make this field required
              </div>
            )}
          </div>
        </div>

        {/* Recommended Fields */}
        <div className="space-y-3">
          <h4 className="font-medium text-sm text-blue-600 flex items-center gap-2">
            <Info className="h-4 w-4" />
            Recommended Fields
          </h4>
          <div 
            className={cn(
              "space-y-2 min-h-[200px] p-3 border-2 border-dashed rounded-lg transition-colors",
              dragOverSection === 'recommended' 
                ? "border-blue-400 bg-blue-50" 
                : "border-blue-200"
            )}
            onDragOver={(e) => handleDragOver(e, 'recommended')}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, 'recommended')}
          >
            {getAllFields(localRecommendedFields).map((field, index) => renderFieldCard(field, false, `recommended-${field.name}-${index}`))}
            {getAllFields(localRecommendedFields).length === 0 && (
              <div className="text-center text-gray-500 text-sm py-8">
                No recommended fields available
              </div>
            )}
            {draggedItem?.type === 'header' && dragOverSection === 'recommended' && (
              <div className="text-center text-blue-600 text-sm py-4 border-2 border-dashed border-blue-300 rounded-lg bg-blue-50">
                Drop here to map to recommended field
              </div>
            )}
            {draggedItem?.type === 'field' && dragOverSection === 'recommended' && draggedItem.sourceSection !== 'recommended' && (
              <div className="text-center text-blue-600 text-sm py-4 border-2 border-dashed border-blue-300 rounded-lg bg-blue-50">
                Drop here to make this field recommended
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Validation Summary */}
      <div className="pt-4 border-t">
        <div className="mb-4">
          <h5 className="font-medium text-sm mb-2">Mapping Summary:</h5>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div className="bg-gray-50 border border-gray-200 rounded p-2">
              <span className="text-gray-700">📄 CSV Headers: {csvHeaders.length} available</span>
            </div>
            <div className="bg-green-50 border border-green-200 rounded p-2">
              <span className="text-green-700">✓ Required: {validation?.mappedRequiredFields.length}/{localRequiredFields.length} mapped</span>
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded p-2">
              <span className="text-blue-700">○ Recommended: {Object.values(mappedFields).filter(value => localRecommendedFields.some(f => f.name === value)).length}/{localRecommendedFields.length} mapped</span>
            </div>
          </div>
        </div>
        
        {!validation?.isValid && (
          <div className="bg-red-50 border border-red-200 rounded p-3 mb-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-red-600" />
              <p className="text-sm text-red-700">
                <strong>Missing required fields:</strong> {validation?.missingRequiredFields.map(f => f.label).join(', ')}
              </p>
            </div>
          </div>
        )}

        <Button
          onClick={onProcessLeads}
          className="w-full"
          disabled={!validation?.isValid || isProcessing}
        >
          {isProcessing ? (
            <>
              <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              Processing...
            </>
          ) : (
            'Process Leads'
          )}
        </Button>
      </div>
    </div>
  )
}
