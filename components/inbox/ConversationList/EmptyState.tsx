import React from 'react';
import { MessageSquare, Mail, Smartphone, Linkedin } from 'lucide-react';
import type { MessageType, FilterType } from '../types';
import { EMPTY_STATE_MESSAGES } from '../constants';

interface EmptyStateProps {
  messageType: MessageType;
  filterType: FilterType;
  hasFilters: boolean;
}

const getIcon = (messageType: MessageType) => {
  switch (messageType) {
    case 'email':
      return <Mail className="h-12 w-12 text-gray-400" />;
    case 'sms':
      return <Smartphone className="h-12 w-12 text-gray-400" />;
    case 'linkedin':
      return <Linkedin className="h-12 w-12 text-gray-400" />;
    default:
      return <MessageSquare className="h-12 w-12 text-gray-400" />;
  }
};

const getMessage = (messageType: MessageType, filterType: FilterType, hasFilters: boolean) => {
  if (hasFilters) {
    return EMPTY_STATE_MESSAGES[filterType] || EMPTY_STATE_MESSAGES.all;
  }
  
  return EMPTY_STATE_MESSAGES[messageType] || EMPTY_STATE_MESSAGES.all;
};

export const EmptyState: React.FC<EmptyStateProps> = ({
  messageType,
  filterType,
  hasFilters,
}) => {
  const message = getMessage(messageType, filterType, hasFilters);
  
  return (
    <div className="flex flex-col items-center justify-center h-64 text-center p-8">
      {getIcon(messageType)}
      <h3 className="mt-4 text-lg font-medium text-gray-900">
        {message.title}
      </h3>
      <p className="mt-2 text-sm text-gray-500 max-w-sm">
        {message.description}
      </p>
    </div>
  );
};
