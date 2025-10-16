import type { 
  Conversation, 
  EmailConversation, 
  SMSConversation, 
  LinkedInConversation,
  ConversationParticipant,
  ThreadMessage,
  UnviewedEmail,
  UnviewedSMS,
  UnviewedLinkedIn,
  MessageType,
  FilterType
} from './types';
import { 
  isEmailConversation, 
  isSMSConversation, 
  isLinkedInConversation 
} from './types';
import { TEXT_LIMITS, AVATAR_COLORS } from './constants';

/**
 * Get the conversation type from a conversation object
 */
export const getConversationType = (conversation: Conversation): MessageType => {
  if (isEmailConversation(conversation)) return 'email';
  if (isSMSConversation(conversation)) return 'sms';
  if (isLinkedInConversation(conversation)) return 'linkedin';
  return 'all';
};

/**
 * Get participant information from a conversation
 */
export const getConversationParticipant = (conversation: Conversation): ConversationParticipant => {
  if (isEmailConversation(conversation)) {
    return {
      email: conversation.leadEmail,
      name: conversation.participants.lead.name,
    };
  }
  
  if (isSMSConversation(conversation)) {
    return {
      email: conversation.leadPhone, // Using phone as identifier
      name: conversation.participants.lead.name,
    };
  }
  
  if (isLinkedInConversation(conversation)) {
    return {
      email: conversation.chatId, // Using chatId as identifier
      name: `${conversation.firstname} ${conversation.lastname}`,
    };
  }
  
  return { email: '', name: 'Unknown' };
};

/**
 * Format timestamp for display
 */
