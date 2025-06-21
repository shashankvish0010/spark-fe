import { useMutation } from '@tanstack/react-query';
import axios from 'axios';

interface UploadResponse {
  message: string;
  data: {
    fileName: string;
    fileUrl: string;
    size: number;
    mimetype: string;
    originalName: string;
  };
}

interface ProcessedUploadResponse {
  message: string;
  data: {
    fileName: string;
    fileUrl: string;
    size: number;
    processedRows: number;
  };
}

const API_URL = 'http://localhost:5000/api/v1/upload';

// Upload original CSV file
export const useUploadCSV = () => {
  return useMutation<UploadResponse, Error, File>({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await axios.post(`${API_URL}/csv`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      return response.data;
    },
  });
};

// Upload processed CSV file
export const useUploadProcessedCSV = () => {
  return useMutation<ProcessedUploadResponse, Error, { csvData: string[][]; originalFileName: string }>({
    mutationFn: async ({ csvData, originalFileName }: { csvData: string[][]; originalFileName: string }) => {
      const response = await axios.post(`${API_URL}/csv/processed`, {
        csvData,
        originalFileName,
      }, {
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      return response.data;
    },
  });
};

// CSV Processing utilities
export const parseCSV = (csvText: string): string[][] => {
  const lines = csvText.split('\n');
  const result: string[][] = [];
  
  for (const line of lines) {
    if (line.trim()) {
      // Simple CSV parsing - for production, consider using a proper CSV parser
      const row = line.split(',').map(cell => cell.trim().replace(/^"|"$/g, ''));
      result.push(row);
    }
  }
  
  return result;
};

export const processCSVData = (csvData: string[][], columnMapping: Record<string, string>) => {
  if (csvData.length === 0) return { processedData: [], validLeads: 0, flaggedLeads: 0, issues: [] };

  const headers = csvData[0];
  const rows = csvData.slice(1);
  
  // Create mapping of required fields to column indices
  const fieldMapping: Record<string, number> = {};
  Object.entries(columnMapping).forEach(([field, column]) => {
    if (column) {
      const columnIndex = headers.indexOf(column);
      if (columnIndex !== -1) {
        fieldMapping[field] = columnIndex;
      }
    }
  });

  const processedRows: string[][] = [];
  const issues: string[] = [];
  let validLeads = 0;
  let flaggedLeads = 0;

  // Create new headers based on mapping
  const newHeaders = Object.keys(columnMapping);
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