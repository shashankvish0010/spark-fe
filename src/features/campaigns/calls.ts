import { apiClient, uploadClient, API_ENDPOINTS } from '@/lib/api';
import axios from 'axios';
import { CampaignChannelsResponse } from '../campaign-settings/calls';

// Types and Interfaces
export enum CampaignStatus {
  DRAFT = 'draft',
  RUNNING = 'running',
  PAUSED = 'paused',
  COMPLETED = 'completed'
}

export enum ExecutionStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  FAILED = 'failed',
  SKIPPED = 'skipped'
}

export enum CampaignChannel {
  EMAIL = 'email',
  LINKEDIN = 'linkedin',
  SMS = 'sms'
}

// AI Generate Types
export interface AIGenerateRequest {
  message: string;
  channel: 'email' | 'linkedin' | 'message';
  tone?: string;
  leadData?: Record<string, any>;
  scriptType?: 'custom' | 'ai_generated';
  campaignId?: string;
  saveScript?: boolean;
}

export interface AIGenerateResponse {
  success: boolean;
  response: string;
  metadata: {
    channel: string;
    tone?: string;
    timestamp: string;
    originalMessage: string;
    scriptSaved: boolean;
    requestId: string;
    processingTime: number;
  };
}

export interface ConnectedChannels {
  email: boolean;
  linkedin: boolean;
  sms: boolean;
}

export interface AdvancedSettings {
  autoStopOnReply: boolean;
  channelSpacing: boolean;
  personalization: boolean;
  trackEngagement: boolean;
}

export interface TimingConfig {
  startTime: string; // Format: "HH:MM"
  endTime: string; // Format: "HH:MM"
  activeDays: string[]; // Array of day names: ["monday", "tuesday", etc.]
  isActive: boolean;
}

export interface User {
  id: string;
  // ... other user fields
}

export interface CampaignConfig {
  channels?: CampaignChannel[];
  connectedChannels?: ConnectedChannels;
  dailyLimit?: number;
  startDate?: string; // ISO date string
  timeZone?: string;
  sendingWindow?: string; // "business-hours", "extended", "custom-hours"
  aiResponses?: boolean;
  trackEngagement?: boolean;
  clustering?: boolean;
  timing?: TimingConfig;
}

export interface CampaignMetrics {
  totalLeads: number;
  leadsCount: number; // Backend returns this field
  progress: number;
  sentCount: number;
  repliesCount: number;
  openRate: number;
  replyRate: string;
  dailyAverage: number;
  channelsActive: number;
  isActive: boolean;
  daysRunning: number;
  estimatedCompletion: number;
  
  // Channel-specific metrics
  emailsSent?: number;
  emailsDelivered?: number;
  emailsOpened?: number;
  emailsClicked?: number;
  emailsBounced?: number;
  emailsFailed?: number;
  emailReplyRate?: number;
  emailNegativeReplies?: number;
  emailNegativeReplyRate?: number;
  emailCallsBooked?: number;
  emailBestSubjectLine?: string;
  emailBestSubjectOpenRate?: number;
  emailBestSubjectOpens?: number;
  emailBestFirstMessageReplyRate?: number;
  emailBestFirstMessageReplies?: number;
  emailBestAIPromptReplyRate?: number;
  emailBestAIPromptCount?: number;
  avgTimeToOpen?: string;
  avgTimeToReply?: string;
  clickRate?: number;
  
  linkedinSent?: number;
  linkedinOpened?: number;
  linkedinConnectionRequests?: number;
  linkedinConnectionsAccepted?: number;
  linkedinConnectionRate?: number;
  linkedinMessages?: number;
  linkedinReplyRate?: number;
  linkedinNegativeReplies?: number;
  linkedinNegativeReplyRate?: number;
  linkedinCallsBooked?: number;
  linkedinProfileViews?: number;
  linkedinBestConnectionMessage?: string;
  linkedinBestConnectionRate?: number;
  linkedinBestConnectionReplies?: number;
  linkedinBestFirstMessageReplyRate?: number;
  linkedinBestFirstMessageReplies?: number;
  linkedinBestAIPromptAcceptanceRate?: number;
  linkedinBestAIPromptCount?: number;
  linkedinAvgTimeToConnect?: string;
  linkedinAvgTimeToReply?: string;
  
  smsSent?: number;
  smsDelivered?: number;
  smsFailed?: number;
  smsDeliveryRate?: number;
  smsReplyRate?: number;
  smsNegativeReplies?: number;
  smsNegativeReplyRate?: number;
  smsCallsBooked?: number;
  smsOptOuts?: number;
  smsOptOutRate?: number;
  smsFailureRate?: number;
  smsBestMessage?: string;
  smsBestReplyRate?: number;
  smsBestReplies?: number;
  smsBestFollowUpReplyRate?: number;
  smsBestFollowUpReplies?: number;
  smsBestAIPromptReplyRate?: number;
  smsBestAIPromptCount?: number;
  smsAvgTimeToReply?: string;
  smsAvgMessageLength?: number;
  
  // Overall metrics
  callsBooked?: number;
}

