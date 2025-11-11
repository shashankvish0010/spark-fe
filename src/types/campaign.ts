// Campaign and Sequencer Types for Database Operations

// New interface for the API response structure
export interface CampaignSequenceResponse {
  sequence: {
    id: string
    name: string
    sequence: CampaignStep[]
    createdAt: string
    updatedAt: string
  }
}

export interface CampaignStep {
  id: string
  stepId: string // Add stepId field that matches the id
  stepNumber: number
  type: 'trigger' | 'action' | 'linkedin' | 'send_inmail'
  category: 'trigger' | 'outreach'
  channel?: 'email' | 'linkedin' | 'sms'
  
  // Execution details
  executeAfter?: {
    stepId: string
    delay: number
    delayUnit: 'minutes' | 'hours' | 'days'
  }
  
  // NEW: Conditional execution for LinkedIn nodes
  conditions?: {
    yes?: {
      stepId: string
      delay?: number
      delayUnit?: 'minutes' | 'hours' | 'days'
    }
    no?: {
      stepId: string
      delay?: number
      delayUnit?: 'minutes' | 'hours' | 'days'
    }
  }
  
  // Content configuration
  content?: {
    subject?: string
    message?: string // HTML formatted message content
    messageId?: string // Reference to saved message in database
    messageType: 'custom' | 'ai_generated' | 'InMail'
    messageFormat?: 'html' | 'text' // Format of the message content
    aiPrompt?: string
  }
  
  // NEW: LinkedIn specific configuration
  linkedinAction?: {
    type: 'open_profile' | 'connection_request' | 'inmail' | 'linkedin_message' | 'connection_accepted' | 'connection_ignored' | 'inmail_credits_left'
    conditionText?: string // e.g., "Connection accepted?"
    hasCondition?: boolean
    messageType?: 'InMail' | 'Message'
  }
  
  // Trigger configuration
  trigger?: {
    event: string
    conditions?: Record<string, any>
  }
  
  // Add this field for sequence metadata from API response
  sequenceMetadata?: {
    name: string
    config: {
      timezone: string
      allowedHours: {
        start: string
        end: string
      }
      startTrigger: string
      allowWeekends: boolean
      maxExecutionTime: number
    }
    sequenceId: string
    description: string
  }
}

export interface CampaignPayload {
  // Campaign metadata
  id?: string
  name: string
  status: 'draft' | 'active' | 'paused' | 'completed'
  createdAt?: string
  updatedAt?: string
  
  // Campaign configuration
  config: {
    startTrigger: string // ID of the trigger step
    maxExecutionTime?: number // in days
    timezone?: string
    allowWeekends?: boolean
    allowedHours?: {
      start: string // "09:00"
      end: string   // "17:00"
    }
  }
  
  // Execution sequence
  steps: CampaignStep[]
  
  // Campaign statistics (for tracking)
  stats?: {
    totalLeads: number
    completedSequences: number
    activeSequences: number
    conversionRate: number
  }
}

// Campaign Execution State (for tracking individual lead progress)
export interface LeadSequenceState {
  id: string
  campaignId: string
  leadId: string
  currentStepId: string
  status: 'active' | 'completed' | 'paused' | 'failed'
  startedAt: string
  lastExecutedAt?: string
  nextExecutionAt?: string
  completedSteps: string[]
  pendingSteps: string[]
  variables: Record<string, any> // Lead-specific variables like {{first_name}}, etc.
}

// Visual Sequencer Types (for UI)
export interface Position {
  x: number
  y: number
}

export interface SequencerNode {
  id: string
  type: "trigger" | "action" | "linkedin" | "send_inmail"
  channel?: "email" | "linkedin" | "sms"
  position: Position
  data: {
    title: string
    description?: string
    subject?: string
    message?: string // HTML formatted message content
    messageId?: string
    messageType?: "custom" | "ai_generated" | "InMail"
    messageFormat?: "html" | "text" // Format of the message content
    aiPrompt?: string
    aiResponse?: string
    // LinkedIn specific fields
    linkedinAction?: 'open_profile' | 'connection_request' | 'inmail' | 'linkedin_message' | 'connection_accepted' | 'connection_ignored' | 'inmail_credits_left'
    hasCondition?: boolean
    conditionText?: string
    linkedinMessageType?: 'InMail' | 'Message'
  }
}

export interface Connection {
  id: string
  source: string
  target: string
  delay?: number
  delayUnit?: "minutes" | "hours" | "days"
  // For conditional connections
  condition?: "yes" | "no"
}

export interface VisualSequencer {
  id: string
  name: string
  description: string
  nodes: SequencerNode[]
  connections: Connection[]
  isActive: boolean
}

// API Response Types
export interface SaveCampaignResponse {
  success: boolean
  id?: string
  error?: string
}

// Campaign Execution Types
export interface CampaignExecution {
  id: string
  campaignId: string
  leadId: string
  status: 'pending' | 'running' | 'completed' | 'failed' | 'paused'
  currentStep: string
  startedAt: string
  scheduledFor?: string
  completedAt?: string
  errorMessage?: string
}

export interface CampaignMetrics {
  campaignId: string
  totalLeads: number
  activeExecutions: number
  completedExecutions: number
  failedExecutions: number
  conversionRate: number
  averageCompletionTime: number // in hours
  stepMetrics: {
    stepId: string
    totalExecutions: number
    successfulExecutions: number
    failedExecutions: number
    averageResponseTime?: number // for email/message steps
  }[]
}

// Database Schema Types (for backend integration)
export interface CampaignDBSchema {
  id: string
  name: string
  description: string
  status: CampaignPayload['status']
  payload: CampaignPayload
  userId: string
  teamId?: string
  createdAt: Date
  updatedAt: Date
  deletedAt?: Date
}

export interface LeadExecutionDBSchema {
  id: string
  campaignId: string
  leadId: string
  currentStepId: string
  status: LeadSequenceState['status']
  startedAt: Date
  lastExecutedAt?: Date
  nextExecutionAt?: Date
  completedSteps: string[]
  pendingSteps: string[]
  variables: Record<string, any>
  executionLog: {
    stepId: string
    executedAt: Date
    status: 'success' | 'failed' | 'skipped'
    response?: any
    errorMessage?: string
  }[]
  createdAt: Date
  updatedAt: Date
} 