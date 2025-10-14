import React, { useState } from 'react';
import { ConversationHeader } from '../ConversationDetail/ConversationHeader';
import { ReplyForm } from '../ConversationDetail/ReplyForm';
import { EmptySelection } from '../ConversationDetail/EmptySelection';
import { MessageThread } from '../ConversationDetail/MessageThread';
import type { Conversation, MessageType } from '../types';
import { getConversationType } from '../utils';

interface ConversationDetailPanelProps {
  conversation: Conversation | null;
  messageType: MessageType;
  onReply: (message: string) => Promise<void>;
  onRefresh: () => void;
  isLoading?: boolean;
}

export const ConversationDetailPanel: React.FC<ConversationDetailPanelProps> = ({
  conversation,
  messageType,
  onReply,
  onRefresh,
  isLoading = false,
}) => {
  const [replyMode, setReplyMode] = useState(false);

  const handleReply = async (message: string) => {
    try {
      await onReply(message);
      setReplyMode(false);
    } catch (error) {
      // Error handling is done in the parent component
      console.error('Failed to send reply:', error);
    }
  };

  const handleCancelReply = () => {
    setReplyMode(false);
  };

  const handleStartReply = () => {
    setReplyMode(true);
  };

  if (!conversation) {
    return (
      <div className="flex-1 bg-white">
        <EmptySelection messageType={messageType} />
      </div>
    );
  }

  const conversationType = getConversationType(conversation);
  const isLinkedIn = conversationType === 'linkedin';

  return (
    <div className="flex flex-col h-full w-full bg-white">
      {/* Header */}
      <ConversationHeader
        conversation={conversation}
        onReply={handleStartReply}
        onRefresh={onRefresh}
        isReplyDisabled={isLinkedIn}
      />

      {/* Messages Content - Fixed height with overflow */}
      <div className="flex-1 min-h-0 overflow-hidden">
        {isLinkedIn ? (
          <div className="flex items-center justify-center h-full p-4">
            <div className="text-center">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                LinkedIn Messages
              </h3>
              <p className="text-gray-500">
                LinkedIn message viewing and replying coming soon!
              </p>
            </div>
          </div>
        ) : (
          <MessageThread 
            conversation={conversation} 
            messages={conversation.messages || []} 
          />
        )}
      </div>

      {/* Reply Form - Always at bottom */}
      {replyMode && (
        <div className="flex-shrink-0 border-t bg-white">
          <ReplyForm
            onSend={handleReply}
            onCancel={handleCancelReply}
            isLoading={isLoading}
            disabled={isLinkedIn}
            placeholder={
              isLinkedIn 
                ? "LinkedIn replies coming soon!" 
                : `Type your ${conversationType} reply...`
            }
          />
        </div>
      )}
    </div>
  );
};
