export interface Offer {
  id: string;
  name: string;
  description: string;
  icpSubmissionId: string | null;
  promptIds: string[];
  status: 'draft' | 'completed';
  createdAt: string;
  updatedAt: string;
}

export interface CreateOfferRequest {
  name: string;
  description: string;
}

export interface UpdateOfferRequest {
  name?: string;
  description?: string;
  icpSubmissionId?: string | null;
  promptIds?: string[];
  status?: 'draft' | 'completed';
}

export interface OfferStepData {
  status: 'not_started' | 'in_progress' | 'completed' | 'error';
  lastUpdated: number;
  hasChanges: boolean;
  responseData?: any;
  formData?: any;
}

export interface OfferState {
  // Offer metadata
  offerId: string | null;
  name: string;
  description: string;
  isEditMode: boolean;
  
  // Step data for each step
  steps: {
    icp: OfferStepData;
    prompts: OfferStepData;
    simulator: OfferStepData;
  };
  
  // Current step tracking
  currentStep: keyof OfferState['steps'];
  
  // Actions
  setOfferId: (id: string) => void;
  setOfferDetails: (name: string, description: string) => void;
  setEditMode: (isEditMode: boolean) => void;
  loadExistingOffer: (data: {
    id: string;
    name: string;
    description: string;
    icpSubmissionId: string | null;
    promptIds: string[];
  }) => void;
  
  // Step management
  setStepData: (step: keyof OfferState['steps'], data: Partial<OfferStepData>) => void;
  markStepCompleted: (step: keyof OfferState['steps'], responseData?: any) => void;
  markStepInProgress: (step: keyof OfferState['steps']) => void;
  markStepError: (step: keyof OfferState['steps'], error?: any) => void;
  
  // Form change tracking
  setFormData: (step: keyof OfferState['steps'], formData: any) => void;
  markStepChanged: (step: keyof OfferState['steps']) => void;
  
  // Navigation
  setCurrentStep: (step: keyof OfferState['steps']) => void;
  canNavigateToStep: (step: keyof OfferState['steps']) => boolean;
  
  // Utilities
  getStepStatus: (step: keyof OfferState['steps']) => 'not_started' | 'in_progress' | 'completed' | 'error';
  isStepCompleted: (step: keyof OfferState['steps']) => boolean;
  hasStepChanges: (step: keyof OfferState['steps']) => boolean;
  
  // Reset
  resetOfferCreation: () => void;
  resetStep: (step: keyof OfferState['steps']) => void;
}

// API Types
export interface GetOffersParams {
  page?: number;
  limit?: number;
}

export interface OfferPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface OffersResponse {
  success: boolean;
  data: {
    briefs: Offer[];
    pagination: OfferPagination;
  };
}

export interface OfferResponse {
  success: boolean;
  data: Offer;
}

// Legacy type aliases for backward compatibility during migration
export type BriefPack = Offer;
export type CreateBriefPackRequest = CreateOfferRequest;
export type UpdateBriefPackRequest = UpdateOfferRequest;
export type BriefPackStepData = OfferStepData;
export type BriefPackState = OfferState;
export type GetBriefsParams = GetOffersParams;
export type BriefPackPagination = OfferPagination;
export type BriefPacksResponse = OffersResponse;
export type BriefPackResponse = OfferResponse;

