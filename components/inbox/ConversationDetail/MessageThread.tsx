import React, { useRef, useEffect, useState } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { ChevronDown } from 'lucide-react';
import type { ThreadMessage, Conversation, MessageReaction } from '../types';

interface MessageThreadProps {
  conversation: Conversation;
  messages: ThreadMessage[];
}

export const MessageThread: React.FC<MessageThreadProps> = ({ conversation, messages }) => {
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const [isAutoScrolling, setIsAutoScrolling] = useState(false);
  const [isUserScrolling, setIsUserScrolling] = useState(false);
  
  // Sort messages by timestamp to ensure chronological order (ascending)
  const sortedMessages = [...messages].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
    
    // For recent messages (less than 24 hours), show time only
    if (diffInHours < 24) {
      const time = date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: false
      });
      return time;
    }
    
    // For older messages, show date in format "13 Dec 2025"
    const day = date.getDate();
    const month = date.toLocaleDateString('en-US', { month: 'short' });
    const year = date.getFullYear();
    
    return `${day} ${month} ${year}`;
  };

  // Auto-scroll to bottom when messages change (only if user hasn't manually scrolled up)
  useEffect(() => {
    if (messagesEndRef.current && !isUserScrolling) {
      setIsAutoScrolling(true);
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
      
      // Reset auto-scrolling flag after animation
      const timer = setTimeout(() => {
        setIsAutoScrolling(false);
      }, 500);
      
      return () => clearTimeout(timer);
    }
  }, [sortedMessages.length, isUserScrolling]);

  // Handle scroll events to show/hide scroll button
  const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
    if (isAutoScrolling) return;
    
    const target = event.target as HTMLDivElement;
    const scrollTop = target.scrollTop;
    const scrollHeight = target.scrollHeight;
    const clientHeight = target.clientHeight;
    
    // Check if user is near bottom (within 100px)
    const isNearBottom = scrollHeight - scrollTop - clientHeight < 100;
    
    // Update user scrolling state
    setIsUserScrolling(!isNearBottom);
    
    // Show scroll button if not at bottom
    setShowScrollButton(!isNearBottom);
  };

  // Scroll to bottom function
  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      setIsUserScrolling(false);
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const getSenderName = (message: ThreadMessage) => {
    if (message.direction === 'sent') {
      return 'You';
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

  const renderReactions = (reactions: MessageReaction[], messageDirection: 'sent' | 'received') => {
    if (!reactions || reactions.length === 0) return null;

    // Group reactions by emoji value
    const groupedReactions = reactions.reduce((acc, reaction) => {
      const key = reaction.value;
      if (!acc[key]) {
        acc[key] = [];
      }
      acc[key].push(reaction);
      return acc;
    }, {} as Record<string, MessageReaction[]>);

    return (
      <div className="flex flex-wrap gap-1 justify-end mt-1">
        {Object.entries(groupedReactions).map(([emoji, reactionGroup]) => (
          <div
            key={emoji}
            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-xs ${
              messageDirection === 'sent' 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-300 text-gray-700'
            }`}
          >
            <span className="text-xs">{emoji}</span>
            {reactionGroup.length > 1 && (
              <span className="text-xs font-medium">{reactionGroup.length}</span>
            )}
          </div>
        ))}
      </div>
    );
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
    <div className="relative h-full">
      <ScrollArea 
        ref={scrollAreaRef}
        className="h-full"
        onScrollCapture={handleScroll}
      >
        <div className="space-y-3 p-3">
          {sortedMessages.map((message, index) => (
          <div key={message.id} className="space-y-2">
            <div
              className={`flex ${
                message.direction === 'sent' ? 'justify-end' : 'justify-start'
              }`}
            >
              <div
                className={`max-w-[80%] rounded-lg p-3 ${
                  message.direction === 'sent'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-900'
                }`}
              >
                {/* Message Header */}
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-xs">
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

                {/* Reactions - positioned at bottom right like WhatsApp */}
                {message.reactions && message.reactions.length > 0 && (
                  <div className="flex justify-end">
                    {renderReactions(message.reactions, message.direction)}
                  </div>
                )}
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
        {/* Invisible element to scroll to */}
        <div ref={messagesEndRef} />
        </div>
      </ScrollArea>
      
      {/* Scroll to bottom button - centered in the message area */}
      {showScrollButton && (
        <div className="absolute inset-0 top-2 flex justify-center pointer-events-none z-10">
          <Button
            onClick={scrollToBottom}
            size="sm"
            className="rounded-full border-2 border-gray-200 pointer-events-auto shadow-lg bg-white hover:bg-gray-50"
            variant="outline"
          >
            <ChevronDown className="h-4 w-4 mr-2" />
            Latest Messages
          </Button>
        </div>
      )}
    </div>
  );
};
