import { parsePhoneNumber, isValidPhoneNumber, CountryCode } from 'libphonenumber-js';

// Types and Interfaces
export interface PhoneValidationResult {
  phone: string;
  isValid: boolean;
  formattedPhone?: string;
  country?: string;
  type?: string;
  reason: string;
}

export interface PhoneValidationSummary {
  total: number;
  valid: number;
  invalid: number;
  processed: number;
  removedRows: number;
}

export interface ValidatePhoneCsvRequest {
  csvFile: File;
  phoneColumn?: string;
  defaultCountry?: CountryCode;
  removeInvalid?: boolean;
}

export interface ValidatePhoneCsvResponse {
  validatedCsv: Blob;
  summary: PhoneValidationSummary;
  validatedData: any[];
}

export interface ValidateSinglePhoneRequest {
  phone: string;
  defaultCountry?: CountryCode;
}

export interface ValidateSinglePhoneResponse {
  data: PhoneValidationResult;
  message: string;
}

/**
 * Phone Validation Service - Client Side Only
 */
export const phoneValidationService = {
  
  /**
   * Validates a single phone number
   */
  validatePhone: (phone: string, defaultCountry?: CountryCode): PhoneValidationResult => {
    const cleanPhone = phone.trim();
    
    if (!cleanPhone) {
      return {
        phone: cleanPhone,
        isValid: false,
        reason: 'empty_phone'
      };
    }

    try {
      // Try to parse with default country first, then without
      let parsedPhone;
      
      if (defaultCountry) {
        try {
          parsedPhone = parsePhoneNumber(cleanPhone, defaultCountry);
        } catch {
          // If parsing with country fails, try without country
          parsedPhone = parsePhoneNumber(cleanPhone);
        }
      } else {
        parsedPhone = parsePhoneNumber(cleanPhone);
      }

      if (!parsedPhone) {
        return {
          phone: cleanPhone,
          isValid: false,
          reason: 'parse_failed'
        };
      }

      const isValid = parsedPhone.isValid();
      
      return {
        phone: cleanPhone,
        isValid,
        formattedPhone: isValid ? parsedPhone.formatInternational() : undefined,
        country: isValid ? parsedPhone.country : undefined,
        type: isValid ? parsedPhone.getType() : undefined,
        reason: isValid ? 'valid' : 'invalid_format'
      };

    } catch (error) {
      return {
        phone: cleanPhone,
        isValid: false,
        reason: 'validation_error'
      };
    }
  },

  /**
   * Processes CSV content and validates phone numbers
   */
  validatePhonesFromCsv: async (
    csvContent: string,
    phoneColumn: string = 'phone',
    defaultCountry?: CountryCode,
    removeInvalid: boolean = true
  ): Promise<{ validatedData: any[], summary: PhoneValidationSummary }> => {
    
    return new Promise((resolve) => {
      const lines = csvContent.split('\n').filter(line => line.trim());
      
      if (lines.length === 0) {
        resolve({
          validatedData: [],
          summary: { total: 0, valid: 0, invalid: 0, processed: 0, removedRows: 0 }
        });
        return;
      }

      // Parse CSV headers
      const parseCSVLine = (line: string): string[] => {
        const result: string[] = [];
        let current = '';
        let inQuotes = false;
        
        for (let i = 0; i < line.length; i++) {
          const char = line[i];
          
          if (char === '"') {
            if (inQuotes && line[i + 1] === '"') {
              // Handle escaped quotes
              current += '"';
              i++; // Skip next quote
            } else {
              // Toggle quote state
              inQuotes = !inQuotes;
            }
          } else if (char === ',' && !inQuotes) {
            // End of field
            result.push(current.trim());
            current = '';
          } else {
            current += char;
          }
        }
        
        // Add the last field
        result.push(current.trim());
        return result;
      };
      
      const headers = parseCSVLine(lines[0]);
      const phoneColumnIndex = headers.findIndex(h => h.toLowerCase() === phoneColumn.toLowerCase());
      
      if (phoneColumnIndex === -1) {
        throw new Error(`Phone column "${phoneColumn}" not found in CSV`);
      }

      const results: any[] = [];
      const summary: PhoneValidationSummary = {
        total: lines.length - 1, // Exclude header
        valid: 0,
        invalid: 0,
        processed: 0,
        removedRows: 0
      };

      // Process data rows
      for (let i = 1; i < lines.length; i++) {
        const values = parseCSVLine(lines[i]);
        
        // Create row object
        const row: any = {};
        headers.forEach((header, index) => {
          row[header] = values[index] || '';
        });

        const phoneValue = values[phoneColumnIndex] || '';
        const validationResult = phoneValidationService.validatePhone(phoneValue, defaultCountry);

        // Add validation fields
        row.is_phone_valid = validationResult.isValid;
        row.phone_validation_reason = validationResult.reason;
        
        if (validationResult.isValid && validationResult.formattedPhone) {
          row.formatted_phone = validationResult.formattedPhone;
          row.phone_country = validationResult.country;
          row.phone_type = validationResult.type;
        }

        // Decide whether to include row based on removeInvalid flag
        if (removeInvalid && !validationResult.isValid) {
          summary.removedRows++;
        } else {
          results.push(row);
        }

        if (validationResult.isValid) {
          summary.valid++;
        } else {
          summary.invalid++;
        }

        summary.processed++;
      }

      resolve({ validatedData: results, summary });
    });
  },

  /**
   * Converts validated data back to CSV format
   */
  generateValidatedCsv: (validatedData: any[]): string => {
    if (validatedData.length === 0) {
      return '';
    }

    // Get all unique keys from the data to create headers
    const headers = Array.from(
      new Set(validatedData.flatMap(row => Object.keys(row)))
    );

    // Create CSV content
    const csvLines = [
      headers.join(','), // Header row
      ...validatedData.map(row => 
        headers.map(header => {
          const value = row[header] || '';
          // Escape values that contain commas or quotes
          return value.toString().includes(',') || value.toString().includes('"') 
            ? `"${value.toString().replace(/"/g, '""')}"` 
            : value.toString();
        }).join(',')
      )
    ];

    return csvLines.join('\n');
  }
};

