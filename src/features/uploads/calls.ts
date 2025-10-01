import { apiClient, uploadClient, API_ENDPOINTS } from '@/lib/api';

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

export interface LinkedInProfileCheckSummary {
  processed: number;
  success: number;
  failed: number;
  skipped: number;
  openProfiles: number;
  closedProfiles: number;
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
  linkedinProfileCheck?: boolean;
}

// New types for enhanced CSV upload flow
export interface DuplicateLead {
  firstname: string;
  lastname: string;
  email: string;
  usedInCampaigns: Array<{
    name: string;
    campaignId: string;
  }>;
}

export interface DuplicatesData {
  hasDuplicates: boolean;
  duplicates: DuplicateLead[];
  totalLeads: number;
  duplicatesCount: number;
  uniqueLeadsCount: number;
}

export interface DuplicatesFoundResponse {
  message: string;
  data: {
    original: {
      fileName: string;
      fileUrl: string;
      size: number;
    };
    duplicates: DuplicatesData;
    requiresUserDecision: boolean;
  };
}

export interface ValidationData {
  total: number;
  valid: number;
  invalid: number;
  validationReasons: {
    valid: number;
    invalid_syntax: number;
    domain_not_reachable: number;
    no_mx_record: number;
  };
}

export interface LeadModifications {
  originalCsvRows: number;
  excludedLeadsRemoved: number;
  selectedLeadsAdded: number;
  finalTotalRows: number;
}

export interface ValidationResponse {
  message: string;
  data: {
    original: {
      fileName: string;
      fileUrl: string;
      size: number;
    };
    processed: {
      fileName: string;
      fileUrl: string;
      size: number;
      processedRows: number;
    };
    validation: ValidationData;
    duplicates: DuplicatesData;
    leadModifications?: LeadModifications;
    linkedinProfileCheck?: LinkedInProfileCheckSummary;
  };
}

// Flexible response type that can handle different server response structures
export interface FlexibleUploadResponse {
  message: string;
  data?: {
    original?: {
      fileName: string;
      fileUrl: string;
      size: number;
    };
    processed?: {
      fileName: string;
      fileUrl: string;
      size: number;
      processedRows: number;
    };
    validation?: ValidationData;
    duplicates?: DuplicatesData;
    leadModifications?: LeadModifications;
  };
  // Handle case where validation is at top level
  validation?: ValidationData;
  duplicates?: DuplicatesData;
  original?: {
    fileName: string;
    fileUrl: string;
    size: number;
  };
  processed?: {
    fileName: string;
    fileUrl: string;
    size: number;
    processedRows: number;
  };
}

export interface DuplicateResolutionRequest {
  selectedLeads: Array<{
    firstname: string;
    lastname: string;
    email: string;
  }>;
  excludedLeads: Array<{
    firstname: string;
    lastname: string;
    email: string;
  }>;
  duplicateCheck: boolean;
}

// New types for queue-based upload system
export interface JobStatus {
  jobId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  currentPhase: string;
  result?: {
    original: {
      fileName: string;
      fileUrl: string;
      size: number;
    };
    processed: {
      fileName: string;
      fileUrl: string;
      size: number;
      processedRows: number;
    };
    validation: ValidationData;
    duplicates: DuplicatesData;
    leadModifications?: LeadModifications;
    linkedinProfileCheck?: LinkedInProfileCheckSummary;
  };
  error?: string;
}

// Email Accounts CSV Upload Types
export interface EmailAccountUploadResponse {
  message: string;
  data: {
    total: number;
    successful: number;
    failed: number;
    skipped: number;
    errors: string[];
    skippedEmails: string[];
  };
}

export interface EmailAccountCSVFields {
  required: string[];
  optional: string[];
}

export interface EmailAccountValidationError {
  field: string;
  message: string;
  missingFields?: string[];
  requiredFields?: string[];
  optionalFields?: string[];
}

