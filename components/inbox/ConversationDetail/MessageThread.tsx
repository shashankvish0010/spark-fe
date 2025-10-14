import React from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import type { ThreadMessage, Conversation } from '../types';

interface MessageThreadProps {
  conversation: Conversation;
  messages: ThreadMessage[];
}

export const MessageThread: React.FC<MessageThreadProps> = ({ conversation, messages }) => {
  // Sort messages by position to ensure chronological order
  const sortedMessages = [...messages].sort((a, b) => a.position - b.position);

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  const getSenderName = (message: ThreadMessage) => {
    if (message.direction === 'sent') {
      return conversation.participants.agent.name || 'You';
    } else {
      return conversation.participants.lead.name || conversation.participants.lead.email;
    }
  };

  const renderMessageContent = (message: ThreadMessage) => {
    if (conversation.type === 'email' && message.renderedHtml) {
      // For emails, render HTML content (sanitized)
      return (
        <div 
          className="prose prose-sm max-w-none"
          dangerouslySetInnerHTML={{ __html: message.renderedHtml }}
        />
      );
    } else {
      // For SMS or when no HTML is available, render plain text
      return (
        <div className="whitespace-pre-wrap">
          {message.text || message.snippet}
        </div>
      );
    }
  };

  if (sortedMessages.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center text-gray-500">
          <p>No messages in this conversation</p>
        </div>
      </div>
    );
  }

  return (
    <ScrollArea className="h-full">
      <div className="space-y-4 p-4">
        {sortedMessages.map((message, index) => (
          <div key={message.id} className="space-y-2">
            <div
              className={`flex ${
                message.direction === 'sent' ? 'justify-end' : 'justify-start'
              }`}
            >
              <div
                className={`max-w-[80%] rounded-lg p-4 ${
                  message.direction === 'sent'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-900'
                }`}
              >
                {/* Message Header */}
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <span className="font-medium text-sm">
                      {getSenderName(message)}
                    </span>
                    {message.isReply && (
                      <Badge 
                        variant="secondary" 
                        className={`text-xs ${
                          message.direction === 'sent' 
                            ? 'bg-blue-400 text-white' 
                            : 'bg-gray-200 text-gray-700'
                        }`}
                      >
                        Reply
                      </Badge>
                    )}
                  </div>
                  <span className={`text-xs ${
                    message.direction === 'sent' 
                      ? 'text-blue-100' 
                      : 'text-gray-500'
                  }`}>
                    {formatTimestamp(message.timestamp)}
                  </span>
                </div>

                {/* Subject (for emails) */}
                {conversation.type === 'email' && message.subject && (
                  <div className={`text-sm font-medium mb-2 ${
                    message.direction === 'sent' 
                      ? 'text-blue-100' 
                      : 'text-gray-700'
                  }`}>
                    {message.subject}
                  </div>
                )}

                {/* Message Content */}
                <div className={`text-sm ${
                  message.direction === 'sent' 
                    ? 'text-white' 
                    : 'text-gray-800'
                }`}>
                  {renderMessageContent(message)}
                </div>
              </div>
            </div>

            {/* Separator between messages (except for the last one) */}
            {index < sortedMessages.length - 1 && (
              <div className="flex justify-center">
                <Separator className="w-16" />
              </div>
            )}
          </div>
        ))}
      </div>
    </ScrollArea>
  );
};
