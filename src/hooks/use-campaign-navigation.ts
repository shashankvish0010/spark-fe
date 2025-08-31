import { useRouter } from 'next/navigation';
import { useCampaignCreationStore } from '@/stores/campaign-creation-store';
import { CAMPAIGN_CREATION_STEPS } from '@/app/campaigns/create';

export const useCampaignNavigation = () => {
  const router = useRouter();
  const {
    currentStep,
    setCurrentStep,
    canNavigateToStep,
    isStepCompleted,
    hasStepChanges,
    campaignId,
  } = useCampaignCreationStore();

  // Get step order for navigation
  const stepOrder = ['create', 'channels', 'icp', 'uploadLead', 'configuration'] as const;
  
  // Get current step index
  const getCurrentStepIndex = () => {
    return stepOrder.indexOf(currentStep);
  };

  // Get next step
  const getNextStep = () => {
    const currentIndex = getCurrentStepIndex();
    if (currentIndex < stepOrder.length - 1) {
      return stepOrder[currentIndex + 1];
    }
    return null;
  };

  // Get previous step
  const getPreviousStep = () => {
    const currentIndex = getCurrentStepIndex();
    if (currentIndex > 0) {
      return stepOrder[currentIndex - 1];
    }
    return null;
  };

  // Navigate to specific step
  const navigateToStep = (step: typeof stepOrder[number]) => {
    if (!canNavigateToStep(step)) {
      console.warn(`Cannot navigate to step: ${step}`);
      return false;
    }

    setCurrentStep(step);
    
    if (step === 'create') {
      router.push('/campaigns/create');
    } else if (campaignId) {
      router.push(`/campaigns/create/${step}/${campaignId}`);
    }
    
    return true;
  };

  // Navigate to next step
  const navigateToNextStep = () => {
    const nextStep = getNextStep();
    if (nextStep) {
      return navigateToStep(nextStep);
    }
    return false;
  };

  // Navigate to previous step
  const navigateToPreviousStep = () => {
    const prevStep = getPreviousStep();
    if (prevStep) {
      return navigateToStep(prevStep);
    }
    return false;
  };

  // Smart navigation - determines if CTA should execute API or just navigate
  const shouldExecuteStepAction = (step: typeof stepOrder[number]) => {
    // If step is not completed, always execute action
    if (!isStepCompleted(step)) {
      return true;
    }
    
    // If step is completed but has changes, execute action
    if (hasStepChanges(step)) {
      return true;
    }
    
    // If step is completed and no changes, just navigate
    return false;
  };

  // Get step URL
  const getStepUrl = (step: typeof stepOrder[number]) => {
    if (step === 'create') {
      return '/campaigns/create';
    }
    if (campaignId) {
      return `/campaigns/create/${step}/${campaignId}`;
    }
    return '/campaigns/create';
  };

  // Get step info
  const getStepInfo = (step: typeof stepOrder[number]) => {
    return CAMPAIGN_CREATION_STEPS[step.toUpperCase() as keyof typeof CAMPAIGN_CREATION_STEPS];
  };

  // Check if user can proceed to next step
  const canProceedToNext = () => {
    return isStepCompleted(currentStep);
  };

  // Get progress percentage
  const getProgressPercentage = () => {
    const completedSteps = stepOrder.filter(step => isStepCompleted(step)).length;
    return (completedSteps / stepOrder.length) * 100;
  };

  return {
    // Current state
    currentStep,
    campaignId,
    
    // Navigation methods
    navigateToStep,
    navigateToNextStep,
    navigateToPreviousStep,
    
    // Step information
    getCurrentStepIndex,
    getNextStep,
    getPreviousStep,
    getStepUrl,
    getStepInfo,
    
    // Smart navigation logic
    shouldExecuteStepAction,
    canProceedToNext,
    canNavigateToStep,
    
    // Progress tracking
    getProgressPercentage,
    isStepCompleted,
    hasStepChanges,
    
    // Step order
    stepOrder,
  };
};
