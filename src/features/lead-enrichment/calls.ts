import { apiClient } from '@/lib/api';

export interface EnrichmentRequest {
  leads: Array<{
    firstName: string;
    lastName: string;
    linkedinUrl: string;
    company?: string;
  }>;
  enrichmentConfig?: {
    linkedin: boolean;
    companyData: boolean;
    socialMedia: boolean;
    jobTitles: boolean;
    skills: boolean;
    education: boolean;
    news: boolean;
    contactInfo: boolean;
  };
  campaignId?: string;
  accountId?: string;
}

export interface EmailEnrichmentRequest {
  listId: string;
  campaignId?: string;
}

export interface EnrichmentResponse {
  success: boolean;
  jobId: string;
  enrichedFileUrl: string;
  stats: {
    totalProcessed: number;
    successful: number;
    failed: number;
    processingTime: number;
  };
  errors: Array<{
    lead: string;
    error: string;
  }>;
}

export interface EmailEnrichmentResponse {
  success: boolean;
  message: string;
  jobId: string;
  stats: {
    totalLeads: number;
    enrichedLeads: number;
    successRate: string;
  };
  fileUrl: string;
  enrichedData?: Array<{
    email: string;
    confidence: number;
    source: string;
    name: string;
    firstName: string;
    lastName: string;
    company: string;
    domain: string;
    position?: string;
    department?: string;
    seniority?: string;
    location?: string;
  }>;
}

export interface EnrichmentJob {
  id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  currentPhase?: string;
  enrichmentStats?: {
    totalLeads: number;
    enrichedLeads: number;
    failedLeads: number;
    newFieldsAdded: number;
    dataQuality: number;
    processingTime: number;
  };
  enrichedFileUrl?: string;
  errorMessage?: string;
  createdAt: string;
  completedAt?: string;
}

export interface EnrichmentStatusResponse {
  success: boolean;
  job: EnrichmentJob;
}

export interface UserEnrichmentJobsResponse {
  success: boolean;
  jobs: Array<{
    id: string;
    status: string;
    progress: number;
    enrichmentStats?: any;
    enrichedFileUrl?: string;
    createdAt: string;
    completedAt?: string;
  }>;
}

// API Calls
export const enrichmentCalls = {
  // Start lead enrichment process
  startEnrichment: async (data: EnrichmentRequest): Promise<EnrichmentResponse> => {
    const response = await apiClient.post('/api/v1/linkedin/enrich', data);
    return response.data;
  },

  // Get enrichment job status
  getEnrichmentStatus: async (jobId: string): Promise<EnrichmentStatusResponse> => {
    const response = await apiClient.get(`/api/v1/linkedin/enrichment/status/${jobId}`);
    return response.data;
  },

  // Get user's enrichment jobs
  getUserEnrichmentJobs: async (): Promise<UserEnrichmentJobsResponse> => {
    const response = await apiClient.get('/api/v1/linkedin/enrichment/jobs');
    return response.data;
  },

  // Download enriched CSV file
  downloadEnrichedCSV: async (fileUrl: string): Promise<Blob> => {
    const response = await fetch(fileUrl);
    if (!response.ok) {
      throw new Error('Failed to download enriched CSV');
    }
    return response.blob();
  },

  // Sales Navigator import
  importSalesNavigator: async (data: {
    salesNavigatorUrl: string;
    accountId?: string;
    listName?: string;
    limit?: number;
    exportOption?: 'emails_only' | 'all_leads';
  }): Promise<EnrichmentResponse> => {
    const response = await apiClient.post('/api/v1/linkedin/sales-navigator/import', data);
    return response.data;
  },

  // Get user lists
  getUserLists: async (): Promise<{
    success: boolean;
    lists: Array<{
      id: string;
      name: string;
      createdAt: string;
      leadCount: number;
      source: string;
      status: string;
      emailEnrichmentStatus?: string;
    }>;
  }> => {
    const response = await apiClient.get('/api/v1/linkedin/enrichment/lists');
    return response.data;
  },

  // Get list details with leads
  getListDetails: async (listId: string): Promise<{
    success: boolean;
    list: {
      id: string;
      name: string;
      createdAt: string;
      leadCount: number;
      source: string;
      status: string;
      leads: Array<{
        firstName: string;
        lastName: string;
        linkedinUrl: string;
        company: string;
        title: string;
        location: string;
        industry: string;
        companySize: string;
        experience: string;
        education: string;
        skills: string;
        profilePicture: string;
        connections: string;
        summary: string;
        currentPosition: string;
        previousPositions: string;
      }>;
    };
  }> => {
    const response = await apiClient.get(`/api/v1/linkedin/enrichment/lists/${listId}`);
    return response.data;
  },

  // Delete list
  deleteList: async (listId: string): Promise<{
    success: boolean;
    message: string;
  }> => {
    const response = await apiClient.delete(`/api/v1/linkedin/enrichment/lists/${listId}`);
    return response.data;
  },

  // Email enrichment
  startEmailEnrichment: async (data: EmailEnrichmentRequest): Promise<EmailEnrichmentResponse> => {
    const response = await apiClient.post('/api/v1/linkedin/email-enrichment', data);
    return response.data;
  },

  // Get email enrichment status
  getEmailEnrichmentStatus: async (jobId: string): Promise<{
    success: boolean;
    job: {
      id: string;
      status: string;
      totalLeads: number;
      enrichedLeads: number;
      successRate: number;
      createdAt: string;
      completedAt?: string;
      fileUrl: string;
    };
  }> => {
    const response = await apiClient.get(`/api/v1/linkedin/email-enrichment/status/${jobId}`);
    return response.data;
  },

  // Get user's email enrichment jobs
  getUserEmailEnrichmentJobs: async (): Promise<{
    success: boolean;
    jobs: Array<{
      id: string;
      status: string;
      totalLeads: number;
      enrichedLeads: number;
      successRate: number;
      createdAt: string;
      completedAt?: string;
      fileUrl: string;
    }>;
  }> => {
    const response = await apiClient.get('/api/v1/linkedin/email-enrichment/jobs');
    return response.data;
  },

  // Get daily usage stats
  getDailyUsage: async (): Promise<{
    success: boolean;
    usage: {
      totalLeadsToday: number;
      remainingQuota: number;
      dailyLimit: number;
      canProceed: boolean;
    };
  }> => {
    const response = await apiClient.get('/api/v1/linkedin/usage/daily');
    return response.data;
  },

  // Upload CSV file
  uploadCSV: async (file: File, listName?: string): Promise<{
    success: boolean;
    message: string;
    jobId: string;
    listId: string;
    leadCount: number;
    fileUrl: string;
  }> => {
    const formData = new FormData();
    formData.append('csvFile', file);
    if (listName) {
      formData.append('listName', listName);
    }

    const response = await apiClient.post('/api/v1/linkedin/csv/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};

