import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Step completion status
export type StepStatus = 'not_started' | 'in_progress' | 'completed' | 'error';

// Campaign creation step data
export interface CampaignStepData {
  status: StepStatus;
  lastUpdated: number;
  hasChanges: boolean;
  responseData?: any;
  formData?: any;
}

// Upload lead specific data structure
export interface UploadLeadData {
  uploadedFile?: {
    name: string;
    size: number;
    type: string;
  };
  csvData?: string[][];
  columnMapping?: Record<string, string>;
  uploadStep?: number;
  uploadResults?: any;
  validationResult?: any;
  selectedSequencer?: any;
  isUploadComplete?: boolean;
  csvDataSaved?: boolean;
  jobId?: string | null;
  selectedOffer?: any;
  variableMapping?: Record<string, string>;
  
  // NEW: Track sequencer creation flow
  sequencerCreationFlow?: {
    isNewSequencer: boolean;
    sequencerId?: string;
    sequencerData?: any;
    returnToSequencer?: boolean;
  };
}

// Campaign creation state
export interface CampaignCreationState {
  // Campaign metadata
  campaignId: string | null;
  campaignName: string;
  campaignDescription: string;
  
  // Step data for each step
  steps: {
    create: CampaignStepData;
    channels: CampaignStepData;
    uploadLead: CampaignStepData;
    configuration: CampaignStepData;
  };
  
  // Current step tracking
  currentStep: keyof CampaignCreationState['steps'];
  
  // Actions
  setCampaignId: (id: string) => void;
  setCampaignDetails: (name: string, description: string) => void;
  
  // Step management
  setStepData: (step: keyof CampaignCreationState['steps'], data: Partial<CampaignStepData>) => void;
  markStepCompleted: (step: keyof CampaignCreationState['steps'], responseData?: any) => void;
  markStepInProgress: (step: keyof CampaignCreationState['steps']) => void;
  markStepError: (step: keyof CampaignCreationState['steps'], error?: any) => void;
  
  // Form change tracking
  setFormData: (step: keyof CampaignCreationState['steps'], formData: any) => void;
  markStepChanged: (step: keyof CampaignCreationState['steps']) => void;
  
  // Navigation
  setCurrentStep: (step: keyof CampaignCreationState['steps']) => void;
  canNavigateToStep: (step: keyof CampaignCreationState['steps']) => boolean;
  
  // Utilities
  getStepStatus: (step: keyof CampaignCreationState['steps']) => StepStatus;
  isStepCompleted: (step: keyof CampaignCreationState['steps']) => boolean;
  hasStepChanges: (step: keyof CampaignCreationState['steps']) => boolean;
  
  // Reset
  resetCampaignCreation: () => void;
  resetStep: (step: keyof CampaignCreationState['steps']) => void;
  
  // Upload lead specific methods
  setUploadLeadData: (data: Partial<UploadLeadData>) => void;
  getUploadLeadData: () => UploadLeadData | null;
  clearUploadLeadData: () => void;

  // NEW: Handle sequencer creation flow
  setSequencerCreationFlow: (flowData: {
    isNewSequencer: boolean;
    sequencerId?: string;
    sequencerData?: any;
    returnToSequencer?: boolean;
  }) => void;

  // NEW: Smart navigation for sequencer flow
  getSequencerNavigationPath: () => {
    shouldReturnToSequencer: boolean;
    path: string;
    sequencerData?: any;
  } | null;

  // NEW: Smart campaign creation that auto-resets previous data
  startNewCampaign: () => void;
}

const initialStepData: CampaignStepData = {
  status: 'not_started',
  lastUpdated: 0,
  hasChanges: false,
  responseData: undefined,
  formData: undefined,
};

const initialState = {
  campaignId: null,
  campaignName: '',
  campaignDescription: '',
  currentStep: 'create' as const,
  steps: {
    create: { ...initialStepData },
    channels: { ...initialStepData },
    uploadLead: { ...initialStepData },
    configuration: { ...initialStepData },
  },
};

