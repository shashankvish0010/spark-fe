import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { MessageSquare } from 'lucide-react';
import type { SMSConversation } from '../types';
import { 
  getConversationDisplayName,
  getConversationSubject,
  getConversationSnippet,
  formatTimestamp,
  getInitials,
  getAvatarColor,
  formatPhoneNumber
} from '../utils';
import { MESSAGE_TYPE_BADGE_COLORS } from '../constants';

interface SMSCardProps {
  conversation: SMSConversation;
  isSelected: boolean;
  hasUnviewed: boolean;
  onSelect: (conversation: SMSConversation) => void;
}

export const SMSCard: React.FC<SMSCardProps> = ({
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
  const formattedPhone = formatPhoneNumber(conversation.leadPhone);

  return (
    <Card
      className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
        isSelected ? 'ring-2 ring-green-500 bg-green-50' : 'hover:bg-gray-50'
      } ${hasUnviewed ? 'border-l-4 border-l-green-500' : ''}`}
      onClick={() => onSelect(conversation)}
    >
      <CardContent className="p-4">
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
            <div className="flex items-center justify-between mb-1">
              <h3 className={`text-sm font-medium truncate ${
                hasUnviewed ? 'text-gray-900 font-semibold' : 'text-gray-700'
              }`}>
                {displayName}
              </h3>
              <div className="flex items-center space-x-2">
                <Badge 
                  variant="secondary" 
                  className={`text-xs ${MESSAGE_TYPE_BADGE_COLORS.sms}`}
                >
                  <MessageSquare className="h-3 w-3 mr-1" />
                  SMS
                </Badge>
                <span className="text-xs text-gray-500">{timestamp}</span>
              </div>
            </div>

            <p className="text-sm font-medium text-gray-900 truncate mb-1">
              {formattedPhone}
            </p>

            <p className={`text-sm truncate ${
              hasUnviewed ? 'text-gray-700' : 'text-gray-500'
            }`}>
              {snippet}
            </p>

            {/* Unread indicator */}
            {hasUnviewed && (
              <div className="flex items-center mt-2">
                <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                <span className="ml-2 text-xs text-green-600 font-medium">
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
