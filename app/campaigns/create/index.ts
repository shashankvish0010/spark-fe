// Campaign Creation Flow Index
// This file provides a centralized way to manage the campaign creation flow

export const CAMPAIGN_CREATION_STEPS = {
  CREATE: {
    path: '/campaigns/create',
    title: 'Create Campaign',
    description: 'Start your campaign setup',
    step: 0,
    progress: 0
  },
  CHANNELS: {
    path: '/campaigns/create/channels',
    title: 'Connect Channels',
    description: 'Connect your outreach channels',
    step: 1,
    progress: 25
  },
  ICP: {
    path: '/campaigns/create/icp',
    title: 'Define ICP',
    description: 'Set your ideal customer profile',
    step: 2,
    progress: 50
  },
  UPLOAD_LEAD: {
    path: '/campaigns/create/upload-lead',
    title: 'Upload Leads',
    description: 'Upload your lead list and select sequencer',
    step: 3,
    progress: 75
  },
  CONFIGURATION: {
    path: '/campaigns/create/configuration',
    title: 'Configure Settings',
    description: 'Set campaign parameters and launch',
    step: 4,
    progress: 100
  }
} as const

export const getStepByCampaignId = (campaignId: string) => {
  return {
    CREATE: `/campaigns/create`,
    CHANNELS: `/campaigns/create/channels/${campaignId}`,
    ICP: `/campaigns/create/icp/${campaignId}`,
    UPLOAD_LEAD: `/campaigns/create/upload-lead/${campaignId}`,
    CONFIGURATION: `/campaigns/create/configuration/${campaignId}`
  }
}

export const getStepProgress = (step: number) => {
  return Object.values(CAMPAIGN_CREATION_STEPS).find(s => s.step === step)?.progress || 0
}

export const getStepInfo = (step: number) => {
  return Object.values(CAMPAIGN_CREATION_STEPS).find(s => s.step === step)
}

export const getNextStep = (currentStep: number, campaignId?: string) => {
  const steps = Object.values(CAMPAIGN_CREATION_STEPS)
  const nextStep = steps.find(s => s.step === currentStep + 1)
  
  if (!nextStep || !campaignId) return null
  
  return getStepByCampaignId(campaignId)[nextStep.path.split('/').pop()?.toUpperCase() as keyof ReturnType<typeof getStepByCampaignId>]
}

export const getPreviousStep = (currentStep: number, campaignId?: string) => {
  const steps = Object.values(CAMPAIGN_CREATION_STEPS)
  const prevStep = steps.find(s => s.step === currentStep - 1)
  
  if (!prevStep || !campaignId) return null
  
  return getStepByCampaignId(campaignId)[prevStep.path.split('/').pop()?.toUpperCase() as keyof ReturnType<typeof getStepByCampaignId>]
} 