export const useCampaignCreationStore = create<CampaignCreationState>()(
  persist(
    (set, get) => ({
      ...initialState,

      setCampaignId: (id: string) => {
        set({ campaignId: id });
      },

      setCampaignDetails: (name: string, description: string) => {
        set({ campaignName: name, campaignDescription: description });
      },

      setStepData: (step, data) => {
        set((state) => ({
          steps: {
            ...state.steps,
            [step]: {
              ...(state.steps[step] || initialStepData),
              ...data,
              lastUpdated: Date.now(),
            },
          },
        }));
      },

      markStepCompleted: (step, responseData) => {
        set((state) => ({
          steps: {
            ...state.steps,
            [step]: {
              ...(state.steps[step] || initialStepData),
              status: 'completed',
              responseData,
              hasChanges: false,
              lastUpdated: Date.now(),
            },
          },
        }));
      },

      markStepInProgress: (step) => {
        set((state) => ({
          steps: {
            ...state.steps,
            [step]: {
              ...(state.steps[step] || initialStepData),
              status: 'in_progress',
              lastUpdated: Date.now(),
            },
          },
        }));
      },

      markStepError: (step, error) => {
        set((state) => ({
          steps: {
            ...state.steps,
            [step]: {
              ...(state.steps[step] || initialStepData),
              status: 'error',
              lastUpdated: Date.now(),
            },
          },
        }));
      },

      setFormData: (step, formData) => {
        set((state) => ({
          steps: {
            ...state.steps,
            [step]: {
              ...(state.steps[step] || initialStepData),
              formData,
              lastUpdated: Date.now(),
            },
          },
        }));
      },

      markStepChanged: (step) => {
        set((state) => ({
          steps: {
            ...state.steps,
            [step]: {
              ...(state.steps[step] || initialStepData),
              hasChanges: true,
              lastUpdated: Date.now(),
            },
          },
        }));
      },

      setCurrentStep: (step) => {
        set({ currentStep: step });
      },

      canNavigateToStep: (step) => {
        const state = get();
        const stepOrder = ['create', 'channels', 'uploadLead', 'configuration'];
        const currentIndex = stepOrder.indexOf(state.currentStep);
        const targetIndex = stepOrder.indexOf(step);
        
        // Can navigate to previous steps or next step if current is completed
        if (targetIndex <= currentIndex) return true;
        if (targetIndex === currentIndex + 1) {
          const currentStepData = state.steps[state.currentStep];
          if (!currentStepData) return false;
          return currentStepData.status === 'completed';
        }
        return false;
      },

      getStepStatus: (step) => {
        const stepData = get().steps[step];
        if (!stepData) {
          return 'not_started' as StepStatus;
        }
        return stepData.status;
      },

      isStepCompleted: (step) => {
        const stepData = get().steps[step];
        if (!stepData) {
          return false;
        }
        return stepData.status === 'completed';
      },

      hasStepChanges: (step) => {
        const stepData = get().steps[step];
        if (!stepData) {
          return false;
        }
        return stepData.hasChanges;
      },

      resetCampaignCreation: () => {
        set(initialState);
      },

      resetStep: (step) => {
        set((state) => ({
          steps: {
            ...state.steps,
            [step]: { ...initialStepData },
          },
        }));
      },

      // Upload lead specific methods
      setUploadLeadData: (data) => {
        set((state) => ({
          steps: {
            ...state.steps,
            uploadLead: {
              ...(state.steps.uploadLead || initialStepData),
              formData: {
                ...(state.steps.uploadLead?.formData || {}),
                ...data,
              },
              lastUpdated: Date.now(),
            },
          },
        }));
      },

      getUploadLeadData: () => {
        const state = get();
        if (!state.steps.uploadLead) {
          return null;
        }
        return state.steps.uploadLead.formData as UploadLeadData || null;
      },

      clearUploadLeadData: () => {
        set((state) => ({
          steps: {
            ...state.steps,
            uploadLead: {
              ...(state.steps.uploadLead || initialStepData),
              formData: undefined,
              lastUpdated: Date.now(),
            },
          },
        }));
      },

      // NEW: Handle sequencer creation flow
      setSequencerCreationFlow: (flowData: {
        isNewSequencer: boolean;
        sequencerId?: string;
        sequencerData?: any;
        returnToSequencer?: boolean;
      }) => {
        set((state) => ({
          steps: {
            ...state.steps,
            uploadLead: {
              ...(state.steps.uploadLead || initialStepData),
              formData: {
                ...(state.steps.uploadLead?.formData || {}),
                sequencerCreationFlow: flowData,
              },
              lastUpdated: Date.now(),
            },
          },
        }));
      },

      // NEW: Smart navigation for sequencer flow
      getSequencerNavigationPath: () => {
        const state = get();
        if (!state.steps.uploadLead) {
          return null;
        }
        const uploadLeadData = state.steps.uploadLead.formData as UploadLeadData;
        
        if (uploadLeadData?.sequencerCreationFlow?.isNewSequencer) {
          // User created a new sequencer, return to sequencer page
          return {
            shouldReturnToSequencer: true,
            path: `/sequencer?campaignId=${state.campaignId}`,
            sequencerData: uploadLeadData.sequencerCreationFlow.sequencerData,
          };
        } else {
          // User selected existing sequencer, return to uploadLead step
          return {
            shouldReturnToSequencer: false,
            path: `/campaigns/create/uploadLead/${state.campaignId}`,
          };
        }
      },

      // NEW: Smart campaign creation that auto-resets previous data
      startNewCampaign: () => {
        // Clear all previous campaign data
        set(initialState);
        // Clear localStorage for this store
        localStorage.removeItem('campaign-creation-store');
        // Clear other related stores from localStorage
        localStorage.removeItem('csv-requirements-store');
        localStorage.removeItem('clustering-store');
        localStorage.removeItem('sequencer-store');
        
        // Force clear related stores by directly accessing their localStorage keys
        // This ensures the stores are cleared without causing re-render loops
        if (typeof window !== 'undefined') {
          // Clear all Zustand persisted stores that might be related
          const keysToRemove = [];
          for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && (key.includes('csv-requirements') || key.includes('clustering') || key.includes('campaign') || key.includes('sequencer'))) {
              keysToRemove.push(key);
            }
          }
          keysToRemove.forEach(key => localStorage.removeItem(key));
        }
        
        console.log('🔄 Started new campaign, cleared all previous data');
      },
    }),
    {
      name: 'campaign-creation-store',
      // Only persist essential data, not sensitive response data
      partialize: (state) => ({
        campaignId: state.campaignId,
        campaignName: state.campaignName,
        campaignDescription: state.campaignDescription,
        currentStep: state.currentStep,
        steps: Object.fromEntries(
          Object.entries(state.steps).map(([key, step]) => [
            key,
            {
              status: step.status,
              lastUpdated: step.lastUpdated,
              hasChanges: step.hasChanges,
            }
          ])
        ),
      }),
    }
  )
);
