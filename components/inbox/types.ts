// Branded types for better type safety
export type ConversationId = string & { readonly __brand: 'ConversationId' };
export type CampaignId = string & { readonly __brand: 'CampaignId' };
export type MessageId = string & { readonly __brand: 'MessageId' };
export type ChatId = string & { readonly __brand: 'ChatId' };

// Base interfaces
export interface MessageReaction {
  value: string;
  is_sender: boolean;
  sender_id: string;
}

export interface ThreadMessage {
  id: MessageId;
  direction: 'sent' | 'received';
  timestamp: string;
  subject: string;
  text: string;
  renderedHtml: string;
  snippet: string;
  isReply: boolean;
  position: number;
  reactions?: MessageReaction[];
}

export interface ConversationParticipant {
  email: string;
  name: string;
}

export interface ConversationParticipants {
  lead: ConversationParticipant;
  agent: ConversationParticipant;
}

// Base conversation interface
export interface ConversationBase {
  conversationKey: ConversationId;
  lastMessageAt: string;
  messageCount: number;
  unreadCount: number;
  snippet: string;
  participants: ConversationParticipants;
  messages: ThreadMessage[];
  isRead: boolean;
  hasReplies: boolean;
  lastActivity: string;
}

// Specific conversation types
export interface EmailConversation extends ConversationBase {
  type: 'email';
  campaignId: CampaignId;
  leadEmail: string;
  stepId: string;
  subject: string;
}

export interface SMSConversation extends ConversationBase {
  type: 'sms';
  campaignId: CampaignId;
  leadPhone: string;
  stepId: string;
  subject: string;
  isSMS: true;
  fromPhone: string;
  toPhone: string;
  conversation: {
    messages: Array<{
      id: string;
      direction: 'inbound' | 'outbound';
      body: string;
      from: string;
      to: string;
      timestamp: string;
      status?: string;
      messageSid?: string;
    }>;
    totalMessages: number;
    lastUpdated: string;
    campaignId: string;
    leadPhone: string;
    twilioNumber: string;
  };
}

export interface LinkedInConversation extends ConversationBase {
  type: 'linkedin';
  firstname: string;
  lastname: string;
  chatId: ChatId;
  isLinkedIn: true;
}

// Discriminated union
export type Conversation = EmailConversation | SMSConversation | LinkedInConversation;

// Unviewed message types
export interface UnviewedEmail {
  id: string;
  campaignId: CampaignId;
  leadEmail: string;
  stepId: string;
  threadId: string;
  messageId: MessageId;
  timestamp: string;
  createdAt: string;
  updatedAt: string;
}

export interface UnviewedSMS {
  id: string;
  campaignId: CampaignId;
  leadPhone: string;
  stepId: string;
  messageId: MessageId;
  timestamp: string;
  createdAt: string;
  updatedAt: string;
}

export interface UnviewedLinkedIn {
  id: string;
  user_provider_id: string;
  chat_id: ChatId;
  account_id: string;
  campaignId: CampaignId;
  viewed: boolean;
  campaign: {
    id: string;
    name: string;
  };
  linkedinAccount: {
    id: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

// Filter and search types
export type MessageType = 'all' | 'email' | 'sms' | 'linkedin';
export type FilterType = 'all' | 'unread' | 'replied';

export interface FilterOptions {
  messageType: MessageType;
  filterType: FilterType;
  searchQuery: string;
}

export interface FilterCounts {
  all: number;
  unread: number;
  replied: number;
}

// Component props types
export interface InboxInterfaceProps {
  campaignId?: CampaignId;
}

export interface ConversationCardProps {
  conversation: Conversation;
  isSelected: boolean;
  hasUnviewed: boolean;
  onSelect: (conversation: Conversation) => void;
}

export interface ConversationDetailProps {
  conversation: Conversation | null;
  onReply: (message: string) => Promise<void>;
  onRefresh: () => void;
}

export interface InboxHeaderProps {
  unreadCount: number;
  messageType: MessageType;
  onMessageTypeChange: (type: MessageType) => void;
  onRefresh: () => void;
}

export interface InboxSearchBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  filterType: FilterType;
  onFilterChange: (type: FilterType) => void;
  counts: FilterCounts;
  messageType: MessageType;
}

// Type guards
export const isEmailConversation = (conversation: Conversation): conversation is EmailConversation => {
  return conversation.type === 'email';
};

export const isSMSConversation = (conversation: Conversation): conversation is SMSConversation => {
  return conversation.type === 'sms';
};

export const isLinkedInConversation = (conversation: Conversation): conversation is LinkedInConversation => {
  return conversation.type === 'linkedin';
};

// Utility type for conversation type
export type ConversationType = Conversation['type'];

// Helper type for getting conversation-specific data
export type ConversationData<T extends ConversationType> = Extract<Conversation, { type: T }>;

// API response types
export interface InboxDataResponse {
  conversations: Conversation[];
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
}

export interface ConversationFiltersResponse {
  filteredConversations: Conversation[];
  activeFilters: FilterOptions;
  filterCounts: FilterCounts;
}

export interface UnviewedStatusResponse {
  hasUnviewed: boolean;
  markAsViewed: () => Promise<void>;
}

export interface ConversationActionsResponse {
  sendReply: (conversation: Conversation, message: string) => Promise<void>;
  markViewed: (conversation: Conversation) => Promise<void>;
  isLoading: boolean;
}
