import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { 
  icpCalls, 
  type CreateIcpQuestionRequest, 
  type UpdateIcpQuestionRequest,
  type SubmitIcpFormRequest,
  type UpdateIcpSubmissionRequest,
  type IcpQuestion,
  type IcpSubmission
} from './calls';

// Query keys
export const icpKeys = {
  all: ['icp'] as const,
  questions: () => [...icpKeys.all, 'questions'] as const,
  question: (id: string) => [...icpKeys.questions(), id] as const,
  submissions: () => [...icpKeys.all, 'submissions'] as const,
  submission: (id: string) => [...icpKeys.submissions(), id] as const,
  submissionsByCampaign: (campaignId: string) => [...icpKeys.submissions(), 'campaign', campaignId] as const,
  csvRecommendations: (submissionId: string) => [...icpKeys.all, 'csv-recommendations', submissionId] as const,
};

// ICP Questions Hooks

// Get all ICP questions
export const useIcpQuestions = (active?: boolean) => {
  return useQuery({
    queryKey: [...icpKeys.questions(), { active }],
    queryFn: () => icpCalls.getQuestions(active),
    select: (data) => data.data,
  });
};

// Get ICP question by ID
export const useIcpQuestion = (id: string) => {
  return useQuery({
    queryKey: icpKeys.question(id),
    queryFn: () => icpCalls.getQuestionById(id),
    select: (data) => data.data,
    enabled: !!id,
  });
};

// Create ICP question
export const useCreateIcpQuestion = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: icpCalls.createQuestion,
    onSuccess: (data) => {
      // Invalidate questions list
      queryClient.invalidateQueries({ queryKey: icpKeys.questions() });
      
      // Add the new question to cache
      queryClient.setQueryData(icpKeys.question(data.data.id), data);
      
      toast.success('ICP question created successfully!');
    },
    onError: (error: any) => {
      const errorMessage = error?.message || 'Failed to create ICP question. Please try again.';
      toast.error(errorMessage);
      console.error('Create ICP question error:', error);
    },
  });
};

// Update ICP question
export const useUpdateIcpQuestion = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateIcpQuestionRequest }) =>
      icpCalls.updateQuestion(id, data),
    onSuccess: (data, variables) => {
      // Invalidate questions list
      queryClient.invalidateQueries({ queryKey: icpKeys.questions() });
      
      // Update the specific question in cache
      queryClient.setQueryData(icpKeys.question(variables.id), data);
      
      toast.success('ICP question updated successfully!');
    },
    onError: (error: any) => {
      const errorMessage = error?.message || 'Failed to update ICP question. Please try again.';
      toast.error(errorMessage);
      console.error('Update ICP question error:', error);
    },
  });
};

// Delete ICP question
export const useDeleteIcpQuestion = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: icpCalls.deleteQuestion,
    onSuccess: (_, id) => {
      // Invalidate questions list
      queryClient.invalidateQueries({ queryKey: icpKeys.questions() });
      
      // Remove the question from cache
      queryClient.removeQueries({ queryKey: icpKeys.question(id) });
      
      toast.success('ICP question deleted successfully!');
    },
    onError: (error: any) => {
      const errorMessage = error?.message || 'Failed to delete ICP question. Please try again.';
      toast.error(errorMessage);
      console.error('Delete ICP question error:', error);
    },
  });
};

// ICP Submissions Hooks

// Get all ICP submissions
export const useIcpSubmissions = (campaignId?: string) => {
  return useQuery({
    queryKey: campaignId ? icpKeys.submissionsByCampaign(campaignId) : icpKeys.submissions(),
    queryFn: () => icpCalls.getSubmissions(campaignId),
    select: (data) => data.data,
    enabled: !campaignId || !!campaignId, // Always enabled, but campaignId is optional
  });
};

// Get ICP submission by ID
export const useIcpSubmission = (id: string) => {
  return useQuery({
    queryKey: icpKeys.submission(id),
    queryFn: () => icpCalls.getSubmissionById(id),
    select: (data) => data.data,
    enabled: !!id,
  });
};

// Submit ICP form
export const useSubmitIcpForm = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: icpCalls.submitForm,
    onSuccess: (data, variables) => {
      // Invalidate submissions list for the campaign
      queryClient.invalidateQueries({ 
        queryKey: icpKeys.submissionsByCampaign(variables.campaignId) 
      });
      
      // Note: submitForm response doesn't include full submission data,
      // so we invalidate instead of caching. Full data will be refetched if needed.
      
      toast.success('ICP form submitted successfully!');
    },
    onError: (error: any) => {
      const errorMessage = error?.message || 'Failed to submit ICP form. Please try again.';
      toast.error(errorMessage);
      console.error('Submit ICP form error:', error);
    },
  });
};

// Update ICP submission
export const useUpdateIcpSubmission = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateIcpSubmissionRequest }) =>
      icpCalls.updateSubmission(id, data),
    onSuccess: (data, variables) => {
      // Invalidate submissions list
      queryClient.invalidateQueries({ queryKey: icpKeys.submissions() });
      
      // Update the specific submission in cache
      queryClient.setQueryData(icpKeys.submission(variables.id), data);
      
      toast.success('ICP submission updated successfully!');
    },
    onError: (error: any) => {
      const errorMessage = error?.message || 'Failed to update ICP submission. Please try again.';
      toast.error(errorMessage);
      console.error('Update ICP submission error:', error);
    },
  });
};

// Delete ICP submission
export const useDeleteIcpSubmission = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: icpCalls.deleteSubmission,
    onSuccess: (_, id) => {
      // Invalidate submissions list
      queryClient.invalidateQueries({ queryKey: icpKeys.submissions() });
      
      // Remove the submission from cache
      queryClient.removeQueries({ queryKey: icpKeys.submission(id) });
      
      toast.success('ICP submission deleted successfully!');
    },
    onError: (error: any) => {
      const errorMessage = error?.message || 'Failed to delete ICP submission. Please try again.';
      toast.error(errorMessage);
      console.error('Delete ICP submission error:', error);
    },
  });
};

// CSV Recommendations Hooks

// Get CSV recommendations for a submission
export const useCsvRecommendations = (submissionId: string) => {
  return useQuery({
    queryKey: icpKeys.csvRecommendations(submissionId),
    queryFn: () => icpCalls.getCsvRecommendations(submissionId),
    select: (data) => data.data,
    enabled: !!submissionId,
    staleTime: 300000, // 5 minutes
  });
};

// Get CSV recommendations mutation (for manual triggering)
export const useGetCsvRecommendations = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: icpCalls.getCsvRecommendations,
    onSuccess: (data, submissionId) => {
      // Add the recommendations to cache
      queryClient.setQueryData(icpKeys.csvRecommendations(submissionId), data);
      
      toast.success('CSV recommendations generated successfully!');
    },
    onError: (error: any) => {
      const errorMessage = error?.message || 'Failed to generate CSV recommendations. Please try again.';
      toast.error(errorMessage);
      console.error('Get CSV recommendations error:', error);
    },
  });
}; 