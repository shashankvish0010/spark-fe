import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { 
  uploadCalls, 
  type ProcessCSVRequest,
  type ColumnMapping,
  parseCSV,
  processCSVData,
  validateCSVFile
} from './calls';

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
    mutationFn: uploadCalls.uploadProcessedCSV,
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

// Custom hook for CSV processing workflow
export const useCSVProcessor = () => {
  const uploadCSV = useUploadCSV();
  const uploadProcessedCSV = useUploadProcessedCSV();

  const processCSVFile = async (
    file: File,
    columnMapping: ColumnMapping,
    onProgress?: (progress: number) => void
  ) => {
    // Validate file first
    const validation = validateCSVFile(file);
    if (!validation.isValid) {
      throw new Error(validation.error);
    }

    try {
      // Step 1: Upload original CSV
      onProgress?.(10);
      const uploadResult = await uploadCSV.mutateAsync(file);
      
      // Step 2: Read and parse CSV
      onProgress?.(30);
      const fileText = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target?.result as string);
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsText(file);
      });

      // Step 3: Parse CSV data
      onProgress?.(50);
      const csvData = parseCSV(fileText);
      
      // Step 4: Process and validate data
      onProgress?.(70);
      const processedResult = processCSVData(csvData, columnMapping);
      
      // Step 5: Upload processed data if there are valid leads
      onProgress?.(90);
      let processedUploadResult;
      if (processedResult.validLeads > 0) {
        processedUploadResult = await uploadProcessedCSV.mutateAsync({
          csvData: processedResult.processedData,
          originalFileName: file.name,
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
      };
    } catch (error) {
      throw error;
    }
  };

  return {
    processCSVFile,
    isProcessing: uploadCSV.isPending || uploadProcessedCSV.isPending,
    error: uploadCSV.error || uploadProcessedCSV.error,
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