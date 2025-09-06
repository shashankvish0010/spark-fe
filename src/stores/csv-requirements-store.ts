import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CsvField {
  name: string;
  label: string;
  type: 'text' | 'email' | 'phone' | 'number' | 'date' | 'boolean';
  required: boolean;
  description?: string;
}

export interface ApolloFilters {
  company: string[];
  contact: string[];
  technology: string[];
  events: string[];
}

export interface LeadScoringCriteria {
  tier1: string;
  tier2: string;
  tier3: string;
}

export interface CsvFieldsSummary {
  requiredFields: number;
  recommendedFields: number;
  totalFields: number;
}

export interface CsvRequirements {
  campaignId: string;
  requiredFields: CsvField[];
  recommendedFields: CsvField[];
  apolloFilters: ApolloFilters;
  clayEnrichment: string[];
  leadScoringCriteria: LeadScoringCriteria;
  csvFieldsSummary: CsvFieldsSummary;
  reasoning: string;
  generatedAt: string;
}

interface CsvRequirementsState {
  csvRequirements: CsvRequirements | null;
  setCsvRequirements: (requirements: CsvRequirements) => void;
  clearCsvRequirements: () => void;
  getRequiredFields: () => CsvField[];
  getRecommendedFields: () => CsvField[];
  getFieldByName: (name: string) => CsvField | undefined;
  getApolloFilters: () => ApolloFilters | null;
  getClayEnrichment: () => string[];
  getLeadScoringCriteria: () => LeadScoringCriteria | null;
  getCsvFieldsSummary: () => CsvFieldsSummary | null;
  getReasoning: () => string | null;
  hasRequirements: () => boolean;
}

export const useCsvRequirementsStore = create<CsvRequirementsState>()(
  persist(
    (set, get) => ({
      csvRequirements: null,

      setCsvRequirements: (requirements: CsvRequirements) => {
        set({ csvRequirements: requirements });
      },

      clearCsvRequirements: () => {
        set({ csvRequirements: null });
        // Also clear from localStorage to ensure complete cleanup
        if (typeof window !== 'undefined') {
          localStorage.removeItem('csv-requirements-store');
        }
      },

      getRequiredFields: () => {
        const { csvRequirements } = get();
        return csvRequirements?.requiredFields || [];
      },

      getRecommendedFields: () => {
        const { csvRequirements } = get();
        return csvRequirements?.recommendedFields || [];
      },

      getFieldByName: (name: string) => {
        const { csvRequirements } = get();
        if (!csvRequirements) return undefined;
        
        const allFields = [...csvRequirements.requiredFields, ...csvRequirements.recommendedFields];
        return allFields.find(field => field.name === name);
      },

      getApolloFilters: () => {
        const { csvRequirements } = get();
        return csvRequirements?.apolloFilters || null;
      },

      getClayEnrichment: () => {
        const { csvRequirements } = get();
        return csvRequirements?.clayEnrichment || [];
      },

      getLeadScoringCriteria: () => {
        const { csvRequirements } = get();
        return csvRequirements?.leadScoringCriteria || null;
      },

      getCsvFieldsSummary: () => {
        const { csvRequirements } = get();
        return csvRequirements?.csvFieldsSummary || null;
      },

      getReasoning: () => {
        const { csvRequirements } = get();
        return csvRequirements?.reasoning || null;
      },

      hasRequirements: () => {
        const { csvRequirements } = get();
        return csvRequirements !== null;
      },
    }),
    {
      name: 'csv-requirements-store',
      // Persist CSV requirements data
      partialize: (state) => ({
        csvRequirements: state.csvRequirements,
      }),
    }
  )
);

