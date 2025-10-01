import { 
  CampaignPayload, 
  CampaignStep, 
  VisualSequencer, 
  SequencerNode, 
  Connection,
  SaveCampaignResponse 
} from '@/types/campaign'

// Conversion Functions
export const convertVisualSequencerToPayload = (sequencer: VisualSequencer): CampaignPayload => {
  // Debug: Log the input sequencer
  console.log('🔍 convertVisualSequencerToPayload input:', sequencer)
  console.log('🔍 sequencer.name:', sequencer.name)
  
  // Sort nodes by their connections to create execution order
  const sortedSteps: CampaignStep[] = []
  const visitedNodes = new Set<string>()
  
  // Find trigger node
  const triggerNode = sequencer.nodes.find(node => node.type === 'trigger')
  if (!triggerNode) {
    throw new Error('Campaign must have a trigger node')
  }
  
  // Recursive function to build execution sequence
  const buildSequence = (nodeId: string, stepNumber: number = 1): void => {
    if (visitedNodes.has(nodeId)) return
    
    const node = sequencer.nodes.find(n => n.id === nodeId)
    if (!node) return
    
    visitedNodes.add(nodeId)
    
    // Find connections from this node
    const outgoingConnections = sequencer.connections.filter(c => c.source === nodeId)
    
    // Convert node to campaign step
    const step: CampaignStep = {
      id: node.id,
      stepId: node.id, // Add stepId field that matches the id
      stepNumber,
      type: node.type,
      category: getCategoryFromType(node.type, node.channel),
      channel: node.channel,
    }
    
    // Add execution dependency if there's an incoming connection
    const incomingConnection = sequencer.connections.find(c => c.target === nodeId)
    if (incomingConnection) {
      step.executeAfter = {
        stepId: incomingConnection.source,
        delay: incomingConnection.delay || 0,
        delayUnit: incomingConnection.delayUnit || 'minutes'
      }
    }
    
    // Configure step based on type
    switch (node.type) {
      case 'trigger':
        step.trigger = {
          event: node.data.title,
          conditions: {}
        }
        break
        
      case 'action':
        step.content = {
          subject: node.data.subject,
          message: node.data.message,
          messageId: node.data.messageId,
          messageType: node.data.messageType || 'custom',
          messageFormat: node.data.messageFormat || 'html', // Default to HTML format
          aiPrompt: node.data.aiPrompt
        }
        break
        
      case 'send_inmail':
        step.content = {
          subject: node.data.subject,
          message: node.data.message,
          messageId: node.data.messageId,
          messageType: 'InMail', // Fixed to InMail for send_inmail nodes
          messageFormat: node.data.messageFormat || 'html',
          aiPrompt: node.data.aiPrompt
        }
        break
        
      // Handle LinkedIn nodes (conditional actions)
      case 'linkedin':
        step.linkedinAction = {
          type: node.data.linkedinAction!,
          conditionText: node.data.conditionText,
          hasCondition: node.data.hasCondition,
          messageType: node.data.linkedinMessageType
        }
        
        // Add content if it's a message-type action
        if (['linkedin_message'].includes(node.data.linkedinAction!)) {
          step.content = {
            subject: node.data.subject,
            message: node.data.message,
            messageId: node.data.messageId,
            messageType: node.data.messageType || 'custom',
            messageFormat: node.data.messageFormat || 'html',
            aiPrompt: node.data.aiPrompt
          }
        }
        break
    }
    
    // NEW: Handle conditional connections for LinkedIn nodes
    if (node.type === 'linkedin' && node.data.hasCondition) {
      const yesConnection = sequencer.connections.find(c => 
        c.source === nodeId && c.condition === 'yes'
      )
      const noConnection = sequencer.connections.find(c => 
        c.source === nodeId && c.condition === 'no'
      )
      
      step.conditions = {}
      
      if (yesConnection) {
        step.conditions.yes = {
          stepId: yesConnection.target,
          delay: yesConnection.delay || 0,
          delayUnit: yesConnection.delayUnit || 'minutes'
        }
      }
      
      if (noConnection) {
        step.conditions.no = {
          stepId: noConnection.target,
          delay: noConnection.delay || 0,
          delayUnit: noConnection.delayUnit || 'minutes'
        }
      }
    }
    
    sortedSteps.push(step)
    
    // Process connected nodes (only non-conditional connections)
    outgoingConnections.forEach(connection => {
      if (!connection.condition) {
        buildSequence(connection.target, stepNumber + 1)
      }
    })
  }
  
  // Build the sequence starting from trigger
  buildSequence(triggerNode.id)
  
  // Process any remaining unvisited nodes (orphaned nodes)
  sequencer.nodes.forEach(node => {
    if (!visitedNodes.has(node.id)) {
      buildSequence(node.id, sortedSteps.length + 1)
    }
  })
  
  const payload = {
    name: sequencer.name,
    description: sequencer.description,
    status: (sequencer.isActive ? 'active' : 'draft') as 'active' | 'draft' | 'paused' | 'completed',
    config: {
      startTrigger: triggerNode.id,
      maxExecutionTime: 30, // 30 days default
      timezone: 'UTC',
      allowWeekends: false,
      allowedHours: {
        start: '09:00',
        end: '17:00'
      }
    },
    steps: sortedSteps
  }
  
  // Debug: Log the output payload
  console.log('🔍 convertVisualSequencerToPayload output:', payload)
  console.log('🔍 payload.name:', payload.name)
  
  return payload
}

export const getCategoryFromType = (type: string, channel?: string): CampaignStep['category'] => {
  switch (type) {
    case 'trigger': return 'trigger'
    case 'action': return 'outreach'
    case 'linkedin': return 'outreach'
    case 'send_inmail': return 'outreach'
    default: return 'outreach'
  }
}

