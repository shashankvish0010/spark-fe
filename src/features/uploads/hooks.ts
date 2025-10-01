import { useMutation, useQuery } from '@tanstack/react-query';
import { createQueryKeys } from '../../lib/query-client';
import { 
  uploadCalls, 
  parseCSV, 
  processCSVData, 
  validateCSVFile,
  UploadCSVWithValidationParams,
  EmailValidationSummary,
  DuplicatesFoundResponse,
  ValidationResponse,
  DuplicateResolutionRequest,
  DuplicateLead,
  JobStatus,
  QueueUploadResponse,
  EmailAccountUploadResponse
} from './calls';
import type { ColumnMapping } from './calls';
import { toast } from 'sonner';

// Upload original CSV file
export const useUploadCSV = () => {
  return useMutation({
    mutationFn: uploadCalls.uploadCSV,
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to upload CSV file');
    },
  });
};

// Enhanced CSV upload with duplicate checking (now queue-based)
export const useUploadCSVWithDuplicates = () => {
  return useMutation({
    mutationFn: ({ file, linkedinProfileCheck, campaignId }: { file: File; linkedinProfileCheck?: boolean; campaignId?: string }) => 
      uploadCalls.uploadCSVWithDuplicates(file, linkedinProfileCheck, campaignId),
    onSuccess: (data: QueueUploadResponse) => {
      toast.success('File uploaded successfully. Processing started in background.');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to upload CSV file');
    },
  });
};

// Resolve duplicates with user selection
export const useResolveDuplicates = () => {
  return useMutation({
    mutationFn: ({ file, resolution, linkedinProfileCheck, campaignId }: { file: File; resolution: DuplicateResolutionRequest; linkedinProfileCheck?: boolean; campaignId?: string }) => 
      uploadCalls.resolveDuplicates(file, resolution, linkedinProfileCheck, campaignId),
    onSuccess: (data: QueueUploadResponse) => {
      toast.success('Duplicate resolution started. Processing in background...');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to resolve duplicates');
    },
  });
};

// Upload processed CSV file
export const useUploadProcessedCSV = () => {
  return useMutation({
    mutationFn: ({ data, campaignId }: { data: { csvData: any[]; originalFileName: string }; campaignId: string }) => 
      uploadCalls.uploadProcessedCSV(data, campaignId),
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to upload processed CSV file');
    },
  });
};

// Upload lead list
export const useUploadLeadList = () => {
  return useMutation({
    mutationFn: ({ file, campaignId }: { file: File; campaignId?: string }) => 
      uploadCalls.uploadLeadList(file, campaignId),
    onSuccess: () => {
      toast.success('Lead list uploaded successfully!');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to upload lead list');
    },
  });
};

// Hook for CSV upload with email/phone validation
export const useUploadCSVWithValidation = () => {
  return useMutation({
    mutationFn: async (params: UploadCSVWithValidationParams) => {
      return await uploadCalls.uploadCSVWithValidation(params);
    },
    onSuccess: (data) => {
      if (data.validation) {
        toast.success(`CSV uploaded and validated: ${data.validation.valid}/${data.validation.total} valid emails`);
      } else {
        toast.success('CSV uploaded successfully');
      }
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to upload CSV with validation');
    },
  });
};