/**
 * API Calls for Phone Validation (Client-side only)
 */
export const phoneValidationCalls = {
  
  /**
   * Validate phones from CSV file - Client side processing
   */
  validateCsv: async (request: ValidatePhoneCsvRequest): Promise<ValidatePhoneCsvResponse> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = async (e) => {
        try {
          const csvContent = e.target?.result as string;
          
          const { validatedData, summary } = await phoneValidationService.validatePhonesFromCsv(
            csvContent,
            request.phoneColumn || 'phone',
            request.defaultCountry,
            request.removeInvalid !== false // Default to true
          );

          const csvString = phoneValidationService.generateValidatedCsv(validatedData);
          const blob = new Blob([csvString], { type: 'text/csv' });

          resolve({
            validatedCsv: blob,
            summary,
            validatedData
          });
        } catch (error) {
          reject(error);
        }
      };

      reader.onerror = () => {
        reject(new Error('Failed to read CSV file'));
      };

      reader.readAsText(request.csvFile);
    });
  },

  /**
   * Validate a single phone number
   */
  validateSingle: async (request: ValidateSinglePhoneRequest): Promise<ValidateSinglePhoneResponse> => {
    const validationResult = phoneValidationService.validatePhone(
      request.phone,
      request.defaultCountry
    );

    return {
      data: validationResult,
      message: 'Phone validation completed'
    };
  }
};

/**
 * Utility function to download the validated CSV file
 */
export const downloadValidatedPhoneCsv = (blob: Blob, filename: string = 'validated-phones.csv'): void => {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

/**
 * Utility function to validate CSV file before processing
 */
export const validatePhoneCsvFile = (file: File): { isValid: boolean; error?: string } => {
  // Check file type
  if (!file.name.toLowerCase().endsWith('.csv') && file.type !== 'text/csv') {
    return {
      isValid: false,
      error: 'Please select a valid CSV file'
    };
  }

  // Check file size (10MB limit)
  const maxSize = 10 * 1024 * 1024; // 10MB in bytes
  if (file.size > maxSize) {
    return {
      isValid: false,
      error: 'File size must be less than 10MB'
    };
  }

  return { isValid: true };
};

/**
 * Get list of supported countries for phone validation
 */
export const getSupportedCountries = (): { code: CountryCode; name: string }[] => {
  return [
    { code: 'US', name: 'United States' },
    { code: 'CA', name: 'Canada' },
    { code: 'GB', name: 'United Kingdom' },
    { code: 'AU', name: 'Australia' },
    { code: 'IN', name: 'India' },
    { code: 'DE', name: 'Germany' },
    { code: 'FR', name: 'France' },
    { code: 'IT', name: 'Italy' },
    { code: 'ES', name: 'Spain' },
    { code: 'BR', name: 'Brazil' },
    { code: 'MX', name: 'Mexico' },
    { code: 'JP', name: 'Japan' },
    { code: 'CN', name: 'China' },
    { code: 'RU', name: 'Russia' },
    { code: 'KR', name: 'South Korea' },
  ];
}; 