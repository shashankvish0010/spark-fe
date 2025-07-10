import { useMutation } from '@tanstack/react-query';
import { createQueryKeys } from '../../lib/query-client';
import { 
  uploadCalls, 
  parseCSV, 
  processCSVData, 
  validateCSVFile,
  UploadCSVWithValidationParams,
  EmailValidationSummary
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
    campaignId?: string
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
          defaultCountry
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