// Enhanced CSV processor with duplicate handling (now queue-based)
export const useEnhancedCSVProcessor = () => {
  const uploadCSVWithDuplicates = useUploadCSVWithDuplicates();
  const resolveDuplicates = useResolveDuplicates();

  const processCSVFileWithDuplicates = async (
    file: File,
    onProgress?: (progress: number) => void,
    linkedinProfileCheck?: boolean,
    campaignId?: string,
  ) => {
    // Validate file first
    const validation = validateCSVFile(file);
    if (!validation.isValid) {
      throw new Error(validation.error);
    }

    try {
      onProgress?.(10);

      // Upload CSV with duplicate checking (now returns queue response)
      const result = await uploadCSVWithDuplicates.mutateAsync({ file, linkedinProfileCheck, campaignId });
      onProgress?.(100);

      return result;
    } catch (error) {
      throw error;
    }
  };

  const handleDuplicateResolution = async (
    file: File,
    selectedLeads: DuplicateLead[],
    excludedLeads: DuplicateLead[],
    onProgress?: (progress: number) => void,
    linkedinProfileCheck?: boolean,
    campaignId?: string,
  ) => {
    try {
      onProgress?.(10);

      const resolution: DuplicateResolutionRequest = {
        selectedLeads: selectedLeads.map(lead => ({
          firstname: lead.firstname,
          lastname: lead.lastname,
          email: lead.email,
        })),
        excludedLeads: excludedLeads.map(lead => ({
          firstname: lead.firstname,
          lastname: lead.lastname,
          email: lead.email,
        })),
        duplicateCheck: true,
      };

      const result = await resolveDuplicates.mutateAsync({ file, resolution, linkedinProfileCheck, campaignId });
      onProgress?.(50);

      // Return the queue response with jobId for polling
      return result;
    } catch (error) {
      throw error;
    }
  };

  return {
    processCSVFileWithDuplicates,
    handleDuplicateResolution,
    isProcessing: uploadCSVWithDuplicates.isPending || resolveDuplicates.isPending,
    error: uploadCSVWithDuplicates.error || resolveDuplicates.error,
  };
};

// Enhanced CSV processor with email validation
export const useCSVProcessor = () => {
  const uploadCSV = useUploadCSV();
  const uploadCSVWithValidation = useUploadCSVWithValidation();
  const uploadProcessedCSV = useUploadProcessedCSV();

  const processCSVFile = async (
    file: File,
    columnMapping: ColumnMapping,
    onProgress?: (progress: number) => void,
    enableEmailValidation: boolean = true,
    enablePhoneValidation: boolean = false,
    defaultCountry?: string,
    campaignId?: string,
    linkedinProfileCheck?: boolean
  ) => {
    // Validate file first
    const validation = validateCSVFile(file);
    if (!validation.isValid) {
      throw new Error(validation.error);
    }

    try {
      onProgress?.(10);

      // Determine email and phone columns from mapping
      const emailColumn = Object.entries(columnMapping).find(([_, field]) => field === 'email')?.[0];
      const phoneColumn = Object.entries(columnMapping).find(([_, field]) => field === 'phone')?.[0];

      let uploadResult;

      // Use validation-enabled upload if email validation is requested and email column is mapped
      if (enableEmailValidation && emailColumn) {
        uploadResult = await uploadCSVWithValidation.mutateAsync({
          file,
          emailColumn,
          validateEmails: true,
          phoneColumn: enablePhoneValidation ? phoneColumn : undefined,
          validatePhones: enablePhoneValidation,
          defaultCountry,
          linkedinProfileCheck
        });

        onProgress?.(80);

        // If validation was successful and we have a processed file URL, use that
        if (uploadResult.processed?.fileUrl) {
          onProgress?.(100);
          
          return {
            original: uploadResult,
            processed: uploadResult.processed ? {
              data: {
                fileName: uploadResult.processed.fileName,
                fileUrl: uploadResult.processed.fileUrl,
                size: uploadResult.processed.size,
                processedRows: uploadResult.processed.processedRows
              }
            } : undefined,
            summary: {
              totalRows: uploadResult.validation?.total || 0,
              validLeads: uploadResult.validation?.valid || 0,
              invalidLeads: uploadResult.validation?.invalid || 0,
              issues: uploadResult.validation ? 
                Object.entries(uploadResult.validation.validationReasons)
                  .filter(([reason]) => reason !== 'valid')
                  .map(([reason, count]) => `${count} rows: ${reason}`) : []
            },
            validation: uploadResult.validation
          };
        }
        
        // If email validation was successful but no processed file, 
        // still return the validation results without fallback processing
        if (uploadResult.validation) {
          onProgress?.(100);
          
          return {
            original: uploadResult,
            processed: undefined,
            summary: {
              totalRows: uploadResult.validation.total,
              validLeads: uploadResult.validation.valid,
              invalidLeads: uploadResult.validation.invalid,
              issues: uploadResult.validation ? 
                Object.entries(uploadResult.validation.validationReasons)
                  .filter(([reason]) => reason !== 'valid')
                  .map(([reason, count]) => `${count} rows: ${reason}`) : []
            },
            validation: uploadResult.validation
          };
        }
      } else {
        // Fallback to original upload method without validation
        uploadResult = await uploadCSV.mutateAsync(file);
      }

      // If no processed file from backend, fall back to client-side processing
      onProgress?.(30);
      const fileText = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target?.result as string);
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsText(file);
      });

      onProgress?.(50);
      const csvData = parseCSV(fileText);
      
      onProgress?.(70);
      const processedResult = processCSVData(csvData, columnMapping);
      
      onProgress?.(90);
      let processedUploadResult;
      
      // Only upload processed CSV if we have a campaignId and valid leads
      if (processedResult.validLeads > 0 && campaignId) {
        processedUploadResult = await uploadProcessedCSV.mutateAsync({
          data: {
            csvData: processedResult.processedData,
            originalFileName: file.name,
          },
          campaignId
        });
      }

      onProgress?.(100);

      return {
        original: uploadResult,
        processed: processedUploadResult,
        summary: {
          totalRows: csvData.length - 1,
          validLeads: processedResult.validLeads,
          invalidLeads: processedResult.flaggedLeads,
          issues: processedResult.issues,
        },
        validation: uploadResult.validation
      };
    } catch (error) {
      throw error;
    }
  };

  return {
    processCSVFile,
    isProcessing: uploadCSV.isPending || uploadCSVWithValidation.isPending || uploadProcessedCSV.isPending,
    error: uploadCSV.error || uploadCSVWithValidation.error || uploadProcessedCSV.error,
  };
};