// LinkedIn Account interface
export interface LinkedInAccount {
  id: string;
  userId: string;
  profileUrl: string;
  accountId: string;
  firstName?: string;
  lastName?: string;
  isActive: boolean;
  connectionLimit?: number;
  profilePictureUrl?: string;
  premium: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Email Account interface
export interface EmailAccount {
  id: string;
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  imapUsername: string;
  imapPassword: string;
  imapHost: string;
  imapPort: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// SMS Account interface
export interface SMSAccount {
  id: string;
  userId: string;
  phoneNumber: string;
  provider: string;
  accountName?: string;
  isActive: boolean;
  dailyLimit?: number;
  campaignId?: string;
  createdAt: Date;
  updatedAt: Date;
}

// New interface for available accounts
export interface AvailableAccountsResponse {
  data: {
    connectedAccounts: {
      email: string[];
      sms: string[];
      linkedin: LinkedInAccount[];
    };
    totalAccounts: {
      email: number;
      sms: number;
      linkedin: number;
    };
    availableAccounts: {
      email: number;
      sms: number;
      linkedin: number;
    };
  };
}

// New interface for connected accounts with full details
export interface ConnectedAccountsByUserIdResponse {
  emailAccounts: EmailAccount[];
  smsAccounts: SMSAccount[];
  linkedinAccounts: LinkedInAccount[];
  totalAccounts: number;
}

// Delete connected accounts interfaces
export interface DeleteConnectedAccountsRequest {
  email: string[];
  sms: string[];
  linkedin: string[];
}

export interface DeleteConnectedAccountsResponse {
  success: boolean;
  message: string;
  deletedAccounts?: {
    email?: string[];
    sms?: string[];
    linkedin?: string[];
  };
  errors?: string[];
}

export interface DeleteConnectedAccountsConflictResponse {
  error: string;
  conflictingAccounts: {
    email: string[];
    sms: string[];
    linkedin: string[];
  };
}

export interface LeadListHeadersResponse {
  success: boolean;
  headers: string[];
}

// New interface for campaign daily limit
export interface CampaignDailyLimitResponse {
  success: boolean;
  data: {
    campaignId?: string;
    campaignName?: string;
    dailyLimit: number;
    connectedEmailAccounts: Array<{
      email: string;
      dailyLimit: number;
      emailsSent: number;
      remainingQuota: number;
      isAvailable: boolean;
      lastUsedAt: string;
      cooldownUntil: string | null;
    }>;
    totalDailyLimit: number;
    totalConnectedAccounts: number;
    date?: string;
    message?: string; // For special cases like "No email channels connected"
  };
}

// Campaign Channels Progress Types
export interface ChannelQueueStatus {
  pending: number;
  processing: number;
  sent: number;
  failed: number;
  rateLimited: number;
}

export interface ChannelEngagement {
  delivered: number;
  replyRate: number;
  replyCount: number;
}

export interface ChannelStep {
  stepId: string;
  stepName: string;
  isFollowUp: boolean;
  totalLeads: number;
  outreachCount: number;
  percentage: number;
  lastSentAt: string | null;
  queueStatus: ChannelQueueStatus;
  engagement: ChannelEngagement;
}

// Add new types for LinkedIn conditional flows
export interface LinkedInConditionalStep extends ChannelStep {
  type?: string; // 'linkedin_message', 'connection_request', etc.
}

export interface LinkedInConditionalFlows {
  [conditionType: string]: { // e.g., 'connection_accepted', 'open_profile'
    yes: LinkedInConditionalStep[];
    no: LinkedInConditionalStep[];
  };
}

export interface ChannelData {
  enabled: boolean;
  totalLeads: number;
  steps: ChannelStep[];
  conditionalFlows?: LinkedInConditionalFlows; // Add this for LinkedIn
}

export interface ChannelTotals {
  totalSteps: number;
  totalOutreach: number;
  totalReplies: number;
  averageReplyRate: number;
}

export interface OverallMetrics {
  totalLeads: number;
  totalOutreach: number;
  totalReplies: number;
  overallReplyRate: number;
  totalSteps: number;
  currentStep: string;
  status: string;
  currentPhase: string;
  progressPercentage: number;
  emailsDelivered: number;
  emailsBounced: number;
  emailsOpened: number;
  emailsClicked: number;
  deliveryRate: number;
  openRate: number;
  clickRate: number;
}

// Updated CampaignChannelsProgressResponse to match new API structure
export interface CampaignChannelsProgressResponse {
  success: boolean;
  data: {
    channels: {
      email: { steps: ChannelStep[] };
      linkedin: { steps: ChannelStep[]; conditionalFlows?: LinkedInConditionalFlows };
    };
    overallMetrics: {
      totalLeads: number;
      totalReplies: number;
    };
  };
}

// Keep old interface for backward compatibility if needed elsewhere
export interface CampaignChannelsProgressResponseLegacy {
  success: boolean;
  data: {
    campaignId: string;
    campaignName: string;
    overallMetrics: OverallMetrics;
    channelTotals: {
      email: ChannelTotals;
      sms: ChannelTotals;
      linkedin: ChannelTotals;
    };
    channels: {
      email: ChannelData;
      sms: ChannelData;
      linkedin: ChannelData;
    };
    lastUpdated: string;
    nextExecutionTime: string;
    estimatedTimeRemaining: number;
    isActive: boolean;
    canPoll: boolean;
  };
}

export interface Campaign {
  id: string;
  name: string;
  description?: string;
  leadListUrl?: string;
  status: CampaignStatus;
  lastExecutionTime: string;
  nextExecutionTime: string;
  createdAt: string; // datetime string from API
  config?: CampaignConfig;
  metrics?: CampaignMetrics;
  sequences?: any[];
  personalizationJobId?: string; // Job ID for personalization progress tracking
}

export interface Sequence {
  id: string;
  name?: string;
  description?: string;
}

export interface CreateSequenceRequest {
  id?: string;
  name: string;
  description?: string;
  payload?: {
    steps: any[];
    config: {
      startTrigger: string;
      maxExecutionTime?: number;
      timezone?: string;
      allowWeekends?: boolean;
      allowedHours?: {
        start: string;
        end: string;
      };
    };
  };
}

export interface SequenceResponse {
  message: string;
  sequence: {
    id: string;
    name: string;
    sequence?: any;
    createdAt: string;
    updatedAt: string;
  };
}

export interface CreateUserScriptsRequest {
  message: string;
  messageType?: 'custom' | 'ai';
  messageFormat?: 'html' | 'text';
  channel?: 'email' | 'linkedin' | 'sms';
  subject?: string;
}

export interface UserScriptsResponse {
  message: string;
  data: {
    id: string;
    messageId: string;
    message: string;
    messageType: 'custom' | 'ai_generated';
    messageFormat?: 'html' | 'text';
    channel?: 'email' | 'linkedin' | 'sms';
    subject?: string;
    createdAt: string;
  };
}

export interface CreateCampaignRequest {
  name: string;
  description?: string;
  sequenceId?: string;
}

export interface UpdateCampaignRequest {
  name?: string;
  description?: string;
  channels?: CampaignChannel[];
  connectedChannels?: {
    email: boolean;
    linkedin: boolean;
    sms: boolean;
  };
  dailyLimit?: number;
  startDate?: string; // ISO date
  timeZone?: string;
  sendingWindow?: string; // "business-hours", "extended", "custom-hours"
  advancedSettings?: {
    autoStopOnReply: boolean;
    channelSpacing: boolean;
    personalization: boolean;
    trackEngagement: boolean;
  };
  timing?: TimingConfig;
  sequences?: any[];
  sequenceId?: string;
  status?: string;
  leadListUrl?: string;
}

export interface UpdateCampaignLeadListRequest {
  processedFileUrl?: string;
  originalFileUrl?: string;
  totalLeads?: number;
  validLeads?: number;
  invalidLeads?: number;
}

// New campaign management interfaces
export interface StartCampaignResponse {
  success: boolean;
  message: string;
  campaign: {
    id: string;
    name: string;
    status: CampaignStatus;
    startDate: string;
    timezone: string;
  };
}

export interface PauseCampaignResponse {
  success: boolean;
  message: string;
}

export interface CampaignStatusResponse {
  success: boolean;
  campaign: {
    id: string;
    name: string;
    status: CampaignStatus;
    outreachStarted: boolean;
    lastExecutionTime: string;
    nextExecutionTime: string;
    statistics: {
      total: number;
      completed: number;
      failed: number;
      pending: number;
      successRate: number;
    };
  };
}

export interface RunningCampaignsResponse {
  success: boolean;
  campaigns: Array<{
    id: string;
    name: string;
    status: CampaignStatus;
    outreachStarted: boolean;
    lastExecutionTime: string;
    nextExecutionTime: string;
    config: {
      startDate: string;
      timezone: string;
      sendingWindow: string;
    };
  }>;
}

export interface TriggerCampaignResponse {
  success: boolean;
  message: string;
}

export interface ExecutionHistoryItem {
  id: string;
  stepId: string;
  leadEmail: string;
  status: ExecutionStatus;
  scheduledTime: string;
  executedTime: string;
  retryCount: number;
  errorMessage: string | null;
}

export interface ExecutionHistoryResponse {
  success: boolean;
  executions: ExecutionHistoryItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

// Response interfaces matching backend structure
export interface CampaignResponse {
  message: string;
  data: Campaign;
}

export interface CampaignsResponse {
  data: Campaign[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface CampaignDetailResponse {
  data: Campaign;
}

export interface DeleteCampaignResponse {
  message: string;
}

export interface UpdateCampaignStatusResponse {
  message: string;
  data: Campaign;
}

export interface UpdateCampaignLeadListResponse {
  message: string;
  data: {
    campaignId: string;
    leadListUrl: string;
    uploadResults: {
      originalFileUrl?: string;
      processedFileUrl?: string;
      totalLeads: number;
      validLeads: number;
      invalidLeads: number;
    };
    config?: CampaignConfig;
    metrics?: CampaignMetrics;
    categorizationJob?: {
      jobId: string;
      status: 'queued';
      message: string;
    } | null; // null when clustering is disabled
  };
}

// New interface for lead categorization job status
export interface LeadCategorizationJobStatus {
  success: boolean;
  data: {
    id: string;
    status: 'pending' | 'processing' | 'completed' | 'failed';
    currentPhase: 'initializing' | 'downloading_file' | 'processing_leads' | 'categorizing_leads' | 'uploading_results' | 'completed';
    phaseMessage: string;
    progress: number;
    totalLeads: number;
    processedLeads: number;
    categorizedLeads: number;
    startedAt: string;
    completedAt?: string;
    errorMessage?: string | null;
    result?: {
      processingTime: number;
      summary: string;
      categorizationStats: {
        totalLeads: number;
        tier1Count: number;
        tier2Count: number;
        tier3Count: number;
        invalidLeads: number;
      };
      // Include the original validation and processing data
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
      validation?: {
        total: number;
        valid: number;
        invalid: number;
        validationReasons: {
          valid: number;
          invalid_syntax: number;
          domain_not_reachable: number;
          no_mx_record: number;
        };
      };
      duplicates?: {
        hasDuplicates: boolean;
        duplicates: Array<{
          firstname: string;
          lastname: string;
          email: string;
          usedInCampaigns: Array<{
            name: string;
            campaignId: string;
          }>;
        }>;
        totalLeads: number;
        duplicatesCount: number;
        uniqueLeadsCount: number;
      };
    };
  };
}

export interface CampaignMetricsData {
  totalLeads: number;
  leadsCount: number; // Backend returns this field
  progress: number;
  sentCount: number;
  repliesCount: number;
  openRate: number;
  replyRate: string;
  dailyAverage: number;
  channelsActive: number;
  isActive: boolean;
  daysRunning: number;
  estimatedCompletion: number;
  
  // Channel-specific metrics
  emailsSent?: number;
  emailsDelivered?: number;
  emailsOpened?: number;
  emailsClicked?: number;
  emailsBounced?: number;
  emailsFailed?: number;
  emailReplyRate?: number;
  emailNegativeReplies?: number;
  emailNegativeReplyRate?: number;
  emailCallsBooked?: number;
  emailBestSubjectLine?: string;
  emailBestSubjectOpenRate?: number;
  emailBestSubjectOpens?: number;
  emailBestFirstMessageReplyRate?: number;
  emailBestFirstMessageReplies?: number;
  emailBestAIPromptReplyRate?: number;
  emailBestAIPromptCount?: number;
  avgTimeToOpen?: string;
  avgTimeToReply?: string;
  clickRate?: number;
  
  linkedinSent?: number;
  linkedinOpened?: number;
  linkedinConnectionRequests?: number;
  linkedinConnectionsAccepted?: number;
  linkedinConnectionRate?: number;
  linkedinMessages?: number;
  linkedinReplyRate?: number;
  linkedinNegativeReplies?: number;
  linkedinNegativeReplyRate?: number;
  linkedinCallsBooked?: number;
  linkedinProfileViews?: number;
  linkedinBestConnectionMessage?: string;
  linkedinBestConnectionRate?: number;
  linkedinBestConnectionReplies?: number;
  linkedinBestFirstMessageReplyRate?: number;
  linkedinBestFirstMessageReplies?: number;
  linkedinBestAIPromptAcceptanceRate?: number;
  linkedinBestAIPromptCount?: number;
  linkedinAvgTimeToConnect?: string;
  linkedinAvgTimeToReply?: string;
  
  smsSent?: number;
  smsDelivered?: number;
  smsFailed?: number;
  smsDeliveryRate?: number;
  smsReplyRate?: number;
  smsNegativeReplies?: number;
  smsNegativeReplyRate?: number;
  smsCallsBooked?: number;
  smsOptOuts?: number;
  smsOptOutRate?: number;
  smsFailureRate?: number;
  smsBestMessage?: string;
  smsBestReplyRate?: number;
  smsBestReplies?: number;
  smsBestFollowUpReplyRate?: number;
  smsBestFollowUpReplies?: number;
  smsBestAIPromptReplyRate?: number;
  smsBestAIPromptCount?: number;
  smsAvgTimeToReply?: string;
  smsAvgMessageLength?: number;
  
  // Overall metrics
  callsBooked?: number;
}

export interface CampaignMetricsResponse {
  data: {
    campaign: Campaign;
    metrics: CampaignMetricsData;
    config: CampaignConfig;
  };
}

export interface UpdateCampaignConfigRequest {
  dailyLimit?: number;
  aiResponses?: boolean;
  trackEngagement?: boolean;
  clustering?: boolean;
}

export interface UpdateCampaignConfigResponse {
  success: boolean;
  message: string;
  data: {
    campaignId: string;
    config: {
      dailyLimit: number;
      aiResponses: boolean;
      trackEngagement: boolean;
      clustering: boolean;
      updatedAt: string;
    };
  };
}

// New interface for campaign sequences
export interface CampaignSequence {
  id: string;
  name?: string;
  sequence: any[];
  createdAt: string;
  updatedAt: string;
}

export interface CampaignSequencesResponse {
  data: CampaignSequence[];
}

// Personalization Progress Types
export interface PersonalizationJobProgress {
  id: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  progress: number;
  currentPhase: string;
  phaseMessage: string;
  totalLeads: number;
  processedLeads: number;
  tier1Leads: number;
  tier2Leads: number;
  tier3Leads: number;
  startedAt: string | null;
  completedAt: string | null;
  errorMessage: string | null;
  result: any | null;
}

export interface PersonalizationProgressResponse {
  success: boolean;
  message: string;
  data: PersonalizationJobProgress;
}

// Campaign Analytics API Types
export interface EmailProgressNode {
  nodeId: string;
  nodeName: string;
  totalLeads: number;
  reachedLeads: number;
  progressPercentage: number;
  sentEmails: number;
  failedEmails: number;
  deliveredEmails: number;
  openedEmails: number;
  clickedEmails: number;
  repliesReceived: number;
  isFollowUp: boolean;
  lastSentAt: Date;
}

export interface SMSProgressNode {
  nodeId: string;
  nodeName: string;
  totalLeads: number;
  reachedLeads: number;
  progressPercentage: number;
  sentSMS: number;
  failedSMS: number;
  deliveredSMS: number;
  repliesReceived: number;
  isFollowUp: boolean;
  lastSentAt: Date;
}

export interface ReplyTracking {
    emailReplies: number,
    smsReplies: number,
    totalReplies: number,
    uniqueRepliers: number,
    emailReplyRate: number,
    smsReplyRate: number,
    overallReplyRate: number
}

export interface CampaignAnalyticsTiming {
  startedAt: Date;
  completedAt: Date;
  lastUpdated: Date;
  nextExecutionTime: Date;
}

export interface CampaignAnalyticsData {
  campaignId: string;
  campaignName: string;
  status: string;
  currentPhase: string;
  overallProgress: number;
  totalLeads: number;
  processedLeads: number;
  totalNodes: number;
  emailProgress: EmailProgressNode[];
  smsProgress: SMSProgressNode[];
  replyTracking: ReplyTracking;
  timing: CampaignAnalyticsTiming;
}

export interface CampaignAnalyticsResponse {
  success: boolean;
  data: CampaignAnalyticsData;
}

// New CampaignAnalytics types for date-based analytics endpoint
export interface CampaignAnalyticsDayData {
  date: string;
  emailsSent: number;
  linkedInConnectionsSent: number;
  linkedInMessagesSent: number;
  inMailsSent: number;
  connectionAccepted: number;
  repliesReceived: number;
  emailReplies: number;
  linkedInReplies: number;
  leadsCompleted: number;
}

export interface CampaignAnalyticsResponseNew {
  success: boolean;
  campaignId: string;
  campaignName: string;
  startDate: string;
  endDate: string;
  analytics: CampaignAnalyticsDayData[];
}

// Lead States API Types
export interface LeadState {
  // === CORE IDENTIFIERS (Always Required) ===
  email: string;
  user_provider_id: string;
  primaryIdentifier: string;
  
  // === CAMPAIGN EXECUTION STATE (System-managed) ===
  campaignStatus: string;  // 'pending' | 'active' | 'completed' | 'replied' | 'bounced' | 'failed'
  currentNode: string;      // e.g., 'node_2'
  stepsCompleted: string;
  totalSteps: string;
  lastExecutedAt: string;
  completedAt: string;
  repliedAt: string;
  replyChannel: string;     // 'email' | 'linkedin' | null
  
  // === ENRICHMENT TRACKING (System-managed) ===
  enrichmentStatus: string;
  enrichmentAttempts: string;
  lastEnrichmentAttempt: string;
  
  // === METADATA ===
  createdAt: string;
  
  // === DYNAMIC CSV COLUMNS ===
  // All other CSV columns (firstName, lastName, company, etc.) are mapped here
  [key: string]: string;
}

export interface CampaignLeadStatesResponse {
  success: boolean;
  campaignId: string;
  status?: string;
  limit: number;
  offset: number;
  leads: LeadState[];
  total?: number; // Total count for pagination
}

export interface LeadStatesFilters {
  status?: 'pending' | 'active' | 'completed' | 'replied' | 'bounced' | 'failed' | 'all';
  limit?: number;
  offset?: number;
  search?: string;  // Client-side filter
}

// Campaign Progress API Types
export const ProgressStatus = {
  PENDING: 'pending',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  FAILED: 'failed',
  PAUSED: 'paused'
} as const;

export type ProgressStatusType = typeof ProgressStatus[keyof typeof ProgressStatus];

export const ExecutionPhase = {
  INITIALIZATION: 'initialization',
  ORIGINAL_EMAILS: 'original_emails',
  FOLLOW_UPS: 'follow_ups',
  COMPLETED: 'completed'
} as const;

export interface EmailProgressStep {
  stepId: string;
  stepName: string;
  totalLeads: number;
  sentLeads: number;
  percentage: number;
  contribution: number;
  isFollowUp: boolean;
  lastSentAt: string | null;
}

// Updated CampaignProgressData to match new API structure
export interface CampaignProgressData {
  campaignId: string;
  status: string;
  currentPhase: string;
  progress: {
    percentage: number;
    totalLeads: number;
    processedLeads: number;
    activeLeads: number;
    completedLeads: number;
    repliedLeads: number;
    failedLeads: number;
    emailsSent: number;
    emailsFailed: number;
    emailsQueued: number;
    emailsDelivered: number;
    emailsBounced: number;
    emailsOpened: number;
    emailsClicked: number;
    repliesReceived: number;
    linkedinConnectionsSent: number;
    linkedinConnectionsAccepted: number;
    linkedinMessagesSent: number;
    linkedinInMailsSent: number;
    linkedinFailed: number;
    linkedinRepliesReceived: number;
  };
  enhancedProgress: {
    overallPercentage: number;
    totalSteps: number;
    emailProgress: any[];
    linkedinProgress: any[];
    linkedinActionProgress: any[];
    inmailProgress: any[];
    smsProgress: any[];
  };
  timing: {
    startedAt: string | null;
    completedAt: string | null;
    lastUpdated: string;
    nextExecutionTime: string;
    lastExecutionTime: string;
    estimatedTimeRemaining: number | null;
  };
  performance: {
    averageEmailsPerMinute: number;
    openRate: number;
    clickRate: number;
    replyRate: number;
    bounceRate: number;
    linkedinAcceptanceRate: number;
    linkedinReplyRate: number;
  };
  campaign: {
    name: string;
    processingMethod: string | null;
    isFollowUpDay: boolean;
    currentStepId: string | null;
  };
  error: string | null;
  retryCount: number;
}

// Keep old interface for backward compatibility if needed elsewhere
export interface CampaignProgressDataLegacy {
  campaignId: string;
  status: ProgressStatusType;
  currentPhase: keyof typeof ExecutionPhase;
  progress: {
    percentage: number;
    totalLeads: number;
    processedLeads: number;
    emailsSent: number;
    emailsFailed: number;
    emailsQueued: number;
    emailsDelivered: number;
    emailsBounced: number;
    emailsOpened: number;
    emailsClicked: number;
    repliesReceived: number;
  };
  enhancedProgress: {
    overallPercentage: number;
    totalSteps: number;
    emailProgress: EmailProgressStep[];
  };
  timing: {
    startedAt: string;
    completedAt: string | null;
    lastUpdated: string;
    nextExecutionTime: string;
    estimatedTimeRemaining: number;
  };
  performance: {
    averageEmailsPerMinute: number;
    openRate: number;
    clickRate: number;
    replyRate: number;
    bounceRate: number;
  };
  campaign: {
    name: string;
    processingMethod: string;
    isFollowUpDay: boolean;
    currentStepId: string;
  };
  error: string | null;
  retryCount: number;
}

export interface CampaignProgressResponse {
  success: boolean;
  data: CampaignProgressData;
}

// API Calls
export const campaignCalls = {
  // Create a new campaign
  createCampaign: async (data: CreateCampaignRequest): Promise<CampaignResponse> => {
    const response = await apiClient.post(API_ENDPOINTS.CAMPAIGNS.BASE, data, {
      timeout: 60000 // 60 seconds for campaign creation
    });
    return response.data;
  },

  // Create a new sequence (as part of campaigns)
  createCampaignSequence: async (data: CreateSequenceRequest): Promise<SequenceResponse> => {
    const response = await apiClient.post(`${API_ENDPOINTS.CAMPAIGNS.BASE}/${data.id}/sequence`, data, {
      timeout: 60000 // 60 seconds for sequence creation
    });
    return response.data;
  },

  createSequence: async (data: CreateSequenceRequest): Promise<SequenceResponse> => {
    const response = await apiClient.post(`${API_ENDPOINTS.CAMPAIGNS.BASE}/sequences`, data);
    return response.data;
  },

  // Create user scripts
  createUserScripts: async (data: CreateUserScriptsRequest): Promise<UserScriptsResponse> => {
    const response = await apiClient.post(`${API_ENDPOINTS.CAMPAIGNS.BASE}/scripts`, data);
    return response.data;
  },

  sendCampaigns: async (id: string): Promise<CampaignResponse> => {
    const response = await apiClient.post(`${API_ENDPOINTS.CAMPAIGNS.BASE}/${id}/outreach`);
    return response.data;
  },

  // Get all campaigns for the authenticated user
  getCampaigns: async (params?: {
    status?: string;
    page?: number;
    limit?: number;
  }): Promise<CampaignsResponse> => {
    const response = await apiClient.get(API_ENDPOINTS.CAMPAIGNS.BASE, { params , timeout: 60000 });
    return response.data;
  },

  // Get a specific campaign by ID
  getCampaignById: async (id: string): Promise<CampaignDetailResponse> => {
    const response = await apiClient.get(API_ENDPOINTS.CAMPAIGNS.BY_ID(id));
    return response.data;
  },

  // Update a campaign
  updateCampaign: async (id: string, data: Partial<UpdateCampaignRequest>): Promise<CampaignResponse> => {
    const response = await apiClient.put(API_ENDPOINTS.CAMPAIGNS.BY_ID(id), data);
    return response.data;
  },

  // Delete a campaign
  deleteCampaign: async (id: string): Promise<DeleteCampaignResponse> => {
    const response = await apiClient.delete(API_ENDPOINTS.CAMPAIGNS.BY_ID(id));
    return response.data;
  },

  // Update campaign status (play/pause/stop)
  updateCampaignStatus: async (id: string, status: CampaignStatus): Promise<UpdateCampaignStatusResponse> => {
    // Use a longer timeout for campaign status updates as they can take time
    const response = await apiClient.patch(API_ENDPOINTS.CAMPAIGNS.STATUS(id), { status }, {
      timeout: 60000 // 60 seconds for campaign status operations
    });
    return response.data;
  },

  // Get campaign metrics and analytics
  getCampaignMetrics: async (id: string): Promise<CampaignMetricsResponse> => {
    const response = await apiClient.get(API_ENDPOINTS.CAMPAIGNS.METRICS(id));
    return response.data;
  },

  // Sync campaign channels
  syncCampaignChannels: async (id: string, data: {
    emails: string[];
    sms: string[];
    linkedinAccounts: string[];
  }): Promise<{
    message: string;
    data: {
      campaignId: string;
      emails: string[];
      sms: string[];
      linkedin: string[];
    };
  }> => {
    const response = await apiClient.post(API_ENDPOINTS.CAMPAIGNS.CHANNELS(id), data);
    return response.data;
  },

  // Sync campaign config
  syncCampaignConfig: async (id: string, data: {
    channels?: CampaignChannel[];
    emailConnected?: boolean;
    linkedinConnected?: boolean;
    smsConnected?: boolean;
    dailyLimit?: number;
    startDate?: string;
    timeZone?: string;
    sendingWindow?: string;
    language?: string;
    autoStopOnReply?: boolean;
    channelSpacing?: boolean;
    personalization?: boolean;
    trackEngagement?: boolean;
    aiResponses?: boolean;
    timing?: {
      startTime: string;
      endTime: string;
      activeDays: string[];
      isActive: boolean;
    };
  }): Promise<{
    message: string;
    data: any; // campaign config object
  }> => {
    const response = await apiClient.post(API_ENDPOINTS.CAMPAIGNS.CONFIG(id), data, {
      timeout: 60000 // 60 seconds for campaign config operations
    });
    return response.data;
  },

  // Update campaign lead list
  updateCampaignLeadList: async (id: string, data: UpdateCampaignLeadListRequest): Promise<UpdateCampaignLeadListResponse> => {
    // Use the campaigns endpoint for updating lead lists
    const response = await apiClient.post(API_ENDPOINTS.CAMPAIGNS.LEAD_LIST(id), data);
    return response.data;
  },

  getCampaignChannels: async (id: string): Promise<CampaignChannelsResponse> => {
    const response = await apiClient.get(API_ENDPOINTS.CAMPAIGNS.CHANNELS(id));
    return response.data;
  },

  // Get lead categorization job status
  getLeadCategorizationJobStatus: async (jobId: string): Promise<LeadCategorizationJobStatus> => {
    const response = await apiClient.get(`/api/campaigns/lead-categorization/${jobId}/status`);
    return response.data;
  },

  // Update campaign config (basic settings)
  updateCampaignConfig: async (id: string, data: UpdateCampaignConfigRequest): Promise<UpdateCampaignConfigResponse> => {
    const response = await apiClient.put(API_ENDPOINTS.CAMPAIGNS.CONFIG(id), data);
    return response.data;
  },

  // New campaign management API calls
  startCampaign: async (campaignId: string): Promise<StartCampaignResponse> => {
    const response = await apiClient.post(API_ENDPOINTS.CAMPAIGNS.START(campaignId), {}, {
      timeout: 60000 // 60 seconds for campaign start
    });
    return response.data;
  },

  pauseCampaign: async (campaignId: string): Promise<PauseCampaignResponse> => {
    const response = await apiClient.post(API_ENDPOINTS.CAMPAIGNS.PAUSE(campaignId), {}, {
      timeout: 60000 // 60 seconds for campaign pause
    });
    return response.data;
  },

  getCampaignStatus: async (campaignId: string): Promise<CampaignStatusResponse> => {
    const response = await apiClient.get(API_ENDPOINTS.CAMPAIGNS.STATUS(campaignId));
    return response.data;
  },

  getRunningCampaigns: async (): Promise<RunningCampaignsResponse> => {
    const response = await apiClient.get(API_ENDPOINTS.CAMPAIGNS.RUNNING);
    return response.data;
  },

  triggerCampaignExecution: async (campaignId: string): Promise<TriggerCampaignResponse> => {
    const response = await apiClient.post(API_ENDPOINTS.CAMPAIGNS.TRIGGER(campaignId));
    return response.data;
  },

  // Get execution history
  getExecutionHistory: async (campaignId: string, params?: {
    page?: number;
    limit?: number;
  }): Promise<ExecutionHistoryResponse> => {
    const response = await apiClient.get(API_ENDPOINTS.CAMPAIGNS.EXECUTIONS(campaignId), { params });
    return response.data;
  },

  // Get campaign sequences
  getCampaignSequences: async (): Promise<CampaignSequencesResponse> => {
    const response = await apiClient.get(API_ENDPOINTS.CAMPAIGNS.SEQUENCES);
    return response.data;
  },

  // Get personalization job progress
  getPersonalizationProgress: async (jobId: string): Promise<PersonalizationProgressResponse> => {
    const response = await apiClient.get(API_ENDPOINTS.PERSONALIZATION.PROGRESS(jobId));
    return response.data;
  },

  // Get campaign progress (for polling)
  getCampaignProgress: async (campaignId: string): Promise<CampaignProgressResponse> => {
    const response = await apiClient.get(API_ENDPOINTS.CAMPAIGNS.PROGRESS(campaignId));
    return response.data;
  },

  // NEW: Update sequence API
  updateSequence: async (campaignId: string, data: CreateSequenceRequest): Promise<SequenceResponse> => {
    try {
      console.log('🔍 updateSequence called with:', { campaignId, data });
      console.log('🔍 Endpoint:', API_ENDPOINTS.CAMPAIGNS.EDIT_SEQUENCE(campaignId));
      
      // Use the dedicated edit-sequence endpoint
      const response = await apiClient.put(API_ENDPOINTS.CAMPAIGNS.EDIT_SEQUENCE(campaignId), data);
      console.log('✅ updateSequence response:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ updateSequence error:', error);
      throw error;
    }
  },

  // NEW: Get campaign sequence API
  getCampaignSequence: async (campaignId: string): Promise<SequenceResponse> => {
    const response = await apiClient.get(`${API_ENDPOINTS.CAMPAIGNS.BASE}/campaign/sequence/${campaignId}`);
    return response.data;
  },

  // NEW: Update user script API
  updateUserScript: async (scriptId: string, data: CreateUserScriptsRequest): Promise<UserScriptsResponse> => {
    const response = await apiClient.put(`${API_ENDPOINTS.CAMPAIGNS.BASE}/${scriptId}/script`, data);
    return response.data;
  },



  // // Get campaign sequences
  // getCampaignSequences: async (): Promise<CampaignSequencesResponse> => {
  //   const response = await apiClient.get(API_ENDPOINTS.CAMPAIGNS.SEQUENCES);
  //   return response.data;
  // },

  // // Get personalization job progress
  // getPersonalizationProgress: async (jobId: string): Promise<PersonalizationProgressResponse> => {
  //   const response = await apiClient.get(API_ENDPOINTS.PERSONALIZATION.PROGRESS(jobId));
  //   return response.data;
  // },



  // AI Generate
  generateAI: async (data: AIGenerateRequest): Promise<AIGenerateResponse> => {
    const response = await apiClient.post(API_ENDPOINTS.AI.GENERATE, data);
    return response.data;
  },

  getUserConnectedAccounts: async (): Promise<AvailableAccountsResponse> => {
    const response = await apiClient.get(API_ENDPOINTS.CAMPAIGNS.USER_CONNECTED_ACCOUNTS);
    return response.data;
  },

  // Get user available accounts for campaigns
  getUserAvailableAccounts: async (): Promise<AvailableAccountsResponse> => {
    const response = await apiClient.get(API_ENDPOINTS.CAMPAIGNS.USER_AVAILABLE_ACCOUNTS);
    return response.data;
  },

  // Get campaign daily limit
  getCampaignDailyLimit: async (id: string): Promise<CampaignDailyLimitResponse> => {
    const response = await apiClient.get(API_ENDPOINTS.CAMPAIGNS.DAILY_LIMIT(id));
    return response.data;
  },

  // Get campaign analytics
  getCampaignChannelsProgress: async (campaignId: string): Promise<CampaignChannelsProgressResponse> => {
    const response = await apiClient.get(API_ENDPOINTS.CAMPAIGNS.CHANNELS_PROGRESS(campaignId));
    return response.data;
  },

  // Get campaign analytics with date-based metrics
  getCampaignAnalytics: async (campaignId: string): Promise<CampaignAnalyticsResponseNew> => {
    const response = await apiClient.get(API_ENDPOINTS.CAMPAIGNS.ANALYTICS(campaignId));
    return response.data;
  },

  // Get campaign lead states
  getCampaignLeadStates: async (
    campaignId: string,
    filters?: LeadStatesFilters
  ): Promise<CampaignLeadStatesResponse> => {
    const params = new URLSearchParams();
    if (filters?.status && filters.status !== 'all') params.append('status', filters.status);
    if (filters?.limit) params.append('limit', filters.limit.toString());
    if (filters?.offset) params.append('offset', filters.offset.toString());
    
    const url = `${API_ENDPOINTS.CAMPAIGNS.LEAD_STATES(campaignId)}${params.toString() ? `?${params.toString()}` : ''}`;
    const response = await apiClient.get(url);
    return response.data;
  },

  // Delete connected accounts
  deleteConnectedAccounts: async (data: DeleteConnectedAccountsRequest): Promise<DeleteConnectedAccountsResponse> => {
    try {
      const url = `${API_ENDPOINTS.CAMPAIGNS.USER_CONNECTED_ACCOUNTS}`;
      const response = await apiClient.delete(url, { data });
      return response.data.error ? response.data.error : response.data;
    } catch (error: any) {
      // Handle other errors
      throw error;
    }
  },

  // Get lead list headers
  getLeadListHeaders: async (campaignId: string): Promise<LeadListHeadersResponse> => {
    const response = await apiClient.get(API_ENDPOINTS.CAMPAIGNS.LEAD_LIST_HEADERS(campaignId));
    return response.data;
  },
}; 