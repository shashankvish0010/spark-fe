import React from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search } from 'lucide-react';
import type { InboxSearchBarProps } from '../types';
import { FILTER_TYPES, FILTER_TYPE_LABELS, SEARCH_PLACEHOLDERS } from '../constants';

export const InboxSearchBar: React.FC<InboxSearchBarProps> = ({
  searchQuery,
  onSearchChange,
  filterType,
  onFilterChange,
  counts,
  messageType,
}) => {
  return (
    <div className="p-4 border-b bg-gray-50">
      {/* Search Input */}
      <div className="relative mb-3">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
        <Input
          type="text"
          placeholder={SEARCH_PLACEHOLDERS[messageType]}
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-10"
        />
      </div>
      
      {/* Filter Tabs */}
      <div className="flex items-center space-x-1">
        {FILTER_TYPES.map((type) => (
          <Button
            key={type}
            variant={filterType === type ? 'default' : 'outline'}
            size="sm"
            onClick={() => onFilterChange(type)}
            className="text-xs"
          >
            {FILTER_TYPE_LABELS[type]}
            {counts[type] > 0 && (
              <span className="ml-1 px-1.5 py-0.5 text-xs bg-white/20 rounded-full">
                {counts[type]}
              </span>
            )}
          </Button>
        ))}
      </div>
    </div>
  );
};
