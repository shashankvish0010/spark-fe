"use client"

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { CheckCircle, ExternalLink, X } from 'lucide-react'

interface TypeformEmbedProps {
  formUrl: string
  onFormComplete?: (response: any) => void
  onFormClose?: () => void
  isOpen: boolean
  onOpenChange: (open: boolean) => void
}

export function TypeformEmbed({ 
  formUrl, 
  onFormComplete, 
  onFormClose, 
  isOpen, 
  onOpenChange 
}: TypeformEmbedProps) {
  const [isFormCompleted, setIsFormCompleted] = useState(false)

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

  const handleMarkComplete = () => {
    setIsFormCompleted(true)
    onOpenChange(false)
    // Mock response for now - in real implementation you'd get this from Typeform webhook
    const mockResponse = { submitted: true, timestamp: new Date().toISOString() }
    onFormComplete?.(mockResponse)
  }

  const handleBackdropClick = (e: React.MouseEvent) => {
    // Only close if clicking the backdrop itself, not the modal content
    if (e.target === e.currentTarget) {
      handleCloseForm()
    }
  }

  // Render the Typeform iframe modal
  if (isOpen) {
    return (
      <div 
        className="fixed inset-0 z-[9999] bg-black bg-opacity-50 flex items-center justify-center p-4"
        onClick={handleBackdropClick}
      >
        <div 
          className="bg-white rounded-2xl shadow-xl flex flex-col overflow-hidden relative"
          style={{ width: '90vw', height: '90vh', maxWidth: '1200px' }}
          onClick={(e) => e.stopPropagation()} // Prevent clicks inside modal from closing it
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b bg-white flex-shrink-0 z-10 relative">
            <h2 className="text-lg font-medium">ICP Information Form</h2>
            <div className="flex items-center gap-2">
              <Button 
                onClick={handleMarkComplete}
                size="sm"
                className="bg-green-600 hover:bg-green-700 rounded-lg"
              >
                Mark as Complete
              </Button>
              <Button variant="ghost" size="sm" onClick={handleCloseForm} className="rounded-lg">
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Typeform iframe */}
          <div className="flex-1 w-full relative">
            <iframe
              src={formUrl}
              width="100%"
              height="100%"
              frameBorder="0"
              style={{ 
                border: 'none',
                position: 'relative',
                zIndex: 1
              }}
              title="ICP Information Form"
              allow="camera; microphone; geolocation"
              sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox"
            />
          </div>
        </div>
      </div>
    )
  }

  // Don't render anything when not open
  return null
} 