import { apiClient, API_ENDPOINTS } from '@/lib/api';

// Types and Interfaces
export interface UploadResponse {
  message: string;
  data: {
    fileName: string;
    fileUrl: string;
    size: number;
    mimetype: string;
    originalName: string;
  };
  // Add email validation response fields
  validation?: EmailValidationSummary;
  processed?: {
    fileName: string;
    fileUrl: string;
    size: number;
    processedRows: number;
  };
}

export interface EmailValidationSummary {
  total: number;
  valid: number;
  invalid: number;
  validationReasons: Record<string, number>;
}

export interface ProcessedUploadResponse {
  message: string;
  data: {
    fileName: string;
    fileUrl: string;
    size: number;
    processedRows: number;
  };
}

export interface ProcessCSVRequest {
  csvData: string[][];
  originalFileName: string;
}

export interface CSVProcessingResult {
  processedData: string[][];
  validLeads: number;
  flaggedLeads: number;
  issues: string[];
}

export interface ColumnMapping {
  [field: string]: string;
}

export interface UploadCSVWithValidationParams {
  file: File;
  emailColumn?: string;
  validateEmails?: boolean;
  phoneColumn?: string;
  validatePhones?: boolean;
  defaultCountry?: string;
}

// API Calls
export const uploadCalls = {
  // Upload original CSV file with optional email validation
  uploadCSV: async (file: File): Promise<UploadResponse> => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await apiClient.post(API_ENDPOINTS.UPLOAD.CSV, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    return response.data;
  },

  // Upload CSV with email and phone validation
  uploadCSVWithValidation: async (params: UploadCSVWithValidationParams): Promise<UploadResponse> => {
    const formData = new FormData();
    formData.append('file', params.file);
    
    // Add validation parameters
    if (params.emailColumn) {
      formData.append('emailColumn', params.emailColumn);
    }
    if (params.validateEmails !== undefined) {
      formData.append('validateEmails', params.validateEmails.toString());
    }
    if (params.phoneColumn) {
      formData.append('phoneColumn', params.phoneColumn);
    }
    if (params.validatePhones !== undefined) {
      formData.append('validatePhones', params.validatePhones.toString());
    }
    if (params.defaultCountry) {
      formData.append('defaultCountry', params.defaultCountry);
    }
    
    const response = await apiClient.post(API_ENDPOINTS.UPLOAD.CSV, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    return response.data;
  },

  // Upload processed CSV file
  uploadProcessedCSV: async ({ csvData, originalFileName }: ProcessCSVRequest, campaignId: string): Promise<ProcessedUploadResponse> => {
    const response = await apiClient.post(API_ENDPOINTS.UPLOAD.PROCESSED_CSV(campaignId), {
      csvData,
      originalFileName,
    }, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    return response.data;
  },

  // Upload lead list as CSV
  uploadLeadList: async (file: File, campaignId?: string): Promise<UploadResponse> => {
    const formData = new FormData();
    formData.append('file', file);
    if (campaignId) {
      formData.append('campaignId', campaignId);
    }
    
    const response = await apiClient.post(API_ENDPOINTS.UPLOAD.LEAD_LIST, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    return response.data;
  },
};

// Utility functions
export const parseCSV = (csvText: string): string[][] => {
  const lines = csvText.split('\n');
  const result: string[][] = [];
  
  for (const line of lines) {
    if (line.trim()) {
      // Simple CSV parsing with quote handling
      const row: string[] = [];
      let current = '';
      let inQuotes = false;
      
      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
          row.push(current.trim());
          current = '';
        } else {
          current += char;
        }
      }
      row.push(current.trim());
      result.push(row);
    }
  }
  
  return result;
};

export const processCSVData = (
  csvData: string[][], 
  columnMapping: ColumnMapping
): CSVProcessingResult => {
  if (csvData.length === 0) {
    return { processedData: [], validLeads: 0, flaggedLeads: 0, issues: [] };
  }

  const headers = csvData[0];
  const rows = csvData.slice(1);
  
  // Create mapping of required fields to column indices
  const fieldMapping: Record<string, number> = {};
  Object.entries(columnMapping).forEach(([csvColumn, field]) => {
    if (field && field !== 'skip') {
      const columnIndex = headers.indexOf(csvColumn);
      if (columnIndex !== -1) {
        fieldMapping[field] = columnIndex;
      }
    }
  });

  const processedRows: string[][] = [];
  const issues: string[] = [];
  let validLeads = 0;
  let flaggedLeads = 0;

  // Create new headers based on mapped fields
  const mappedFields = Object.values(columnMapping).filter(field => field && field !== 'skip');
  const newHeaders = ['name', 'email', ...mappedFields.filter(field => field !== 'name' && field !== 'email')];
  processedRows.push(newHeaders);

  rows.forEach((row, index) => {
    const processedRow: string[] = [];
    let isValid = true;
    const rowIssues: string[] = [];

    // Map each field
    newHeaders.forEach(field => {
      const columnIndex = fieldMapping[field];
      const value = columnIndex !== undefined ? (row[columnIndex] || '').trim() : '';
      
      processedRow.push(value);

      // Validate required fields
      if ((field === 'email' || field === 'name') && !value) {
        isValid = false;
        rowIssues.push(`Missing ${field}`);
      }

      // Basic email validation
      if (field === 'email' && value && !value.includes('@')) {
        isValid = false;
        rowIssues.push('Invalid email format');
      }
    });

    // Only include valid rows in processed data
    if (isValid) {
      processedRows.push(processedRow);
      validLeads++;
    } else {
      flaggedLeads++;
      issues.push(`Row ${index + 2}: ${rowIssues.join(', ')}`);
    }
  });

  return {
    processedData: processedRows,
    validLeads,
    flaggedLeads,
    issues
  };
};

export const validateCSVFile = (file: File): { isValid: boolean; error?: string } => {
  // Check file type
  if (!file.type.includes('csv') && !file.name.endsWith('.csv')) {
    return { isValid: false, error: 'Please upload a CSV file' };
  }

  // Check file size (max 10MB)
  if (file.size > 10 * 1024 * 1024) {
    return { isValid: false, error: 'File size must be less than 10MB' };
  }

  return { isValid: true };
}; 