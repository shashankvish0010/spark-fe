// Campaign and Sequencer Types for Database Operations

export interface CampaignStep {
  id: string
  stepNumber: number
  type: 'trigger' | 'action' | 'condition' | 'delay'
  category: 'trigger' | 'outreach' | 'condition' | 'delay'
  channel?: 'email' | 'linkedin' | 'sms'
  
  // Execution details
  executeAfter?: {
    stepId: string
    delay: number
    delayUnit: 'minutes' | 'hours' | 'days'
  }
  
  // Content configuration
  content?: {
    subject?: string
    message?: string // HTML formatted message content
    messageId?: string // Reference to saved message in database
    messageType: 'custom' | 'ai_generated'
    messageFormat?: 'html' | 'text' // Format of the message content
    aiPrompt?: string
  }
  
  // Condition configuration
  condition?: {
    type: 'email_opened' | 'email_clicked' | 'replied' | 'no_response'
    truePath?: string[]  // Array of step IDs to execute if condition is true
    falsePath?: string[] // Array of step IDs to execute if condition is false
    timeout?: {
      delay: number
      delayUnit: 'minutes' | 'hours' | 'days'
      defaultPath: 'true' | 'false'
    }
  }
  
  // Delay configuration
  delay?: {
    duration: number
    unit: 'minutes' | 'hours' | 'days'
  }
  
  // Trigger configuration
  trigger?: {
    event: string
    conditions?: Record<string, any>
  }
}

export interface CampaignPayload {
  // Campaign metadata
  id?: string
  name: string
  description: string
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
  type: "trigger" | "action" | "condition" | "delay"
  channel?: "email" | "linkedin" | "sms"
  position: Position
  data: {
    title: string
    description?: string
    subject?: string
    message?: string // HTML formatted message content
    messageId?: string
    messageType?: "custom" | "ai_generated"
    messageFormat?: "html" | "text" // Format of the message content
    aiPrompt?: string
    aiResponse?: string
    delay?: number
    delayUnit?: "minutes" | "hours" | "days"
    condition?: string
  }
}

export interface Connection {
  id: string
  source: string
  target: string
  delay?: number
  delayUnit?: "minutes" | "hours" | "days"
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