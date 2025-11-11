"use client"

import { useState, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { 
  Save, 
  CheckCircle2, 
  AlertCircle, 
  Loader2,
  Sparkles,
  Zap
} from "lucide-react"
import { cn } from "@/lib/utils"
import { AddVariableModal } from "@/components/modals/AddVariableModal"

interface ModernPromptEditorProps {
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

export default function ModernPromptEditor({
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
}: ModernPromptEditorProps) {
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
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={cn(
        "relative rounded-2xl border-2 bg-gradient-to-br from-white to-gray-50 shadow-lg overflow-hidden",
        className
      )}
    >
      {/* Header with gradient */}
      <div className="relative p-6 pb-4 bg-primary/5 border-b-2 border-primary/10">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="h-5 w-5 text-primary" />
              <h3 className="text-xl font-bold text-gray-900">
                {label}
              </h3>
              <AnimatePresence mode="wait">
                {isSaved && (
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Badge 
                      variant="outline" 
                      className="bg-green-50 text-green-700 border-green-200 shadow-sm"
                    >
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      Saved
                    </Badge>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <p className="text-sm text-gray-600 leading-relaxed">
              {description}
            </p>
          </div>
          
          <AddVariableModal variables={variables} onSave={setVariables}>
            <Button
              variant="outline"
              size="sm"
              className="flex-shrink-0 rounded-xl border-2 border-primary/20 bg-white hover:bg-primary/5 hover:border-primary/30 text-primary shadow-sm"
            >
              <Zap className="h-4 w-4 mr-2" />
              Add Variables
            </Button>
          </AddVariableModal>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Variables display */}
        <AnimatePresence>
          {variables.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="p-5 bg-primary/5 border-2 border-primary/20 rounded-xl overflow-hidden"
            >
              <div className="flex items-center gap-2 mb-3">
                <Zap className="h-4 w-4 text-primary" />
                <span className="text-sm font-semibold text-primary">
                  Available Variables
                </span>
                <Badge variant="secondary" className="text-xs">
                  {variables.length}
                </Badge>
              </div>
              <div className="flex flex-wrap gap-2">
                {variables.map((variable, index) => (
                  <motion.div
                    key={variable}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Badge
                      variant="secondary"
                      className="cursor-pointer hover:bg-primary/20 hover:text-primary text-primary bg-primary/10 border border-primary/20 transition-all duration-200 hover:scale-105 active:scale-95"
                      onClick={() => handleInsertVariable(variable)}
                    >
                      {variable}
                    </Badge>
                  </motion.div>
                ))}
              </div>
              <p className="text-xs text-primary mt-2">
                Click any variable to insert it into your prompt
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Textarea */}
        <div className="space-y-3">
          <Label htmlFor="prompt-textarea" className="text-sm font-semibold text-gray-700">
            Prompt Content
          </Label>
          <div className="relative">
            <Textarea
              ref={textareaRef}
              id="prompt-textarea"
              placeholder={placeholder}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              className={cn(
                "min-h-[450px] resize-none text-base leading-relaxed rounded-xl border-2 transition-all duration-200",
                "focus:ring-2 focus:ring-offset-2",
                isOverLimit && "border-red-300 focus:border-red-500 focus:ring-red-200",
                isNearLimit && !isOverLimit && "border-primary/30 focus:border-primary/50 focus:ring-primary/20",
                !isNearLimit && !isOverLimit && "border-gray-200 focus:border-primary/40 focus:ring-primary/10"
              )}
              maxLength={maxLength}
            />
            
            {/* Floating character count */}
            <div className="absolute bottom-3 right-3 flex items-center gap-2">
              {isOverLimit && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="flex items-center gap-1 px-2 py-1 rounded-lg bg-red-100 text-red-700 text-xs font-medium"
                >
                  <AlertCircle className="h-3 w-3" />
                  Over limit
                </motion.div>
              )}
              <span className={cn(
                "px-3 py-1 rounded-lg text-xs font-medium shadow-sm backdrop-blur-sm",
                isOverLimit ? "bg-red-100/90 text-red-700" : 
                isNearLimit ? "bg-primary/10 text-primary" : 
                "bg-gray-100/90 text-gray-600"
              )}>
                {characterCount.toLocaleString()} / {maxLength.toLocaleString()}
              </span>
            </div>
          </div>
          
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2 text-sm text-red-600"
            >
              <AlertCircle className="h-4 w-4" />
              {error}
            </motion.div>
          )}
        </div>

        {/* Save button */}
        <div className="flex justify-end">
          <Button
            onClick={handleSave}
            disabled={isLoading || !value.trim() || isOverLimit}
            size="lg"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                {isSaved ? 'Updating...' : 'Saving...'}
              </>
            ) : (
              <>
                <Save className="h-5 w-5 mr-2" />
                {isSaved ? 'Update Prompt' : 'Save Prompt'}
              </>
            )}
          </Button>
        </div>
      </div>
    </motion.div>
  )
}