export interface QueueUploadResponse {
  message: string;
  data: {
    jobId: string;
    originalFile: {
      fileName: string;
      fileUrl: string;
      size: number;
    };
    status: 'pending';
    progress: 0;
    currentPhase: 'queued';
  };
}

// API Calls
export const uploadCalls = {
  // Upload original CSV file with optional email validation
  uploadCSV: async (file: File): Promise<UploadResponse> => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await uploadClient.post(API_ENDPOINTS.UPLOAD.CSV, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    return response.data;
  },

  // Enhanced CSV upload with duplicate checking (now returns queue response)
  uploadCSVWithDuplicates: async (file: File, linkedinProfileCheck?: boolean, campaignId?: string): Promise<QueueUploadResponse> => {
    const formData = new FormData();
    formData.append('file', file);
    
    if (linkedinProfileCheck !== undefined) {
      formData.append('linkedinProfileCheck', linkedinProfileCheck.toString());
    }
    if (campaignId) {
      formData.append('campaignId', campaignId);
    }
    
    const response = await uploadClient.post(API_ENDPOINTS.UPLOAD.CSV, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    // The existing endpoint now returns the queue response format
    return response.data as QueueUploadResponse;
  },

  // Resolve duplicates with user selection
  resolveDuplicates: async (file: File, resolution: DuplicateResolutionRequest, linkedinProfileCheck?: boolean, campaignId?: string): Promise<QueueUploadResponse> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('selectedLeads', JSON.stringify(resolution.selectedLeads));
    formData.append('excludedLeads', JSON.stringify(resolution.excludedLeads));
    formData.append('duplicateCheck', resolution.duplicateCheck.toString());
    formData.append('handleDuplicateResolution', 'true');
    
    if (linkedinProfileCheck !== undefined) {
      formData.append('linkedinProfileCheck', linkedinProfileCheck.toString());
    }
    if (campaignId) {
      formData.append('campaignId', campaignId);
    }
    
    const response = await uploadClient.post(API_ENDPOINTS.UPLOAD.CSV, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    // The server now returns a queue response for duplicate resolution
    return response.data as QueueUploadResponse;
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
    if (params.linkedinProfileCheck !== undefined) {
      formData.append('linkedinProfileCheck', params.linkedinProfileCheck.toString());
    }
    
    const response = await uploadClient.post(API_ENDPOINTS.UPLOAD.CSV, formData, {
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
    
    const response = await uploadClient.post(API_ENDPOINTS.UPLOAD.LEAD_LIST, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    return response.data;
  },

  // Upload email accounts CSV
  uploadEmailAccountsCSV: async (file: File): Promise<EmailAccountUploadResponse> => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await uploadClient.post(API_ENDPOINTS.UPLOAD.EMAIL_ACCOUNTS_CSV, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    return response.data;
  },

  // Poll job status
  getJobStatus: async (jobId: string): Promise<JobStatus> => {
    const response = await apiClient.get(API_ENDPOINTS.UPLOAD.JOB_STATUS(jobId));
    return response.data;
  },
};

// Utility functions
export const parseCSV = (csvText: string): string[][] => {
  const lines = csvText.split('\n');
  const result: string[][] = [];
  
  // Proper CSV parsing function that handles quoted fields and escaped quotes
  const parseCSVLine = (line: string): string[] => {
    const row: string[] = [];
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
        row.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    
    // Add the last field
    row.push(current.trim());
    return row;
  };
  
  for (const line of lines) {
    if (line.trim()) {
      result.push(parseCSVLine(line));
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
      if ((field === 'email' || field === 'name' || field === 'phone') && !value) {
        isValid = false;
        rowIssues.push(`Missing ${field}`);
      }

      // Basic email validation
      if (field === 'email' && value && !value.includes('@')) {
        isValid = false;
        rowIssues.push('Invalid email format');
      }

      // Basic phone validation - ensure it's not empty and has some content
      if (field === 'phone' && value && value.trim().length < 5) {
        isValid = false;
        rowIssues.push('Phone number too short (minimum 5 characters)');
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