// Function to convert payload back to visual sequencer (for editing)
export const convertPayloadToVisualSequencer = (payload: CampaignPayload): VisualSequencer => {
  const nodes: SequencerNode[] = []
  const connections: Connection[] = []
  
  // Convert steps back to nodes
  payload.steps.forEach((step, index) => {
    const node: SequencerNode = {
      id: step.id,
      type: step.type,
      channel: step.channel,
      position: { x: 100 + (index * 200), y: 100 }, // Basic positioning
      data: {
        title: getStepTitle(step),
        description: getStepDescription(step),
        subject: step.content?.subject,
        message: step.content?.message,
        messageId: step.content?.messageId,
        messageType: step.content?.messageType,
        messageFormat: step.content?.messageFormat,
        aiPrompt: step.content?.aiPrompt
      }
    }
    nodes.push(node)
    
    // Create connections based on executeAfter
    if (step.executeAfter) {
      connections.push({
        id: `conn_${step.executeAfter.stepId}_${step.id}`,
        source: step.executeAfter.stepId,
        target: step.id,
        delay: step.executeAfter.delay,
        delayUnit: step.executeAfter.delayUnit
      })
    }
  })
  
  return {
    id: payload.id || 'new',
    name: payload.name,
    description: '',
    nodes,
    connections,
    isActive: payload.status === 'active'
  }
}

export const getStepTitle = (step: CampaignStep): string => {
  switch (step.type) {
    case 'trigger': return step.trigger?.event || 'Trigger'
    case 'action': return `Send ${step.channel || 'Message'}`
    case 'send_inmail': return 'Send InMail'
    case 'linkedin': return step.linkedinAction?.type || 'LinkedIn Action'
    default: return 'Step'
  }
}

export const getStepDescription = (step: CampaignStep): string => {
  switch (step.type) {
    case 'trigger': return 'Campaign starting point'
    case 'action': return step.content?.subject || 'Send message'
    case 'send_inmail': return step.content?.subject || 'Send InMail message'
    case 'linkedin': return step.linkedinAction?.conditionText || 'LinkedIn action'
    default: return ''
  }
}

// API Functions
export const saveCampaignToDatabase = async (payload: CampaignPayload): Promise<SaveCampaignResponse> => {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'
    
    const response = await fetch(`${apiUrl}/api/v1/campaigns`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}` // Assuming JWT auth
      },
      body: JSON.stringify({
        ...payload,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      })
    })
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    
    const data = await response.json()
    return { success: true, id: data.id }
  } catch (error) {
    console.error('Error saving campaign:', error)
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

export const loadCampaignFromDatabase = async (campaignId: string): Promise<CampaignPayload | null> => {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'
    
    const response = await fetch(`${apiUrl}/api/v1/campaigns/${campaignId}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    })
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    
    return await response.json()
  } catch (error) {
    console.error('Error loading campaign:', error)
    return null
  }
}

export const updateCampaignInDatabase = async (campaignId: string, payload: Partial<CampaignPayload>): Promise<SaveCampaignResponse> => {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'
    
    const response = await fetch(`${apiUrl}/api/v1/campaigns/${campaignId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify({
        ...payload,
        updatedAt: new Date().toISOString()
      })
    })
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    
    const data = await response.json()
    return { success: true, id: data.id }
  } catch (error) {
    console.error('Error updating campaign:', error)
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

export const deleteCampaignFromDatabase = async (campaignId: string): Promise<SaveCampaignResponse> => {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'
    
    const response = await fetch(`${apiUrl}/api/v1/campaigns/${campaignId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    })
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    
    return { success: true }
  } catch (error) {
    console.error('Error deleting campaign:', error)
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

// Campaign validation functions
export const validateCampaignPayload = (payload: CampaignPayload): { isValid: boolean; errors: string[] } => {
  const errors: string[] = []
  
  // Check required fields
  if (!payload.name.trim()) {
    errors.push('Campaign name is required')
  }
  
  if (!payload.steps.length) {
    errors.push('Campaign must have at least one step')
  }
  
  // Check for trigger step
  const triggerSteps = payload.steps.filter(step => step.type === 'trigger')
  if (triggerSteps.length === 0) {
    errors.push('Campaign must have a trigger step')
  } else if (triggerSteps.length > 1) {
    errors.push('Campaign can only have one trigger step')
  }
  
  // Validate each step
  payload.steps.forEach((step, index) => {
    if (!step.id) {
      errors.push(`Step ${index + 1} is missing an ID`)
    }
    
    if (step.type === 'action') {
      if (!step.channel) {
        errors.push(`Action step "${step.id}" must have a channel`)
      }
      
      if (!step.content?.message) {
        errors.push(`Action step "${step.id}" must have a message`)
      }
      
      if (step.channel === 'email' && !step.content?.subject) {
        errors.push(`Email step "${step.id}" must have a subject`)
      }
    }
  })
  
  return {
    isValid: errors.length === 0,
    errors
  }
}

// Campaign execution utilities
export const getNextStepIds = (currentStepId: string, payload: CampaignPayload): string[] => {
  // Find steps that execute after this one
  return payload.steps
    .filter(step => step.executeAfter?.stepId === currentStepId)
    .map(step => step.id)
}

export const calculateNextExecutionTime = (step: CampaignStep): Date => {
  const now = new Date()
  
  if (step.executeAfter) {
    const { delay, delayUnit } = step.executeAfter
    
    switch (delayUnit) {
      case 'minutes':
        return new Date(now.getTime() + delay * 60 * 1000)
      case 'hours':
        return new Date(now.getTime() + delay * 60 * 60 * 1000)
      case 'days':
        return new Date(now.getTime() + delay * 24 * 60 * 60 * 1000)
      default:
        return now
    }
  }
  
  return now
} 