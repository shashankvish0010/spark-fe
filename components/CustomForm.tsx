"use client"

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { ModernProgressBar } from '@/components/ui/ModernProgressBar'
import { CheckCircle, ChevronLeft, ChevronRight, Send, X } from 'lucide-react'
import { useFormStore } from '@/src/stores/form-store'
import { useIcpQuestions, useSubmitIcpForm, useUpdateIcpSubmission } from '@/src/features/icp/hooks'
import { IcpQuestion } from '@/src/features/icp/calls'
import { FormQuestionResponse } from '@/src/types/form'
import { toast } from 'sonner'

interface CustomFormProps {
  campaignId?: string
  onFormComplete?: (response: any) => void
  onFormClose?: () => void
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  existingResponses?: any[] // For edit mode
  submissionId?: string // For edit mode
}

export function CustomForm({ 
  campaignId,
  onFormComplete, 
  onFormClose, 
  isOpen, 
  onOpenChange,
  existingResponses,
  submissionId
}: CustomFormProps) {
  const [isInitialized, setIsInitialized] = useState(false)
  const formRef = useRef<HTMLDivElement>(null)
  
  // Zustand store
  const {
    questions,
    answers,
    currentStep,
    isCompleted,
    isSubmitting,
    setQuestions,
    setAnswer,
    nextStep,
    previousStep,
    resetForm,
    setCompleted,
    setSubmitting,
    getCurrentQuestion,
    getProgress,
    isStepAnswered,
    isLastStep,
    getFormResponses
  } = useFormStore()

  // API hooks
  const { data: questionsData, isLoading: isLoadingQuestions } = useIcpQuestions(true)
  const submitFormMutation = useSubmitIcpForm()
  const updateSubmissionMutation = useUpdateIcpSubmission()

  // Initialize questions when data is loaded
  useEffect(() => {
    if (questionsData && !isInitialized) {
      setQuestions(questionsData)
      setIsInitialized(true)
      
      // If this is an edit session, load existing answers
      if (existingResponses && Array.isArray(existingResponses)) {
        const existingAnswers: Record<string, any> = {}
        existingResponses.forEach((resp: any) => {
          existingAnswers[resp.qId || resp.id] = resp.ans
        })
        
        // Set all answers at once
        Object.entries(existingAnswers).forEach(([questionId, answer]) => {
          setAnswer(questionId, answer)
        })
      }
    }
  }, [questionsData, isInitialized, setQuestions, existingResponses, setAnswer])

  // Reset form when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      resetForm()
      setIsInitialized(false)
    }
  }, [isOpen, resetForm])

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }

    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isOpen])

  const handleCloseForm = () => {
    onOpenChange(false)
    onFormClose?.()
  }

  const handleBackdropClick = (e: React.MouseEvent) => {
    // Prevent closing form when clicking outside to avoid losing form progress
    // Users should use the X button to explicitly close the form
    // if (e.target === e.currentTarget) {
    //   handleCloseForm()
    // }
  }

  const handleAnswerChange = (questionId: string, answer: string | number | boolean | Date) => {
    setAnswer(questionId, answer)
  }

  const handleNext = () => {
    const currentQuestion = getCurrentQuestion()
    if (currentQuestion && answers[currentQuestion.id] !== undefined) {
      if (isLastStep()) {
        handleSubmit()
      } else {
        nextStep()
      }
    }
  }

  const handlePrevious = () => {
    previousStep()
  }

  const handleSubmit = async () => {
    if (!campaignId) {
      toast.error('Campaign ID is required')
      return
    }

    try {
      setSubmitting(true)
      const responses = getFormResponses()
      
      if (isEditMode && submissionId) {
        // Update existing submission
        const updateResponse = await updateSubmissionMutation.mutateAsync({
          id: submissionId,
          data: {
            responses: responses as any
          }
        })
        
        setCompleted(true)
        toast.success('Form updated successfully!')
        
        // Call completion callback with updated data
        onFormComplete?.({
          submitted: true,
          timestamp: new Date().toISOString(),
          responses,
          isEdit: true,
          submissionId: submissionId,
          replyPrompt: updateResponse.data.replyPrompt,
          messagePrompt: updateResponse.data.messagePrompt
        })
      } else {
        // Create new submission
        const submitResponse = await submitFormMutation.mutateAsync({
          campaignId,
          responses: responses as any
        })

        setCompleted(true)
        toast.success('Form submitted successfully!')
        
        // Call completion callback with new submission data
        onFormComplete?.({
          submitted: true,
          timestamp: new Date().toISOString(),
          responses,
          isEdit: false,
          submissionId: submitResponse.data.id,
          replyPrompt: submitResponse.data.replyPrompt,
          messagePrompt: submitResponse.data.messagePrompt
        })
      }

      // Close form after a delay
      setTimeout(() => {
        handleCloseForm()
      }, 2000)
    } catch (error) {
      toast.error('Failed to submit form. Please try again.')
      console.error('Form submission error:', error)
    } finally {
      setSubmitting(false)
    }
  }

  const currentQuestion = getCurrentQuestion()
  const progress = getProgress()
  
  // Check if this is an edit session
  const isEditMode = !!(existingResponses && submissionId)

  if (!isOpen) return null

  return (
    <div 
      className="fixed inset-0 z-[9999] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={handleBackdropClick}
    >
      <motion.div 
        ref={formRef}
        className="bg-white rounded-3xl shadow-2xl flex flex-col overflow-hidden relative max-w-2xl w-full max-h-[90vh]"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-white flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
              <span className="text-primary-foreground font-semibold text-sm">
                {currentStep + 1}
              </span>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                {isEditMode ? 'Edit ICP Information' : 'ICP Information Form'}
              </h2>
              <p className="text-sm text-gray-500">
                {isEditMode ? 'Update your responses' : `${currentStep + 1} of ${questions.length} questions`}
              </p>
            </div>
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={handleCloseForm}
            className="rounded-full w-10 h-10 p-0 hover:bg-gray-100"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Progress Bar */}
        <div className="px-6 py-3 bg-gray-50">
          <ModernProgressBar
            value={progress}
            max={100}
            variant="primary"
            size="sm"
            showAnimation={true}
            showLabel={false}
            showPercentage={false}
            animated={true}
          />
        </div>

        {/* Form Content */}
        <div className="flex-1 overflow-hidden">
          {isLoadingQuestions ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : isCompleted ? (
            <motion.div 
              className="flex flex-col items-center justify-center h-64 p-6 text-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Thank you!
              </h3>
              <p className="text-gray-600">
                Your responses have been {isEditMode ? 'updated' : 'submitted'} successfully.
              </p>
            </motion.div>
          ) : currentQuestion ? (
            <AnimatePresence mode="wait">
              <motion.div
                key={currentQuestion.id}
                className="p-6"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
              >
                <QuestionRenderer
                  question={currentQuestion}
                  value={answers[currentQuestion.id]}
                  onChange={(value) => handleAnswerChange(currentQuestion.id, value)}
                  onNext={handleNext}
                />
              </motion.div>
            </AnimatePresence>
          ) : (
            <div className="flex items-center justify-center h-64">
              <p className="text-gray-500">No questions available</p>
            </div>
          )}
        </div>

        {/* Navigation Footer */}
        {!isCompleted && currentQuestion && (
          <div className="flex items-center justify-between p-6 border-t border-gray-100 bg-white flex-shrink-0">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentStep === 0}
              className="rounded-full px-6"
            >
              <ChevronLeft className="h-4 w-4 mr-2" />
              Previous
            </Button>

            <div className="flex gap-2">
              {questions.map((_, index) => (
                <button
                  key={index}
                  onClick={() => useFormStore.getState().setCurrentStep(index)}
                  className={`w-3 h-3 rounded-full transition-colors ${
                    index === currentStep
                      ? 'bg-primary'
                      : isStepAnswered(index)
                      ? 'bg-green-400'
                      : 'bg-gray-300'
                  }`}
                />
              ))}
            </div>

            <Button
              onClick={handleNext}
              disabled={!answers[currentQuestion.id] || isSubmitting}
              className="rounded-full px-6 bg-primary hover:bg-primary/90"
            >
              {isSubmitting ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : isLastStep() ? (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  {isEditMode ? 'Update' : 'Submit'}
                </>
              ) : (
                <>
                  Next
                  <ChevronRight className="h-4 w-4 ml-2" />
                </>
              )}
            </Button>
          </div>
        )}
      </motion.div>
    </div>
  )
}

