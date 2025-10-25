import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { BriefPackState, BriefPackStepData } from '../types/brief-pack';

const initialStepData: BriefPackStepData = {
  status: 'not_started',
  lastUpdated: 0,
  hasChanges: false,
  responseData: undefined,
  formData: undefined,
};

const initialState = {
  briefPackId: null,
  name: '',
  description: '',
  currentStep: 'icp' as const,
  isEditMode: false,
  steps: {
    icp: { ...initialStepData },
    prompts: { ...initialStepData },
    simulator: { ...initialStepData },
  },
};

export const useBriefPackStore = create<BriefPackState>()(
  persist(
    (set, get) => ({
      ...initialState,

      setBriefPackId: (id: string) => {
        set({ briefPackId: id });
      },

      setBriefPackDetails: (name: string, description: string) => {
        set({ name, description });
      },

      setEditMode: (isEditMode: boolean) => {
        set({ isEditMode });
      },

      loadExistingBrief: (data) => {
        set({
          briefPackId: data.id,
          name: data.name,
          description: data.description,
          isEditMode: true,
          steps: {
            icp: {
              ...initialStepData,
              status: data.icpSubmissionId ? 'completed' : 'not_started',
              responseData: data.icpSubmissionId ? { submissionId: data.icpSubmissionId } : undefined,
            },
            prompts: {
              ...initialStepData,
              status: data.promptIds.length > 0 ? 'completed' : 'not_started',
              responseData: data.promptIds.length > 0 ? { promptIds: data.promptIds } : undefined,
            },
            simulator: { ...initialStepData },
          },
        });
      },

      setStepData: (step, data) => {
        set((state) => ({
          steps: {
            ...state.steps,
            [step]: {
              ...state.steps[step],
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
              ...state.steps[step],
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
              ...state.steps[step],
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
              ...state.steps[step],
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
              ...state.steps[step],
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
              ...state.steps[step],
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
        const stepOrder = ['icp', 'prompts', 'simulator'];
        const currentIndex = stepOrder.indexOf(state.currentStep);
        const targetIndex = stepOrder.indexOf(step);
        
        // Can navigate to previous steps or next step if current is completed
        if (targetIndex <= currentIndex) return true;
        if (targetIndex === currentIndex + 1) {
          return state.steps[state.currentStep].status === 'completed';
        }
        return false;
      },

      getStepStatus: (step) => {
        return get().steps[step].status;
      },

      isStepCompleted: (step) => {
        return get().steps[step].status === 'completed';
      },

      hasStepChanges: (step) => {
        return get().steps[step].hasChanges;
      },

      resetBriefPackCreation: () => {
        set({ ...initialState, isEditMode: false });
      },

      resetStep: (step) => {
        set((state) => ({
          steps: {
            ...state.steps,
            [step]: { ...initialStepData },
          },
        }));
      },
    }),
    {
      name: 'brief-pack-store',
      // Only persist essential data
      partialize: (state) => ({
        briefPackId: state.briefPackId,
        name: state.name,
        description: state.description,
        currentStep: state.currentStep,
        isEditMode: state.isEditMode,
        steps: Object.fromEntries(
          Object.entries(state.steps).map(([key, step]) => [
            key,
            {
              status: step.status,
              lastUpdated: step.lastUpdated,
              hasChanges: step.hasChanges,
              // Include formData for ICP step to persist submission data
              ...(key === 'icp' && step.formData ? { formData: step.formData } : {}),
              // Include responseData for all steps to persist API responses
              ...(step.responseData ? { responseData: step.responseData } : {}),
            }
          ])
        ),
      }),
    }
  )
);
