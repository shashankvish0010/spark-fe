"use client"

import { CustomForm } from './CustomForm'

interface TypeformEmbedProps {
  formUrl: string
  campaignId?: string
  onFormComplete?: (response: any) => void
  onFormClose?: () => void
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  existingResponses?: any[] // For edit mode
  submissionId?: string // For edit mode
}

export function TypeformEmbed({ 
  formUrl,
  campaignId,
  onFormComplete, 
  onFormClose, 
  isOpen, 
  onOpenChange,
  existingResponses,
  submissionId
}: TypeformEmbedProps) {
  // Extract campaign ID from formUrl if not provided as prop
  const extractCampaignId = (url: string): string | undefined => {
    if (campaignId) return campaignId
    
    try {
      const urlObj = new URL(url)
      return urlObj.searchParams.get('campaignId') || undefined
    } catch {
      return undefined
    }
  }

  const extractedCampaignId = extractCampaignId(formUrl)

  return (
    <CustomForm
      campaignId={extractedCampaignId}
      onFormComplete={onFormComplete}
      onFormClose={onFormClose}
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      existingResponses={existingResponses}
      submissionId={submissionId}
    />
  )
} 