export const formatTimestamp = (timestamp: string): string => {
  const date = new Date(timestamp);
  const now = new Date();
  const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
  
  if (diffInHours < 1) {
    const diffInMinutes = Math.floor(diffInHours * 60);
    return `${diffInMinutes}m ago`;
  }
  
  if (diffInHours < 24) {
    return `${Math.floor(diffInHours)}h ago`;
  }
  
  if (diffInHours < 168) { // 7 days
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays}d ago`;
  }
  
  return date.toLocaleDateString();
};

/**
 * Get initials from a name
 */
export const getInitials = (name: string): string => {
  return name
    .split(' ')
    .map(word => word.charAt(0))
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

/**
 * Get avatar color based on name
 */
export const getAvatarColor = (name: string): string => {
  const hash = name.split('').reduce((acc, char) => {
    return acc + char.charCodeAt(0);
  }, 0);
  
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
};

/**
 * Render text content with truncation
 */
export const renderTextContent = (text: string, maxLength: number = TEXT_LIMITS.SNIPPET_LENGTH): string => {
  if (!text) return '';
  
  const cleanText = text.replace(/<[^>]*>/g, ''); // Remove HTML tags
  return cleanText.length > maxLength 
    ? `${cleanText.slice(0, maxLength)}...`
    : cleanText;
};

/**
 * Extract reply context from message
 */
export const extractReplyContext = (message: ThreadMessage): string => {
  if (!message.isReply) return message.text;
  
  // Find the last "On ... wrote:" pattern
  const replyPattern = /On .+ wrote:[\s\S]*$/;
  const match = message.text.match(replyPattern);
  
  if (match) {
    return message.text.replace(match[0], '').trim();
  }
  
  return message.text;
};

/**
 * Check if a conversation has unviewed messages
 */
export const hasUnviewedMessages = (
  conversation: Conversation,
  unviewedEmails: UnviewedEmail[] = [],
  unviewedSMS: UnviewedSMS[] = [],
  unviewedLinkedIn: UnviewedLinkedIn[] = []
): boolean => {
  if (isEmailConversation(conversation)) {
    return unviewedEmails.some(
      email => email.leadEmail === conversation.leadEmail && 
               email.campaignId === conversation.campaignId
    );
  }
  
  if (isSMSConversation(conversation)) {
    return unviewedSMS.some(
      sms => sms.leadPhone === conversation.leadPhone && 
             sms.campaignId === conversation.campaignId
    );
  }
  
  if (isLinkedInConversation(conversation)) {
    return unviewedLinkedIn.some(
      linkedin => linkedin.chat_id === conversation.chatId
    );
  }
  
  return false;
};

/**
 * Get conversation display name
 */
export const getConversationDisplayName = (conversation: Conversation): string => {
  if (isEmailConversation(conversation)) {
    return conversation.participants.lead.name;
  }
  
  if (isSMSConversation(conversation)) {
    return conversation.participants.lead.name;
  }
  
  if (isLinkedInConversation(conversation)) {
    return `${conversation.firstname} ${conversation.lastname}`;
  }
  
  return 'Unknown';
};

/**
 * Get conversation subject/title
 */
export const getConversationSubject = (conversation: Conversation): string => {
  if (isEmailConversation(conversation)) {
    return conversation.subject;
  }
  
  if (isSMSConversation(conversation)) {
    return conversation.subject;
  }
  
  if (isLinkedInConversation(conversation)) {
    return `LinkedIn conversation with ${conversation.firstname} ${conversation.lastname}`;
  }
  
  return 'No subject';
};

/**
 * Get conversation snippet
 */
export const getConversationSnippet = (conversation: Conversation): string => {
  return renderTextContent(conversation.snippet, TEXT_LIMITS.SNIPPET_LENGTH);
};

/**
 * Sort conversations by last message time
 */
export const sortConversationsByTime = (conversations: Conversation[]): Conversation[] => {
  return [...conversations].sort((a, b) => {
    const timeA = new Date(a.lastMessageAt).getTime();
    const timeB = new Date(b.lastMessageAt).getTime();
    return timeB - timeA; // Most recent first
  });
};

/**
 * Filter conversations by message type
 */
export const filterConversationsByType = (
  conversations: Conversation[],
  messageType: MessageType
): Conversation[] => {
  if (messageType === 'all') return conversations;
  
  return conversations.filter(conversation => {
    const type = getConversationType(conversation);
    return type === messageType;
  });
};

/**
 * Filter conversations by filter type
 */
export const filterConversationsByFilter = (
  conversations: Conversation[],
  filterType: FilterType
): Conversation[] => {
  if (filterType === 'all') return conversations;
  
  if (filterType === 'unread') {
    return conversations.filter(conversation => conversation.unreadCount > 0);
  }
  
  if (filterType === 'replied') {
    return conversations.filter(conversation => conversation.hasReplies);
  }
  
  return conversations;
};

/**
 * Search conversations by query
 */
export const searchConversations = (
  conversations: Conversation[],
  query: string
): Conversation[] => {
  if (!query.trim()) return conversations;
  
  const lowercaseQuery = query.toLowerCase();
  
  return conversations.filter(conversation => {
    const name = getConversationDisplayName(conversation).toLowerCase();
    const subject = getConversationSubject(conversation).toLowerCase();
    const snippet = getConversationSnippet(conversation).toLowerCase();
    
    return name.includes(lowercaseQuery) || 
           subject.includes(lowercaseQuery) || 
           snippet.includes(lowercaseQuery);
  });
};

/**
 * Get filter counts for conversations
 */
export const getFilterCounts = (conversations: Conversation[]) => {
  const all = conversations.length;
  const unread = conversations.filter(c => c.unreadCount > 0).length;
  const replied = conversations.filter(c => c.hasReplies).length;
  
  return { all, unread, replied };
};

/**
 * Debounce function for search
 */
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout;
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

/**
 * Check if conversation is selected
 */
export const isConversationSelected = (
  conversation: Conversation,
  selectedId: string | null
): boolean => {
  return conversation.conversationKey === selectedId;
};

/**
 * Get conversation by ID
 */
export const getConversationById = (
  conversations: Conversation[],
  id: string | null
): Conversation | null => {
  if (!id) return null;
  return conversations.find(c => c.conversationKey === id) || null;
};

/**
 * Format phone number for display
 */
export const formatPhoneNumber = (phone: string): string => {
  // Remove all non-digit characters
  const cleaned = phone.replace(/\D/g, '');
  
  // Format as (XXX) XXX-XXXX for US numbers
  if (cleaned.length === 10) {
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
  }
  
  // Format as +X (XXX) XXX-XXXX for international numbers
  if (cleaned.length === 11 && cleaned.startsWith('1')) {
    return `+1 (${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}-${cleaned.slice(7)}`;
  }
  
  return phone; // Return original if can't format
};

/**
 * Get message direction label
 */
export const getMessageDirectionLabel = (direction: 'sent' | 'received'): string => {
  return direction === 'sent' ? 'Sent' : 'Received';
};

/**
 * Check if message is from today
 */
export const isMessageFromToday = (timestamp: string): boolean => {
  const messageDate = new Date(timestamp);
  const today = new Date();
  
  return messageDate.toDateString() === today.toDateString();
};

/**
 * Get relative time for message
 */
export const getRelativeTime = (timestamp: string): string => {
  const messageDate = new Date(timestamp);
  const now = new Date();
  const diffInMinutes = Math.floor((now.getTime() - messageDate.getTime()) / (1000 * 60));
  
  if (diffInMinutes < 1) return 'Just now';
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
  
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours}h ago`;
  
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) return `${diffInDays}d ago`;
  
  return messageDate.toLocaleDateString();
};

export const formatLinkedInTimestamp = (timestamp: string): string => {
  const date = new Date(timestamp);
  const now = new Date();
  const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
  
  // For recent messages (less than 24 hours), show time only
  if (diffInHours < 24) {
    const time = date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: false
    });
    return time;
  }
  
  // For older messages, show date in format "13 Dec 2025"
  const day = date.getDate();
  const month = date.toLocaleDateString('en-US', { month: 'short' });
  const year = date.getFullYear();
  
  return `${day} ${month} ${year}`;
};