// Hook for email accounts CSV upload
export const useUploadEmailAccountsCSV = () => {
  return useMutation({
    mutationFn: uploadCalls.uploadEmailAccountsCSV,
    onSuccess: (data: EmailAccountUploadResponse) => {
      const { total, successful, failed, skipped } = data.data;
      
      // Handle different success scenarios
      if (failed === 0 && skipped === 0) {
        // All emails are new and successfully created
        toast.success(`All ${successful} email accounts uploaded successfully!`);
      } else if (failed === 0 && skipped > 0) {
        // Some emails created, some skipped (duplicates)
        if (successful === 0) {
          // All emails were duplicates
          toast.warning(`All ${total} email accounts already exist in the system`);
        } else {
          // Mixed results - some new, some duplicates
          toast.success(`Email accounts uploaded successfully (${skipped} duplicate emails skipped)`);
        }
      } else if (successful > 0) {
        // Partial success with some failures
        toast.success(`Email accounts uploaded with mixed results: ${successful} successful, ${failed} failed, ${skipped} skipped`);
      } else {
        // All failed
        toast.error(`Failed to upload email accounts: ${failed} errors`);
      }
      
      // Special case: Check if the message indicates all duplicates
      if (data.message && (data.message.includes('all emails already exist') || 
                           data.message.includes('No new email accounts were created'))) {
        // Override the toast for this case
        toast.warning('All email accounts already exist in the system');
      }
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to upload email accounts CSV';
      toast.error(errorMessage);
    },
  });
};

// Custom hook for file validation
export const useFileValidator = () => {
  const validateFile = (file: File | null) => {
    if (!file) {
      return { isValid: false, error: 'Please select a file' };
    }

    return validateCSVFile(file);
  };

  return { validateFile };
};

// Export utility functions for use in components
export { parseCSV, processCSVData, validateCSVFile }; 

export const useJobStatus = (jobId: string | null, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['job-status', jobId],
    queryFn: () => uploadCalls.getJobStatus(jobId!),
    enabled: enabled && !!jobId,
    refetchInterval: (query) => {
      // Stop polling when job is completed or failed
      const data = query.state.data as JobStatus | undefined;
      if (data?.status === 'completed' || data?.status === 'failed') {
        return false;
      }
      return 5000;
    },
    refetchIntervalInBackground: true,
    retry: false, // Don't retry failed requests
  });
};
