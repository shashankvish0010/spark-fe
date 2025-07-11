import { useMutation } from '@tanstack/react-query';
import { createQueryKeys } from '../../lib/query-client';
import { 
  phoneValidationCalls,
  ValidatePhoneCsvRequest,
  ValidateSinglePhoneRequest,
  PhoneValidationSummary
} from './calls';

// Query keys factory
export const phoneValidationKeys = createQueryKeys('phone-validation');

/**
 * Hook for validating CSV files with phone numbers
 */
export const useValidatePhoneCsv = () => {
  return useMutation({
    mutationFn: async (request: ValidatePhoneCsvRequest) => {
      return await phoneValidationCalls.validateCsv(request);
    },
    onSuccess: (data) => {
      console.log('Phone CSV validation completed:', data.summary);
    },
    onError: (error) => {
      console.error('Phone CSV validation failed:', error);
    },
  });
};

/**
 * Hook for validating single phone number
 */
export const useValidateSinglePhone = () => {
  return useMutation({
    mutationFn: async (request: ValidateSinglePhoneRequest) => {
      return await phoneValidationCalls.validateSingle(request);
    },
    onSuccess: (data) => {
      console.log('Phone validation completed:', data.data);
    },
    onError: (error) => {
      console.error('Phone validation failed:', error);
    },
  });
};

/**
 * Custom hook that combines CSV phone validation with file handling
 */
export const useCsvPhoneValidator = () => {
  const validateCsvMutation = useValidatePhoneCsv();

  const validatePhoneCsvFile = async (
    file: File,
    phoneColumn: string = 'phone',
    defaultCountry?: string,
    removeInvalid: boolean = true,
    onSuccess?: (blob: Blob, summary: PhoneValidationSummary) => void
  ) => {
    try {
      const result = await validateCsvMutation.mutateAsync({
        csvFile: file,
        phoneColumn,
        defaultCountry: defaultCountry as any,
        removeInvalid,
      });

      if (onSuccess) {
        onSuccess(result.validatedCsv, result.summary);
      }

      return result;
    } catch (error) {
      console.error('Phone CSV validation error:', error);
      throw error;
    }
  };

  return {
    validatePhoneCsvFile,
    isLoading: validateCsvMutation.isPending,
    error: validateCsvMutation.error,
    isSuccess: validateCsvMutation.isSuccess,
    reset: validateCsvMutation.reset,
  };
};

/**
 * Custom hook for batch phone validation with progress tracking
 */
export const useBatchPhoneValidator = () => {
  const validateSingleMutation = useValidateSinglePhone();

  const validatePhones = async (
    phones: string[],
    defaultCountry?: string,
    onProgress?: (completed: number, total: number) => void
  ) => {
    const results = [];
    const total = phones.length;

    for (let i = 0; i < phones.length; i++) {
      try {
        const result = await validateSingleMutation.mutateAsync({
          phone: phones[i],
          defaultCountry: defaultCountry as any,
        });
        results.push(result);

        if (onProgress) {
          onProgress(i + 1, total);
        }
      } catch (error) {
        console.error(`Failed to validate phone ${phones[i]}:`, error);
        results.push({
          data: {
            phone: phones[i],
            isValid: false,
            reason: 'validation_failed',
          },
          message: 'Validation failed',
        });
      }
    }

    return results;
  };

  return {
    validatePhones,
    isLoading: validateSingleMutation.isPending,
    error: validateSingleMutation.error,
  };
}; 