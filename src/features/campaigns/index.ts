// Re-export hooks
export * from './hooks';

// Re-export types and interfaces
export type {
  User,
  Campaign,
  CampaignConfig,
  CampaignMetrics,
  ConnectedChannels,
  AdvancedSettings,
  Sequence,
  CreateSequenceRequest,
  SequenceResponse,
  CreateUserScriptsRequest,
  UserScriptsResponse,
  CreateCampaignRequest,
  UpdateCampaignRequest,
  UpdateCampaignLeadListRequest,
  UpdateCampaignLeadListResponse,
  UpdateCampaignConfigRequest,
  UpdateCampaignConfigResponse,
  CampaignResponse,
  CampaignsResponse,
  CampaignDetailResponse,
  DeleteCampaignResponse,
  UpdateCampaignStatusResponse,
  CampaignMetricsData,
  CampaignMetricsResponse,
  // New campaign management types
  StartCampaignResponse,
  PauseCampaignResponse,
  CampaignStatusResponse,
  RunningCampaignsResponse,
  TriggerCampaignResponse,
  ExecutionHistoryItem,
  ExecutionHistoryResponse,
  // Campaign sequences types
  CampaignSequence,
  CampaignSequencesResponse,
  // Campaign analytics types
  EmailProgressNode,
  SMSProgressNode,
  CampaignAnalyticsTiming,
  CampaignAnalyticsData,
  CampaignAnalyticsResponse,
  CampaignAnalyticsResponseNew,
  CampaignAnalyticsDayData,
  // Campaign progress types
  CampaignProgressData,
  CampaignProgressResponse,
  CampaignChannelsProgressResponse,
  // Lead states types
  LeadState,
  CampaignLeadStatesResponse,
  LeadStatesFilters,
} from './calls';

// Re-export enums
export { CampaignStatus, ExecutionStatus, CampaignChannel } from './calls';

// Re-export query keys
export { campaignKeys } from './hooks';

// Re-export personalization hook
export { usePersonalizationProgress } from './hooks';

// Re-export analytics hooks
export { 
  useCampaignChannelsProgress, 
  useCampaignAnalytics,
  useCampaignProgress,
  useCampaignLeadStates,
} from './hooks';

// Re-export new API hooks
export { useUpdateSequence, useGetCampaignSequence, useUpdateUserScript } from './hooks'; 