import React, { useState, useMemo, useCallback, SetStateAction } from 'react';
import { ConversationListPanel } from './panels/ConversationListPanel';
import { ConversationDetailPanel } from './panels/ConversationDetailPanel';
import { useInboxData } from './hooks/useInboxData';
import { useConversationFilters } from './hooks/useConversationFilters';
import { useConversationActions } from './hooks/useConversationActions';
import { useLinkedInChatConversation } from '@/src/features/linkedin/hooks';
import type { InboxInterfaceProps, MessageType, FilterType, Conversation, LinkedInConversation } from './types';
import { isLinkedInConversation } from './types';
import { DEFAULTS } from './constants';

export const InboxInterface: React.FC<InboxInterfaceProps> = ({ campaignId }) => {
  // 1. Data fetching (via custom hooks)
  const { conversations, isLoading, error, refetch } = useInboxData({ campaignId });
  
  // 2. Local UI state
  const [selectedId, setSelectedId] = useState<string | null>(DEFAULTS.SELECTED_CONVERSATION);
  const [messageType, setMessageType] = useState<MessageType>(DEFAULTS.MESSAGE_TYPE);
  const [filterType, setFilterType] = useState<FilterType>(DEFAULTS.FILTER_TYPE);
  const [searchQuery, setSearchQuery] = useState(DEFAULTS.SEARCH_QUERY);
  
  // 3. Computed values (via custom hooks)
  const { filteredConversations, filterCounts } = useConversationFilters({
    conversations,
    filters: {
      messageType,
      filterType,
      searchQuery,
    },
  });
  
  // 4. Actions (via custom hooks)
  const { sendReply, markViewed, isLoading: isActionLoading } = useConversationActions();
  
  // 5. Derived state
  const selectedConversation = useMemo(
    () => conversations.find(c => c.conversationKey === selectedId) || null,
    [conversations, selectedId]
  );

  // LinkedIn conversation messages (fetched on-demand)
  const selectedLinkedInChatId = useMemo(() => {
    if (selectedConversation && isLinkedInConversation(selectedConversation)) {
      return selectedConversation.chatId;
    }
    return null;
  }, [selectedConversation]);

  const { 
    data: linkedInMessages, 
    isLoading: isLoadingLinkedInMessages,
    error: linkedInMessagesError 
  } = useLinkedInChatConversation(selectedLinkedInChatId);

  // 6. Event handlers
  const handleConversationSelect = useCallback(async (conversation: Conversation) => {
    setSelectedId(conversation.conversationKey);
    
    // Mark as viewed only if there are unread messages
    if (conversation.unreadCount > 0) {
      try {
        await markViewed(conversation);
      } catch (error) {
        // Error is already handled in the markViewed function
        console.error('Failed to mark conversation as viewed:', error);
      }
    }
  }, [markViewed]);

  const handleMessageTypeChange = useCallback((type: MessageType) => {
    setMessageType(type);
    setSelectedId(null); // Clear selection when changing message type
  }, []);

  const handleFilterChange = useCallback((type: FilterType) => {
    setFilterType(type);
  }, []);

  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query as any);
  }, []);

  const handleReply = useCallback(async (message: string) => {
    if (!selectedConversation) return;
    await sendReply(selectedConversation, message);
  }, [selectedConversation, sendReply]);

  const handleRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  // 7. Error handling
  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Error Loading Conversations
          </h3>
          <p className="text-gray-500 mb-4">
            {error.message || 'Failed to load conversations'}
          </p>
          <button
            onClick={handleRefresh}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // 8. Render (composition of smaller components)
  return (
    <div className="flex h-full">
      <ConversationListPanel
        conversations={filteredConversations}
        selectedId={selectedId}
        messageType={messageType}
        filterType={filterType}
        searchQuery={searchQuery}
        filterCounts={filterCounts}
        isLoading={isLoading}
        onSelect={handleConversationSelect}
        onMessageTypeChange={handleMessageTypeChange}
        onFilterChange={handleFilterChange}
        onSearchChange={handleSearchChange}
        onRefresh={handleRefresh}
      />
      <ConversationDetailPanel
        conversation={selectedConversation}
        messageType={messageType}
        onReply={handleReply}
        onRefresh={handleRefresh}
        isLoading={isActionLoading}
        linkedInMessages={linkedInMessages?.success ? linkedInMessages.messages : undefined}
        isLoadingLinkedInMessages={isLoadingLinkedInMessages}
        linkedInMessagesError={linkedInMessagesError}
      />
    </div>
  );
};