// Question Renderer Component
interface QuestionRendererProps {
  question: IcpQuestion
  value: any
  onChange: (value: any) => void
  onNext: () => void
}

function QuestionRenderer({ question, value, onChange, onNext }: QuestionRendererProps) {
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && value !== undefined && value !== '') {
      onNext()
    }
  }

  switch (question.type) {
    case 'text':
      return (
        <div className="space-y-4">
          <motion.h3 
            className="text-2xl font-semibold text-gray-900"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            {question.question}
          </motion.h3>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Input
              value={value || ''}
              onChange={(e) => onChange(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your answer..."
              className="text-lg p-4 border-2 border-gray-200 rounded-xl focus:border-primary focus:ring-0"
              autoFocus
            />
          </motion.div>
        </div>
      )

    case 'number':
      return (
        <div className="space-y-4">
          <motion.h3 
            className="text-2xl font-semibold text-gray-900"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            {question.question}
          </motion.h3>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Input
              type="number"
              value={value || ''}
              onChange={(e) => onChange(Number(e.target.value))}
              onKeyPress={handleKeyPress}
              placeholder="Enter a number..."
              className="text-lg p-4 border-2 border-gray-200 rounded-xl focus:border-primary focus:ring-0"
              autoFocus
            />
          </motion.div>
        </div>
      )

    case 'date':
      return (
        <div className="space-y-4">
          <motion.h3 
            className="text-2xl font-semibold text-gray-900"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            {question.question}
          </motion.h3>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Input
              type="date"
              value={value ? new Date(value).toISOString().split('T')[0] : ''}
              onChange={(e) => onChange(new Date(e.target.value))}
              className="text-lg p-4 border-2 border-gray-200 rounded-xl focus:border-primary focus:ring-0"
            />
          </motion.div>
        </div>
      )

    case 'boolean':
      return (
        <div className="space-y-6">
          <motion.h3 
            className="text-2xl font-semibold text-gray-900"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            {question.question}
          </motion.h3>
          <motion.div
            className="flex gap-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Button
              variant={value === true ? "default" : "outline"}
              onClick={() => onChange(true)}
              className="flex-1 h-16 text-lg rounded-xl border-2 hover:border-primary"
            >
              Yes
            </Button>
            <Button
              variant={value === false ? "default" : "outline"}
              onClick={() => onChange(false)}
              className="flex-1 h-16 text-lg rounded-xl border-2 hover:border-primary"
            >
              No
            </Button>
          </motion.div>
        </div>
      )

    case 'multiple_choice':
      return (
        <div className="space-y-6">
          <motion.h3 
            className="text-2xl font-semibold text-gray-900"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            {question.question}
          </motion.h3>
          <motion.div
            className="space-y-3"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <RadioGroup
              value={value || ''}
              onValueChange={onChange}
              className="space-y-3"
            >
              {question.options?.map((option, index) => (
                <motion.div
                  key={option}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                >
                  <div className="flex items-center space-x-3 p-4 border-2 border-gray-200 rounded-xl hover:border-primary cursor-pointer transition-colors">
                    <RadioGroupItem value={option} id={option} />
                    <Label htmlFor={option} className="text-lg cursor-pointer flex-1">
                      {option}
                    </Label>
                  </div>
                </motion.div>
              ))}
            </RadioGroup>
          </motion.div>
        </div>
      )

    default:
      return (
        <div className="text-center text-gray-500">
          <p>Unsupported question type: {question.type}</p>
        </div>
      )
  }
} 