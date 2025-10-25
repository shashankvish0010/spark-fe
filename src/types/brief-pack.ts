export interface BriefPack {
  id: string;
  name: string;
  description: string;
  icpSubmissionId: string | null;
  promptIds: string[];
  status: 'draft' | 'completed';
  createdAt: string;
  updatedAt: string;
}

export interface CreateBriefPackRequest {
  name: string;
  description: string;
}

export interface UpdateBriefPackRequest {
  name?: string;
  description?: string;
  icpSubmissionId?: string | null;
  promptIds?: string[];
  status?: 'draft' | 'completed';
}

export interface BriefPackStepData {
  status: 'not_started' | 'in_progress' | 'completed' | 'error';
  lastUpdated: number;
  hasChanges: boolean;
  responseData?: any;
  formData?: any;
}

export interface BriefPackState {
  // Brief Pack metadata
  briefPackId: string | null;
  name: string;
  description: string;
  isEditMode: boolean;
  
  // Step data for each step
  steps: {
    icp: BriefPackStepData;
    prompts: BriefPackStepData;
    simulator: BriefPackStepData;
  };
  
  // Current step tracking
  currentStep: keyof BriefPackState['steps'];
  
  // Actions
  setBriefPackId: (id: string) => void;
  setBriefPackDetails: (name: string, description: string) => void;
  setEditMode: (isEditMode: boolean) => void;
  loadExistingBrief: (data: {
    id: string;
    name: string;
    description: string;
    icpSubmissionId: string | null;
    promptIds: string[];
  }) => void;
  
  // Step management
  setStepData: (step: keyof BriefPackState['steps'], data: Partial<BriefPackStepData>) => void;
  markStepCompleted: (step: keyof BriefPackState['steps'], responseData?: any) => void;
  markStepInProgress: (step: keyof BriefPackState['steps']) => void;
  markStepError: (step: keyof BriefPackState['steps'], error?: any) => void;
  
  // Form change tracking
  setFormData: (step: keyof BriefPackState['steps'], formData: any) => void;
  markStepChanged: (step: keyof BriefPackState['steps']) => void;
  
  // Navigation
  setCurrentStep: (step: keyof BriefPackState['steps']) => void;
  canNavigateToStep: (step: keyof BriefPackState['steps']) => boolean;
  
  // Utilities
  getStepStatus: (step: keyof BriefPackState['steps']) => 'not_started' | 'in_progress' | 'completed' | 'error';
  isStepCompleted: (step: keyof BriefPackState['steps']) => boolean;
  hasStepChanges: (step: keyof BriefPackState['steps']) => boolean;
  
  // Reset
  resetBriefPackCreation: () => void;
  resetStep: (step: keyof BriefPackState['steps']) => void;
}

// API Types
export interface GetBriefsParams {
  page?: number;
  limit?: number;
}

export interface BriefPackPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface BriefPacksResponse {
  success: boolean;
  data: {
    briefs: BriefPack[];
    pagination: BriefPackPagination;
  };
}

export interface BriefPackResponse {
  success: boolean;
  data: BriefPack;
}
