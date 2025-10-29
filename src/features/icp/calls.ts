import { apiClient, API_ENDPOINTS } from '@/lib/api';

// Types and Interfaces
export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export type IcpQuestionType = 'text' | 'number' | 'date' | 'boolean' | 'multiple_choice';

export interface IcpQuestion {
  id: string;
  question: string;
  type: IcpQuestionType;
  options: string[] | null;
  isActive: boolean;
  orderIndex: number;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy: User;
}

export interface IcpQuestionResponse {
  id: string;
  qId: string;
  ans: string | number | boolean | Date;
}

export interface IcpFormResponse {
  qId: string;
  ans: string | number | boolean | string[];
}

export interface IcpSubmission {
  id: string;
  campaignId: string;
  responses: IcpFormResponse[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
  responsesCount?: number;
  submittedAt?: string;
  generalPrompt?: string;
  replyPrompt?: string;
  messagePrompt?: string;
  user?: User;
  userId?: string;
}

// Request/Response Types
export interface CreateIcpQuestionRequest {
  question: string;
  type: IcpQuestionType;
  options?: string[];
  isActive?: boolean;
  orderIndex?: number;
}

export interface UpdateIcpQuestionRequest {
  question?: string;
  type?: IcpQuestionType;
  options?: string[];
  isActive?: boolean;
  orderIndex?: number;
}

export interface SubmitIcpFormRequest {
  campaignId: string;
  responses: IcpFormResponse[];
  notes?: string;
}

export interface UpdateIcpSubmissionRequest {
  responses?: IcpFormResponse[];
  notes?: string;
}

export interface ApiResponse<T> {
  message: string;
  data: T;
}

export interface IcpQuestionsResponse extends ApiResponse<IcpQuestion[]> {}
export interface IcpQuestionResponse extends ApiResponse<IcpQuestion> {}
export interface IcpSubmissionsResponse extends ApiResponse<IcpSubmission[]> {}
export interface IcpSubmissionResponse extends ApiResponse<IcpSubmission> {}

// Submit Form Response Types
export interface SubmitIcpFormResponseData {
  id: string;
  responsesCount: number;
  submittedAt: Date;
  generalPrompt: string;
  replyPrompt: string;
  messagePrompt: string;
}

export interface SubmitIcpFormResponse extends ApiResponse<SubmitIcpFormResponseData> {}

// Update Submission Response Types
export interface UpdateIcpFormSubmissionResponseData {
  id: string;
  responses: IcpFormResponse[];
  user: User;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
  generalPrompt: string;
  replyPrompt: string;
  messagePrompt: string;
  campaignId?: string;
  notes?: string;
  responsesCount?: number;
  submittedAt?: Date;
}

export interface UpdateIcpFormSubmissionResponse extends ApiResponse<UpdateIcpFormSubmissionResponseData> {}

// CSV Recommendations Types
export interface CsvRecommendations {
  apolloFilters: {
    company: string[];
    contact: string[];
    technology: string[];
    events: string[];
  };
  clayEnrichment: string[];
  csvFields: {
    required: string[];
    recommended: string[];
  };
  leadScoringCriteria: {
    tier1: string;
    tier2: string;
    tier3: string;
  };
  reasoning: string;
}

export interface CsvFieldsSummary {
  requiredFields: number;
  recommendedFields: number;
  totalFields: number;
}

export interface CsvRecommendationsResponse extends ApiResponse<{
  submissionId: string;
  campaignId: string;
  recommendations: CsvRecommendations;
  generatedAt: string;
}> {}

// API Calls
export const icpCalls = {
  // Create ICP Question
  createQuestion: async (data: CreateIcpQuestionRequest): Promise<IcpQuestionResponse> => {
    const response = await apiClient.post(API_ENDPOINTS.ICP.QUESTIONS, data);
    return response.data;
  },

  // Get All ICP Questions
  getQuestions: async (active?: boolean): Promise<IcpQuestionsResponse> => {
    const params = active !== undefined ? { active } : {};
    const response = await apiClient.get(API_ENDPOINTS.ICP.QUESTIONS, { params });
    return response.data;
  },

  // Get ICP Question by ID
  getQuestionById: async (id: string): Promise<IcpQuestionResponse> => {
    const response = await apiClient.get(API_ENDPOINTS.ICP.QUESTION_BY_ID(id));
    return response.data;
  },

  // Update ICP Question
  updateQuestion: async (id: string, data: UpdateIcpQuestionRequest): Promise<IcpQuestionResponse> => {
    const response = await apiClient.put(API_ENDPOINTS.ICP.QUESTION_BY_ID(id), data);
    return response.data;
  },

  // Delete ICP Question
  deleteQuestion: async (id: string): Promise<{ message: string }> => {
    const response = await apiClient.delete(API_ENDPOINTS.ICP.QUESTION_BY_ID(id));
    return response.data;
  },

  // Submit ICP Form
  submitForm: async (data: SubmitIcpFormRequest): Promise<SubmitIcpFormResponse> => {
    const response = await apiClient.post(API_ENDPOINTS.ICP.SUBMISSIONS, data, {
      timeout: 60000, // 60 second timeout for AI processing
    });
    return response.data;
  },

  // Get All ICP Form Submissions
  getSubmissions: async (campaignId?: string): Promise<IcpSubmissionsResponse> => {
    const params = campaignId ? { campaignId } : {};
    const response = await apiClient.get(API_ENDPOINTS.ICP.SUBMISSIONS, { params });
    return response.data;
  },

  // Get ICP Form Submission by ID
  getSubmissionById: async (id: string): Promise<IcpSubmissionResponse> => {
    const response = await apiClient.get(API_ENDPOINTS.ICP.SUBMISSION_BY_ID(id));
    return response.data;
  },

  // Update ICP Form Submission
  updateSubmission: async (id: string, data: UpdateIcpSubmissionRequest): Promise<UpdateIcpFormSubmissionResponse> => {
    const response = await apiClient.put(API_ENDPOINTS.ICP.SUBMISSION_BY_ID(id), data, {
      timeout: 60000, // 60 second timeout for AI processing
    });
    return response.data;
  },

  // Delete ICP Form Submission
  deleteSubmission: async (id: string): Promise<{ message: string }> => {
    const response = await apiClient.delete(API_ENDPOINTS.ICP.SUBMISSION_BY_ID(id));
    return response.data;
  },

  // Get CSV Recommendations
  getCsvRecommendations: async (submissionId: string): Promise<CsvRecommendationsResponse> => {
    const response = await apiClient.get(API_ENDPOINTS.ICP.CSV_RECOMMENDATIONS(submissionId), {
      timeout: 10000, // 10 second timeout for this specific endpoint
    });
    return response.data;
  },
}; 