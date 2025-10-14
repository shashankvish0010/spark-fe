import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Mail } from 'lucide-react';
import type { EmailConversation } from '../types';
import { 
  getConversationDisplayName,
  getConversationSubject,
  getConversationSnippet,
  formatTimestamp,
  getInitials,
  getAvatarColor
} from '../utils';
import { MESSAGE_TYPE_BADGE_COLORS } from '../constants';

interface EmailCardProps {
  conversation: EmailConversation;
  isSelected: boolean;
  hasUnviewed: boolean;
  onSelect: (conversation: EmailConversation) => void;
}

export const EmailCard: React.FC<EmailCardProps> = ({
  conversation,
  isSelected,
  hasUnviewed,
  onSelect,
}) => {
  const displayName = getConversationDisplayName(conversation);
  const subject = getConversationSubject(conversation);
  const snippet = getConversationSnippet(conversation);
  const timestamp = formatTimestamp(conversation.lastMessageAt);
  const initials = getInitials(displayName);
  const avatarColor = getAvatarColor(displayName);

  return (
    <Card
      className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
        isSelected ? 'ring-2 ring-blue-500 bg-blue-50' : 'hover:bg-gray-50'
      } ${hasUnviewed ? 'border-l-4 border-l-blue-500' : ''}`}
      onClick={() => onSelect(conversation)}
    >
      <CardContent className="p-3">
        <div className="flex items-start space-x-3">
          {/* Avatar */}
          <Avatar className="h-10 w-10 flex-shrink-0">
            <AvatarImage src={conversation.participants.lead.email} />
            <AvatarFallback className={`${avatarColor} text-white`}>
              {initials}
            </AvatarFallback>
          </Avatar>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center justify-between mb-1">
              <h3 className={`text-sm font-medium truncate whitespace-nowrap ${
                hasUnviewed ? 'text-gray-900 font-semibold' : 'text-gray-700'
              }`}>
                {displayName}
              </h3>
              <div className="flex items-center space-x-2">
                <Badge 
                  variant="secondary" 
                  className={`text-xs ${MESSAGE_TYPE_BADGE_COLORS.email}`}
                >
                  <Mail className="h-3 w-3 mr-1" />
                  Email
                </Badge>
                <span className="text-xs text-gray-500">{timestamp}</span>
              </div>
            </div>

            <p className="text-sm font-medium text-gray-900 truncate mb-1">
              {subject}
            </p>

            <span className={`text-sm w-[300px] h-[100px] overflow-hidden ${
              hasUnviewed ? 'text-gray-700' : 'text-gray-500'
            }`}>
              <p>{snippet.substring(0, 30)}...</p>
            </span>

            {/* Unread indicator */}
            {hasUnviewed && (
              <div className="flex items-center mt-2">
                <div className="h-2 w-2 bg-blue-500 rounded-full"></div>
                <span className="ml-2 text-xs text-blue-600 font-medium">
                  {conversation.unreadCount} unread
                </span>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
