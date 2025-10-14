// Main component
export { InboxInterface } from './InboxInterface';

// Types
export type {
  Conversation,
  EmailConversation,
  SMSConversation,
  LinkedInConversation,
  ThreadMessage,
  ConversationParticipant,
  ConversationParticipants,
  MessageType,
  FilterType,
  FilterOptions,
  FilterCounts,
  InboxInterfaceProps,
  ConversationCardProps,
  ConversationDetailProps,
  InboxHeaderProps,
  InboxSearchBarProps,
  UnviewedEmail,
  UnviewedSMS,
  UnviewedLinkedIn,
  InboxDataResponse,
  ConversationFiltersResponse,
  UnviewedStatusResponse,
  ConversationActionsResponse,
} from './types';

// Utilities
export {
  isEmailConversation,
  isSMSConversation,
  isLinkedInConversation,
} from './types';

export {
  getConversationType,
  getConversationParticipant,
  formatTimestamp,
  getInitials,
  getAvatarColor,
  renderTextContent,
  extractReplyContext,
  hasUnviewedMessages,
  getConversationDisplayName,
  getConversationSubject,
  getConversationSnippet,
  sortConversationsByTime,
  filterConversationsByType,
  filterConversationsByFilter,
  searchConversations,
  getFilterCounts,
  debounce,
  isConversationSelected,
  getConversationById,
  formatPhoneNumber,
  getMessageDirectionLabel,
  isMessageFromToday,
  getRelativeTime,
} from './utils';

// Constants
export {
  MESSAGE_TYPES,
  FILTER_TYPES,
  POLL_INTERVALS,
  SEARCH_PLACEHOLDERS,
  MESSAGE_TYPE_LABELS,
  FILTER_TYPE_LABELS,
  EMPTY_STATE_MESSAGES,
  CONVERSATION_TYPE_ICONS,
  MESSAGE_TYPE_BADGE_COLORS,
  AVATAR_COLORS,
  TEXT_LIMITS,
  VIRTUALIZATION,
  PERFORMANCE,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
  DEFAULTS,
} from './constants';

// Hooks
export { useInboxData } from './hooks/useInboxData';
export { useConversationFilters } from './hooks/useConversationFilters';
export { useUnviewedStatus } from './hooks/useUnviewedStatus';
export { useConversationActions } from './hooks/useConversationActions';

// Components
export { InboxHeader } from './shared/InboxHeader';
export { InboxSearchBar } from './shared/InboxSearchBar';
export { ConversationCard } from './ConversationList/ConversationCard';
export { EmailCard } from './ConversationList/EmailCard';
export { SMSCard } from './ConversationList/SMSCard';
export { LinkedInCard } from './ConversationList/LinkedInCard';
export { EmptyState } from './ConversationList/EmptyState';
export { ConversationHeader } from './ConversationDetail/ConversationHeader';
export { ReplyForm } from './ConversationDetail/ReplyForm';
export { EmptySelection } from './ConversationDetail/EmptySelection';
export { ConversationListPanel } from './panels/ConversationListPanel';
export { ConversationDetailPanel } from './panels/ConversationDetailPanel';
