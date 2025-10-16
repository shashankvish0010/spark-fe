import React, { useState, useMemo } from 'react';
import { ConversationHeader } from '../ConversationDetail/ConversationHeader';
import { ReplyForm } from '../ConversationDetail/ReplyForm';
import { EmptySelection } from '../ConversationDetail/EmptySelection';
import { MessageThread } from '../ConversationDetail/MessageThread';
import type { Conversation, MessageType, ThreadMessage } from '../types';
import type { LinkedinMessage } from '@/src/features/linkedin/calls';
import { getConversationType } from '../utils';

interface ConversationDetailPanelProps {
  conversation: Conversation | null;
  messageType: MessageType;
  onReply: (message: string) => Promise<void>;
  onRefresh: () => void;
  isLoading?: boolean;
  linkedInMessages?: any; // Unipile API response
  isLoadingLinkedInMessages?: boolean;
  linkedInMessagesError?: any;
}

export const ConversationDetailPanel: React.FC<ConversationDetailPanelProps> = ({
  conversation,
  messageType,
  onReply,
  onRefresh,
  isLoading = false,
  linkedInMessages,
  isLoadingLinkedInMessages = false,
  linkedInMessagesError,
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

  // Transform LinkedIn messages to ThreadMessage format
  const transformedLinkedInMessages = useMemo((): ThreadMessage[] => {
    if (!linkedInMessages || !linkedInMessages.messages || !linkedInMessages.messages.items) {
      return [];
    }

    // Filter out deleted, hidden, and event messages
    const validMessages = linkedInMessages.messages.items.filter((message: LinkedinMessage) => 
      message.deleted !== 1 && message.hidden !== 1 && message.is_event !== 1
    );

    return validMessages.map((message: LinkedinMessage, index: number) => ({
      id: message.id || `linkedin-${index}`,
      text: message.text || '',
      snippet: message.text || '',
      timestamp: message.timestamp || new Date().toISOString(),
      direction: message.is_sender === 1 ? 'sent' : 'received',
      subject: message.subject || '',
      renderedHtml: message.renderedHtml || '',
      isReply: false, // LinkedIn doesn't have reply concept like email
      position: index,
      reactions: message.reactions || [],
    }));
  }, [linkedInMessages]);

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
        isReplyDisabled={false}
      />

      {/* Messages Content - Fixed height with overflow */}
      <div className="flex-1 min-h-0 overflow-hidden">
        {isLinkedIn ? (
          <>
            {isLoadingLinkedInMessages ? (
              <div className="flex items-center justify-center h-full p-4">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
                  <p className="text-gray-500">Loading LinkedIn messages...</p>
                </div>
              </div>
            ) : linkedInMessagesError ? (
              <div className="flex items-center justify-center h-full p-4">
                <div className="text-center">
                  <h3 className="text-lg font-semibold text-red-600 mb-2">
                    Error Loading Messages
                  </h3>
                  <p className="text-gray-500 mb-4">
                    {linkedInMessagesError?.message || 'Failed to load LinkedIn messages'}
                  </p>
                  <button
                    onClick={onRefresh}
                    className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                  >
                    Try Again
                  </button>
                </div>
              </div>
            ) : transformedLinkedInMessages.length > 0 ? (
              <MessageThread 
                conversation={conversation} 
                messages={transformedLinkedInMessages} 
              />
            ) : (
              <div className="flex items-center justify-center h-full p-4">
                <div className="text-center">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    No Messages
                  </h3>
                  <p className="text-gray-500">
                    This LinkedIn conversation has no messages yet.
                  </p>
                </div>
              </div>
            )}
          </>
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
            disabled={false}
            placeholder={
              isLinkedIn 
                ? "Type your LinkedIn message..." 
                : `Type your ${conversationType} reply...`
            }
          />
        </div>
      )}
    </div>
  );
};
