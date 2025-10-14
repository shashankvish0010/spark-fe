import { useMemo } from 'react';
import type { 
  Conversation, 
  FilterOptions, 
  ConversationFiltersResponse,
  FilterCounts 
} from '../types';
import { 
  filterConversationsByType,
  filterConversationsByFilter,
  searchConversations,
  sortConversationsByTime,
  getFilterCounts
} from '../utils';

interface UseConversationFiltersProps {
  conversations: Conversation[];
  filters: FilterOptions;
}

export const useConversationFilters = ({ 
  conversations, 
  filters 
}: UseConversationFiltersProps): ConversationFiltersResponse => {
  const { messageType, filterType, searchQuery } = filters;

  // Apply filters and search
  const filteredConversations = useMemo(() => {
    let result = conversations;

    // Filter by message type
    result = filterConversationsByType(result, messageType);

    // Filter by filter type (unread, replied, etc.)
    result = filterConversationsByFilter(result, filterType);

    // Search conversations
    result = searchConversations(result, searchQuery);

    // Sort by last message time (most recent first)
    result = sortConversationsByTime(result);

    return result;
  }, [conversations, messageType, filterType, searchQuery]);

  // Get filter counts for the current message type
  const filterCounts = useMemo((): FilterCounts => {
    const typeFilteredConversations = filterConversationsByType(conversations, messageType);
    return getFilterCounts(typeFilteredConversations);
  }, [conversations, messageType]);

  // Get active filters summary
  const activeFilters = useMemo((): FilterOptions => {
    return {
      messageType,
      filterType,
      searchQuery,
    };
  }, [messageType, filterType, searchQuery]);

  return {
    filteredConversations,
    activeFilters,
    filterCounts,
  };
};
