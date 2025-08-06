'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Mail, 
  Reply, 
  MoreVertical, 
  Star, 
  StarOff, 
  Archive, 
  Trash2,
  Search,
  Filter,
  RefreshCw,
  Send,
  Paperclip,
  Smile
} from 'lucide-react';
import { 
  useUnviewedEmails, 
  useThreadHistory, 
  useThreadStats, 
  useEmailActions,
  type UnviewedEmail,
  type ThreadMessage
} from '@/features/outreach';

interface InboxInterfaceProps {
  campaignId?: string;
}

export const InboxInterface: React.FC<InboxInterfaceProps> = ({ campaignId = 'all' }) => {
  const [selectedEmail, setSelectedEmail] = useState<UnviewedEmail | null>(null);
  const [replyMode, setReplyMode] = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'unread' | 'replied'>('all');
  const [threadCounts, setThreadCounts] = useState<Record<string, number>>({});

  // Hooks
  const { data: unviewedEmails, isLoading: loadingEmails, refetch } = useUnviewedEmails(campaignId);
  const { data: threadStats } = useThreadStats(campaignId);
  const { markEmailViewed, manualReply, isLoading } = useEmailActions();
  
  const { data: threadHistory } = useThreadHistory(
    selectedEmail?.campaignId || '',
    selectedEmail?.leadEmail || '',
    selectedEmail?.stepId || ''
  );

  // Auto-refresh every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      refetch();
    }, 30000);

    return () => clearInterval(interval);
  }, [refetch]);

  // Update thread count when thread history changes
  useEffect(() => {
    if (selectedEmail && threadHistory?.data) {
      const emailKey = `${selectedEmail.campaignId}-${selectedEmail.leadEmail}-${selectedEmail.stepId}`;
      setThreadCounts(prev => ({
        ...prev,
        [emailKey]: threadHistory.data.length
      }));
    }
  }, [selectedEmail, threadHistory]);

  const handleEmailSelect = async (email: UnviewedEmail) => {
    setSelectedEmail(email);
    setReplyMode(false);
    setReplyContent('');
    
    // Mark as viewed when selected
    if (!email.isViewed) {
      await markEmailViewed(
        email.campaignId,
        email.leadEmail,
        email.stepId,
        email.messageId,
        false
      );
    }
  };

  const handleSendReply = async () => {
    if (!selectedEmail || !replyContent.trim()) return;

    await manualReply({
      campaignId: selectedEmail.campaignId,
      leadEmail: selectedEmail.leadEmail,
      stepId: selectedEmail.stepId,
      messageId: selectedEmail.messageId,
      subject: `Re: ${selectedEmail.subject}`,
      body: formatReplyAsHTML(replyContent),
      replyTo: 'support@yourdomain.com'
    });

    setReplyContent('');
    setReplyMode(false);
    refetch(); // Refresh to get updated thread
  };

  const formatReplyAsHTML = (content: string): string => {
    // Convert plain text to HTML with proper formatting
    const formattedContent = content
      .split('\n')
      .map(line => `<p>${line}</p>`)
      .join('');
    
    return `
      <div style="font-family: Arial, sans-serif; line-height: 1.6;">
        ${formattedContent}
        <br>
        <p style="color: #666; font-size: 12px; border-top: 1px solid #eee; padding-top: 10px; margin-top: 20px;">
          Best regards,<br>
          Your Team
        </p>
      </div>
    `;
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
    
    if (diffInHours < 24) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffInHours < 48) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString();
    }
  };

  const getInitials = (name: string, email: string) => {
    if (name) {
      return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    }
    return email.slice(0, 2).toUpperCase();
  };

  const getThreadCount = (email: UnviewedEmail) => {
    const emailKey = `${email.campaignId}-${email.leadEmail}-${email.stepId}`;
    return threadCounts[emailKey] || 0;
  };

  const filteredEmails = unviewedEmails?.data?.filter(email => {
    const matchesSearch = email.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         email.senderName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         email.senderEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         email.body.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesFilter = filterType === 'all' || 
                         (filterType === 'unread' && !email.isViewed) ||
                         (filterType === 'replied' && email.repliedTo);
    
    return matchesSearch && matchesFilter;
  }) || [];

  const unreadCount = unviewedEmails?.data?.filter(email => !email.isViewed).length || 0;

  if (loadingEmails) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="flex items-center space-x-2">
          <RefreshCw className="h-5 w-5 animate-spin" />
          <span>Loading inbox...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-white">
      {/* Sidebar - Email List */}
      <div className="w-96 h-full border-r border-gray-200 flex flex-col">
        {/* Header */}
        <div className="p-2 border-b border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-xl font-semibold text-gray-900">Inbox</h1>
            <div className="flex items-center space-x-2">
              <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                {unreadCount} unread
              </Badge>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => refetch()}
                className="h-8 w-8"
              >
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>
          </div>
          
          {/* Search */}
          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search emails..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          {/* Filter Tabs */}
          <div className="flex space-x-1">
            {[
              { key: 'all', label: 'All', count: unviewedEmails?.data?.length || 0 },
              { key: 'unread', label: 'Unread', count: unreadCount },
              { key: 'replied', label: 'Replied', count: unviewedEmails?.data?.filter(e => e.repliedTo).length || 0 }
            ].map((filter) => (
              <button
                key={filter.key}
                onClick={() => setFilterType(filter.key as any)}
                className={`flex-1 px-3 py-2 text-sm rounded-md transition-colors ${
                  filterType === filter.key
                    ? 'bg-blue-100 text-blue-700 font-medium'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {filter.label} ({filter.count})
              </button>
            ))}
          </div>
        </div>

        {/* Email List */}
        <ScrollArea className="flex-1">
          <div className="p-2">
            {filteredEmails.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Mail className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                <p>No emails found</p>
              </div>
            ) : (
              filteredEmails.map((email) => {
                const threadCount = getThreadCount(email);
                return (
                  <div
                    key={email.id}
                    onClick={() => handleEmailSelect(email)}
                    className={`p-3 rounded-lg cursor-pointer transition-all hover:bg-gray-50 mb-2 ${
                      selectedEmail?.id === email.id 
                        ? 'bg-blue-50 border border-blue-200' 
                        : email.isViewed 
                          ? 'bg-white' 
                          : 'bg-blue-50 border-l-4 border-l-blue-500'
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      <Avatar className="h-8 w-8 flex-shrink-0">
                        <AvatarImage src="" />
                        <AvatarFallback className="text-xs">
                          {getInitials(email.senderName || '', email.senderEmail)}
                        </AvatarFallback>
                      </Avatar>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center space-x-2">
                            <span className={`text-sm font-medium truncate ${
                              !email.isViewed ? 'text-gray-900' : 'text-gray-700'
                            }`}>
                              {email.senderName || email.senderEmail}
                            </span>
                            {!email.isViewed && (
                              <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0"></div>
                            )}
                          </div>
                          <span className="text-xs text-gray-500 flex-shrink-0">
                            {formatTimestamp(email.timestamp)}
                          </span>
                        </div>
                        
                        <div className={`text-sm mb-1 truncate ${
                          !email.isViewed ? 'font-medium text-gray-900' : 'text-gray-700'
                        }`}>
                          {email.subject}
                        </div>
                        
                        <div className="text-xs text-gray-500 truncate">
                          {email.body.substring(0, 80)}...
                        </div>
                        
                        <div className="flex items-center justify-between mt-1">
                          {email.repliedTo && (
                            <Badge variant="outline" className="text-xs">
                              Replied
                            </Badge>
                          )}
                          {threadCount > 1 && (
                            <Badge variant="secondary" className="text-xs bg-green-100 text-green-700">
                              {threadCount - 1} replies
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Main Content - Email View */}
      <div className="flex-1 flex flex-col">
        {selectedEmail ? (
          <>
            {/* Email Header */}
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start space-x-4">
                  <Avatar className="h-12 w-12">
                    <AvatarImage src="" />
                    <AvatarFallback>
                      {getInitials(selectedEmail.senderName || '', selectedEmail.senderEmail)}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div>
                    <div className="flex items-center space-x-2 mb-1">
                      <h2 className="text-lg font-semibold text-gray-900">
                        {selectedEmail.senderName || selectedEmail.senderEmail}
                      </h2>
                      <span className="text-sm text-gray-500">
                        &lt;{selectedEmail.senderEmail}&gt;
                      </span>
                    </div>
                    <div className="text-sm text-gray-600 mb-2">
                      {formatTimestamp(selectedEmail.timestamp)}
                    </div>
                    <h3 className="text-xl font-medium text-gray-900">
                      {selectedEmail.subject}
                    </h3>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setReplyMode(!replyMode)}
                    className="h-10 w-10"
                  >
                    <Reply className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-10 w-10">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Email Content */}
            <ScrollArea className="flex-1 p-6">
              <div className="max-w-4xl">
                {/* Thread History */}
                {threadHistory?.data && threadHistory.data.length > 0 && (
                  <div className="mb-6">
                    <h4 className="text-sm font-medium text-gray-700 mb-3">Thread History</h4>
                    <div className="space-y-3">
                      {threadHistory.data.map((message: ThreadMessage) => (
                        <div
                          key={message.id}
                          className={`p-4 rounded-lg border ${
                            message.direction === 'sent' 
                              ? 'bg-blue-50 border-blue-200 ml-8' 
                              : 'bg-gray-50 border-gray-200 mr-8'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium">
                              {message.direction === 'sent' ? 'You' : message.metadata.senderName || message.metadata.senderEmail}
                            </span>
                            <span className="text-xs text-gray-500">
                              {formatTimestamp(message.timestamp)}
                            </span>
                          </div>
                          <div className="text-sm text-gray-700 mb-2">
                            {message.subject}
                          </div>
                          <div className="text-sm text-gray-600 whitespace-pre-wrap">
                            {message.body}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Current Email */}
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <div className="prose max-w-none">
                    <div className="whitespace-pre-wrap text-gray-700 leading-relaxed">
                      {selectedEmail.body}
                    </div>
                  </div>
                </div>

                {/* Reply Section */}
                {replyMode && (
                  <div className="mt-6 bg-white border border-gray-200 rounded-lg p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-lg font-medium text-gray-900">Reply</h4>
                      <div className="flex items-center space-x-2">
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Paperclip className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Smile className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    
                    <textarea
                      value={replyContent}
                      onChange={(e) => setReplyContent(e.target.value)}
                      placeholder="Type your reply..."
                      className="w-full h-32 p-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    
                    <div className="flex items-center justify-between mt-4">
                      <div className="text-sm text-gray-500">
                        Replying to {selectedEmail.senderName || selectedEmail.senderEmail}
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          onClick={() => setReplyMode(false)}
                        >
                          Cancel
                        </Button>
                        <Button
                          onClick={handleSendReply}
                          disabled={isLoading || !replyContent.trim()}
                          className="bg-blue-600 hover:bg-blue-700"
                        >
                          <Send className="h-4 w-4 mr-2" />
                          {isLoading ? 'Sending...' : 'Send Reply'}
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <Mail className="h-16 w-16 mx-auto mb-4 text-gray-300" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Select an email</h3>
              <p className="text-gray-500">Choose an email from the list to view its contents</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}; 