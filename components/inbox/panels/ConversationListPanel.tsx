import React from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { InboxHeader } from '../shared/InboxHeader';
import { InboxSearchBar } from '../shared/InboxSearchBar';
import { ConversationCard } from '../ConversationList/ConversationCard';
import { EmptyState } from '../ConversationList/EmptyState';
import type { Conversation, MessageType, FilterType, FilterCounts } from '../types';
import { isConversationSelected } from '../utils';

interface ConversationListPanelProps {
  conversations: Conversation[];
  selectedId: string | null;
  messageType: MessageType;
  filterType: FilterType;
  searchQuery: string;
  filterCounts: FilterCounts;
  isLoading: boolean;
  onSelect: (conversation: Conversation) => void;
  onMessageTypeChange: (type: MessageType) => void;
  onFilterChange: (type: FilterType) => void;
  onSearchChange: (query: string) => void;
  onRefresh: () => void;
}

export const ConversationListPanel: React.FC<ConversationListPanelProps> = ({
  conversations,
  selectedId,
  messageType,
  filterType,
  searchQuery,
  filterCounts,
  isLoading,
  onSelect,
  onMessageTypeChange,
  onFilterChange,
  onSearchChange,
  onRefresh,
}) => {
  const hasFilters = searchQuery.trim() !== '' || filterType !== 'all';
  const totalUnreadCount = conversations.reduce((sum, conv) => sum + conv.unreadCount, 0);

  return (
    <div className="flex flex-col h-full w-96 border-r bg-white">
      {/* Header */}
      <InboxHeader
        unreadCount={totalUnreadCount}
        messageType={messageType}
        onMessageTypeChange={onMessageTypeChange}
        onRefresh={onRefresh}
      />

      {/* Search and Filters */}
      <InboxSearchBar
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        filterType={filterType}
        onFilterChange={onFilterChange}
        counts={filterCounts}
        messageType={messageType}
      />

      {/* Conversation List */}
      <ScrollArea className="flex-1">
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>
        ) : conversations.length === 0 ? (
          <EmptyState
            messageType={messageType}
            filterType={filterType}
            hasFilters={hasFilters}
          />
        ) : (
          <div className="p-2 space-y-2">
            {conversations.map((conversation) => (
              <ConversationCard
                key={conversation.conversationKey}
                conversation={conversation}
                isSelected={isConversationSelected(conversation, selectedId)}
                hasUnviewed={conversation.unreadCount > 0}
                onSelect={onSelect}
              />
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  );
};
