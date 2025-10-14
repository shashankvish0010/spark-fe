import type { MessageType, FilterType } from './types';

// Message type options
export const MESSAGE_TYPES: MessageType[] = ['all', 'email', 'sms', 'linkedin'];

// Filter type options
export const FILTER_TYPES: FilterType[] = ['all', 'unread', 'replied'];

// Poll intervals (in milliseconds)
export const POLL_INTERVALS = {
  EMAIL_UNVIEWED: 30_000, // 30 seconds
  SMS_UNREPLIED: 30_000, // 30 seconds
  LINKEDIN_UNVIEWED: 30_000, // 30 seconds
  LINKEDIN_CHATS: 60_000, // 1 minute
  EMAIL_THREADS: 60_000, // 1 minute
  SMS_THREADS: 60_000, // 1 minute
} as const;

// Search placeholders
export const SEARCH_PLACEHOLDERS = {
  all: 'Search all conversations...',
  email: 'Search email conversations...',
  sms: 'Search SMS conversations...',
  linkedin: 'Search LinkedIn conversations...',
} as const;

// Message type labels
export const MESSAGE_TYPE_LABELS = {
  all: 'All Messages',
  email: 'Email',
  sms: 'SMS',
  linkedin: 'LinkedIn',
} as const;

// Filter type labels
export const FILTER_TYPE_LABELS = {
  all: 'All',
  unread: 'Unread',
  replied: 'Replied',
} as const;

// Empty state messages
export const EMPTY_STATE_MESSAGES = {
  all: {
    title: 'No conversations found',
    description: 'No conversations match your current filters.',
  },
  email: {
    title: 'No email conversations',
    description: 'No email conversations found for this campaign.',
  },
  sms: {
    title: 'No SMS conversations',
    description: 'No SMS conversations found for this campaign.',
  },
  linkedin: {
    title: 'No LinkedIn conversations',
    description: 'No LinkedIn conversations found for this campaign.',
  },
  unread: {
    title: 'No unread messages',
    description: 'All conversations have been read.',
  },
  replied: {
    title: 'No replied conversations',
    description: 'No conversations have replies yet.',
  },
} as const;

// Conversation type icons
export const CONVERSATION_TYPE_ICONS = {
  email: 'Mail',
  sms: 'MessageSquare',
  linkedin: 'Linkedin',
} as const;

// Badge colors for message types
export const MESSAGE_TYPE_BADGE_COLORS = {
  email: 'bg-blue-100 text-blue-800',
  sms: 'bg-green-100 text-green-800',
  linkedin: 'bg-blue-100 text-blue-600',
} as const;

// Avatar fallback colors
export const AVATAR_COLORS = [
  'bg-red-500',
  'bg-blue-500',
  'bg-green-500',
  'bg-yellow-500',
  'bg-purple-500',
  'bg-pink-500',
  'bg-indigo-500',
  'bg-gray-500',
] as const;

// Text truncation limits
export const TEXT_LIMITS = {
  SNIPPET_LENGTH: 100,
  SUBJECT_LENGTH: 50,
  PARTICIPANT_NAME_LENGTH: 20,
} as const;

// Virtualization settings
export const VIRTUALIZATION = {
  ITEM_HEIGHT: 80, // Height of each conversation card
  OVERSCAN_COUNT: 5, // Number of items to render outside visible area
  CONTAINER_HEIGHT: 600, // Default container height
} as const;

// Performance thresholds
export const PERFORMANCE = {
  DEBOUNCE_DELAY: 300, // Search debounce delay in ms
  VIRTUALIZATION_THRESHOLD: 50, // Start virtualization after this many items
  MEMO_DEPENDENCY_THRESHOLD: 5, // Use memo for expensive computations
} as const;

// Error messages
export const ERROR_MESSAGES = {
  LOAD_CONVERSATIONS: 'Failed to load conversations',
  SEND_REPLY: 'Failed to send reply',
  MARK_VIEWED: 'Failed to mark as viewed',
  REFRESH_DATA: 'Failed to refresh data',
  NETWORK_ERROR: 'Network error. Please check your connection.',
} as const;

// Success messages
export const SUCCESS_MESSAGES = {
  REPLY_SENT: 'Reply sent successfully',
  MARKED_VIEWED: 'Marked as viewed',
  DATA_REFRESHED: 'Data refreshed',
} as const;

// Default values
export const DEFAULTS = {
  MESSAGE_TYPE: 'all' as MessageType,
  FILTER_TYPE: 'all' as FilterType,
  SEARCH_QUERY: '',
  SELECTED_CONVERSATION: null,
  REPLY_MODE: false,
} as const;
