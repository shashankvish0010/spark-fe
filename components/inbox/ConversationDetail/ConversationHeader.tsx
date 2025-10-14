import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { RefreshCw, Reply } from 'lucide-react';
import type { Conversation } from '../types';
import { 
  getConversationDisplayName,
  getConversationSubject,
  formatTimestamp,
  getInitials,
  getAvatarColor,
  getConversationType
} from '../utils';
import { MESSAGE_TYPE_BADGE_COLORS } from '../constants';

interface ConversationHeaderProps {
  conversation: Conversation;
  onReply: () => void;
  onRefresh: () => void;
  isReplyDisabled?: boolean;
}

export const ConversationHeader: React.FC<ConversationHeaderProps> = ({
  conversation,
  onReply,
  onRefresh,
  isReplyDisabled = false,
}) => {
  const displayName = getConversationDisplayName(conversation);
  const subject = getConversationSubject(conversation);
  const timestamp = formatTimestamp(conversation.lastMessageAt);
  const initials = getInitials(displayName);
  const avatarColor = getAvatarColor(displayName);
  const conversationType = getConversationType(conversation);

  return (
    <div className="flex items-center justify-between p-4 border-b bg-white">
      <div className="flex items-center space-x-3">
        {/* Avatar */}
        <Avatar className="h-10 w-10">
          <AvatarImage src={conversation.participants.lead.email} />
          <AvatarFallback className={`${avatarColor} text-white`}>
            {initials}
          </AvatarFallback>
        </Avatar>

        {/* Conversation Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-2 mb-1">
            <h3 className="text-lg font-semibold text-gray-900 truncate">
              {displayName}
            </h3>
            <Badge 
              variant="secondary" 
              className={`text-xs ${MESSAGE_TYPE_BADGE_COLORS[conversationType]}`}
            >
              {conversationType.toUpperCase()}
            </Badge>
          </div>
          
          <p className="text-sm text-gray-600 truncate">
            {subject}
          </p>
          
          <p className="text-xs text-gray-500">
            Last message {timestamp}
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center space-x-2">
        <Button
          variant="outline"
          size="sm"
          onClick={onRefresh}
        >
          <RefreshCw className="h-4 w-4" />
        </Button>
        
        <Button
          variant="default"
          size="sm"
          onClick={onReply}
          disabled={isReplyDisabled}
        >
          <Reply className="h-4 w-4 mr-2" />
          Reply
        </Button>
      </div>
    </div>
  );
};
