"use client"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { 
  Save, 
  CheckCircle, 
  AlertCircle, 
  Loader2,
  Info,
  Lightbulb
} from "lucide-react"
import { cn } from "@/lib/utils"
import { AddVariableModal } from "@/components/modals/AddVariableModal"

interface PromptEditorProps {
  label: string;
  description: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  onSave: (value: string, variables: string[]) => Promise<void>;
  isLoading?: boolean;
  isSaved?: boolean;
  error?: string;
  maxLength?: number;
  variables?: string[];
  className?: string;
}

export default function PromptEditor({
  label,
  description,
  placeholder,
  value,
  onChange,
  onSave,
  isLoading = false,
  isSaved = false,
  error,
  maxLength = 8000,
  variables: initialVariables = [],
  className
}: PromptEditorProps) {
  const [showVariables, setShowVariables] = useState(false)
  const [variables, setVariables] = useState(initialVariables)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const handleSave = async () => {
    if (!value.trim()) return
    try {
      await onSave(value, variables)
    } catch (err) {
      console.error('Failed to save prompt:', err)
    }
  }

  const handleInsertVariable = (variable: string) => {
    const textarea = textareaRef.current
    if (!textarea) return

    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const text = textarea.value
    const newText = `${text.substring(0, start)}{{${variable}}}${text.substring(end)}`

    onChange(newText)

    // Move cursor to after the inserted variable
    setTimeout(() => {
      textarea.focus({ preventScroll: true })
      const newCursorPosition = start + `{{${variable}}}`.length
      textarea.setSelectionRange(newCursorPosition, newCursorPosition)
    }, 0)
  }

  const characterCount = value.length
  const isOverLimit = characterCount > maxLength
  const isNearLimit = characterCount > maxLength * 0.9

  return (
    <Card className={cn("w-full", className)}>
      <CardHeader className="p-4 pb-4">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              {label}
              {isSaved && (
                <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Saved
                </Badge>
              )}
            </CardTitle>
            <p className="text-sm text-gray-600 mt-1">
              {description}
            </p>
          </div>
          
          <AddVariableModal variables={variables} onSave={setVariables}>
            <Button
              variant="outline"
              size="sm"
              className="text-yellow-600 hover:text-yellow-700 border-yellow-200 hover:border-yellow-300"
            >
              <Lightbulb className="h-4 w-4 mr-1" />
              Add Variables
            </Button>
          </AddVariableModal>
        </div>
      </CardHeader>

      <CardContent className="p-4 space-y-4">
        {/* Variables display */}
        {variables.length > 0 && (
          <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Info className="h-4 w-4 text-yellow-600" />
              <span className="text-sm font-medium text-yellow-900">Available Variables</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {variables.map((variable) => (
                <Badge
                  key={variable}
                  variant="secondary"
                  className="cursor-pointer hover:bg-yellow-100 text-yellow-800"
                  onClick={() => handleInsertVariable(variable)}
                >
                  {variable}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Textarea */}
        <div className="space-y-1">
          <Label htmlFor="prompt-textarea" className="text-sm font-medium">
            Prompt Content
          </Label>
          <Textarea
            ref={textareaRef}
            id="prompt-textarea"
            placeholder={placeholder}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={cn(
              "min-h-[400px] resize-none text-sm leading-relaxed",
              isOverLimit && "border-red-300 focus:border-red-500",
              isNearLimit && !isOverLimit && "border-yellow-300 focus:border-yellow-500"
            )}
            maxLength={maxLength}
          />
          
          {/* Character count and error */}
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <span className={cn(
                "text-xs",
                isOverLimit ? "text-red-600" : isNearLimit ? "text-yellow-600" : "text-gray-500"
              )}>
                {characterCount} / {maxLength} characters
              </span>
              {isOverLimit && (
                <span className="text-xs text-red-600 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  Over limit
                </span>
              )}
            </div>
            
            {error && (
              <span className="text-xs text-red-600 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                {error}
              </span>
            )}
          </div>
        </div>

        {/* Save button */}
        <div className="flex justify-end">
          <Button
            onClick={handleSave}
            disabled={isLoading || !value.trim() || isOverLimit}
            className="min-w-[120px] bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white shadow-sm disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                {isSaved ? 'Updating...' : 'Saving...'}
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                {isSaved ? 'Update Prompt' : 'Save Prompt'}
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
