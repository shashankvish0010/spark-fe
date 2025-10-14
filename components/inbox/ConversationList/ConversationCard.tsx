import React from 'react';
import type { Conversation, ConversationCardProps } from '../types';
import { 
  isEmailConversation, 
  isSMSConversation, 
  isLinkedInConversation 
} from '../types';
import { EmailCard } from './EmailCard';
import { SMSCard } from './SMSCard';
import { LinkedInCard } from './LinkedInCard';

export const ConversationCard: React.FC<ConversationCardProps> = ({
  conversation,
  isSelected,
  hasUnviewed,
  onSelect,
}) => {
  // Render the appropriate specialized card based on conversation type
  if (isEmailConversation(conversation)) {
    return (
      <EmailCard
        conversation={conversation}
        isSelected={isSelected}
        hasUnviewed={hasUnviewed}
        onSelect={onSelect}
      />
    );
  }

  if (isSMSConversation(conversation)) {
    return (
      <SMSCard
        conversation={conversation}
        isSelected={isSelected}
        hasUnviewed={hasUnviewed}
        onSelect={onSelect}
      />
    );
  }

  if (isLinkedInConversation(conversation)) {
    return (
      <LinkedInCard
        conversation={conversation}
        isSelected={isSelected}
        hasUnviewed={hasUnviewed}
        onSelect={onSelect}
      />
    );
  }

  // Fallback for unknown conversation types
  return null;
};
