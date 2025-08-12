'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
  Smile,
  Clock,
  User,
  ChevronRight,
  Bot
} from 'lucide-react';
import { 
  useUnviewedEmails, 
  useThreads,
  useManualEmailReply,
  useMarkEmailViewed,
  useEmailActions,
  outreachKeys
} from '@/src/features/outreach/hooks';
import { useInboxStore } from '@/src/stores/inbox-store';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import { Campaign, CampaignConfig } from '@/src/features/campaigns/calls';
import { useCampaign } from '@/src/features/campaigns/hooks';
import { campaignCalls } from '@/src/features/campaigns/calls';

interface ThreadMessage {
  id: string;
  direction: 'sent' | 'received';
  timestamp: string;
  subject: string;
  text: string;
  renderedHtml: string;
  snippet: string;
  isReply: boolean;
  position: number;
}

interface ConversationParticipant {
  email: string;
  name: string;
}

interface ConversationParticipants {
  lead: ConversationParticipant;
  agent: ConversationParticipant;
}

interface EmailConversation {
  conversationKey: string;
  campaignId: string;
  leadEmail: string;
  stepId: string;
  subject: string;
  lastMessageAt: string;
  messageCount: number;
  unreadCount: number;
  snippet: string;
  participants: ConversationParticipants;
  messages: ThreadMessage[];
  isRead: boolean;
  hasReplies: boolean;
  lastActivity: string;
}

interface UnviewedEmail {
  id: string;
  campaignId: string;
  leadEmail: string;
  stepId: string;
  threadId: string;
  messageId: string;
  timestamp: string;
  createdAt: string;
  updatedAt: string;
}

export const InboxInterface: React.FC = () => {
  const [selectedThread, setSelectedThread] = useState<EmailConversation | null>(null);
  const [replyMode, setReplyMode] = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'unread' | 'replied'>('all');
  const [markingViewed, setMarkingViewed] = useState<string | null>(null);
  
  // Store
  const { unviewedCount, setUnviewedCount } = useInboxStore();
  
  // Hooks
  const { data: unviewedEmails, isLoading: loadingEmails, refetch } = useUnviewedEmails('all');
  const { data: threads, isLoading: loadingThreads } = useThreads(200);
  
  const manualReply = useManualEmailReply();
  const markViewed = useMarkEmailViewed();
  const emailActions = useEmailActions();
  const queryClient = useQueryClient();

  // Update unviewed count in store
  useEffect(() => {
    if (unviewedEmails?.data) {
      console.log('Unviewed emails loaded:', unviewedEmails.data);
      setUnviewedCount(unviewedEmails.data.length);
    }
  }, [unviewedEmails?.data, setUnviewedCount]);

  // Create a map of unviewed thread IDs for badge display
  const unviewedThreadIds = useMemo(() => {
    if (!unviewedEmails?.data) return new Set();
    
    // Create a set of all possible identifiers for unviewed emails
    const threadIdentifiers = new Set();
    
    unviewedEmails.data.forEach(email => {
      // Add the threadId if it exists
      if (email.threadId) {
        threadIdentifiers.add(email.threadId);
      }
      
      // Add the conversationKey format (campaignId-leadEmail-stepId)
      const conversationKey = `${email.campaignId}-${email.leadEmail}-${email.stepId}`;
      threadIdentifiers.add(conversationKey);
      
      // Add individual identifiers for matching
      threadIdentifiers.add(`campaign:${email.campaignId}`);
      threadIdentifiers.add(`lead:${email.leadEmail}`);
      threadIdentifiers.add(`step:${email.stepId}`);
    });
    
    console.log('Unviewed thread identifiers:', Array.from(threadIdentifiers));
    console.log('Unviewed emails with details:', unviewedEmails.data.map(email => ({
      id: email.id,
      threadId: email.threadId,
      campaignId: email.campaignId,
      leadEmail: email.leadEmail,
      stepId: email.stepId,
      conversationKey: `${email.campaignId}-${email.leadEmail}-${email.stepId}`
    })));
    
    return threadIdentifiers;
  }, [unviewedEmails?.data]);

  // Use conversations directly (no grouping needed since backend returns conversation objects)
  const conversations = useMemo(() => {
    if (!threads?.data) return [];
    
    console.log('Threads loaded:', threads.data);
    console.log('Threads with conversationKey:', threads.data.map(thread => ({
      conversationKey: thread.conversationKey,
      campaignId: thread.campaignId,
      leadEmail: thread.leadEmail,
      stepId: thread.stepId
    })));
    
    // Sort conversations by latest message
    return threads.data.sort((a, b) => 
      new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime()
    );
  }, [threads?.data]);

  // Filter conversations based on search and filter
  const filteredConversations = useMemo(() => {
    return conversations.filter(conversation => {
      // Check if this conversation has unviewed emails using multiple methods
      let hasUnviewed = false;
      
      if (unviewedEmails?.data) {
        // Method 1: Direct conversationKey match
        hasUnviewed = unviewedEmails.data.some(
          email => email.threadId === conversation.conversationKey
        );
        
        // Method 2: Match by campaignId, leadEmail, and stepId combination
        if (!hasUnviewed) {
          hasUnviewed = unviewedEmails.data.some(
            email => email.campaignId === conversation.campaignId &&
                     email.leadEmail === conversation.leadEmail &&
                     email.stepId === conversation.stepId
          );
        }
        
        // Method 3: Create a potential conversationKey and match
        if (!hasUnviewed) {
          const potentialConversationKey = `${conversation.campaignId}-${conversation.leadEmail}-${conversation.stepId}`;
          hasUnviewed = unviewedEmails.data.some(
            email => email.threadId === potentialConversationKey
          );
        }
        
        // Method 4: Check if any of the conversation identifiers match unviewed thread identifiers
        if (!hasUnviewed) {
          const conversationIdentifiers = [
            conversation.conversationKey,
            `campaign:${conversation.campaignId}`,
            `lead:${conversation.leadEmail}`,
            `step:${conversation.stepId}`
          ];
          
          hasUnviewed = conversationIdentifiers.some(identifier => 
            unviewedThreadIds.has(identifier)
          );
        }
      }
      
      const matchesSearch = searchQuery === '' || 
        conversation.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
        conversation.participants.lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        conversation.participants.agent.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        conversation.snippet.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesFilter = filterType === 'all' || 
        (filterType === 'unread' && hasUnviewed) ||
        (filterType === 'replied' && conversation.hasReplies);
      
      return matchesSearch && matchesFilter;
    });
  }, [conversations, searchQuery, filterType, unviewedThreadIds, unviewedEmails?.data]);

  // Properly check if AI responses are enabled for a campaign
  const isAIResponseEnabled = (campaignId: string): boolean => {
    console.log('Checking AI response status for campaign:', campaignId);
    
    // Get campaign data from cache if available
    const campaignQueries = queryClient.getQueriesData<{ data: Campaign }>({
      queryKey: ['campaigns', 'detail', campaignId],
    });
    
    console.log('Found campaign queries in cache:', campaignQueries.length);
    
    for (const [, campaignData] of campaignQueries) {
      console.log('Campaign data from cache:', campaignData);
      if (campaignData?.data?.config?.aiResponses) {
        console.log('AI responses enabled for campaign:', campaignId);
        return true;
      }
    }
    
    // If no campaign data found in cache, try to fetch it
    console.log('No campaign data found in cache, attempting to fetch for campaign:', campaignId);
    prefetchCampaignData(campaignId);
    
    // Default to false if no campaign data found
    console.log('Defaulting to AI responses disabled for campaign:', campaignId);
    return false;
  };

  // Function to prefetch campaign data for threads
  const prefetchCampaignData = async (campaignId: string) => {
    try {
      console.log('Prefetching campaign data for:', campaignId);
      await queryClient.prefetchQuery({
        queryKey: ['campaigns', 'detail', campaignId],
        queryFn: () => campaignCalls.getCampaignById(campaignId),
        staleTime: 300000, // 5 minutes
      });
      console.log('Campaign data prefetched successfully for:', campaignId);
    } catch (error) {
      console.error('Failed to prefetch campaign data for:', campaignId, error);
    }
  };

  // Prefetch campaign data for threads when they load
  useEffect(() => {
    if (threads?.data) {
      const uniqueCampaignIds = [...new Set(threads.data.map(thread => thread.campaignId))];
      uniqueCampaignIds.forEach(campaignId => {
        prefetchCampaignData(campaignId);
      });
    }
  }, [threads?.data]);

  // Also fetch campaign data when component mounts
  useEffect(() => {
    if (threads?.data && threads.data.length > 0) {
      const uniqueCampaignIds = [...new Set(threads.data.map(thread => thread.campaignId))];
      uniqueCampaignIds.forEach(campaignId => {
        prefetchCampaignData(campaignId);
      });
    }
  }, []); // Empty dependency array for mount-only execution

  const handleThreadSelect = async (thread: EmailConversation) => {
    console.log('handleThreadSelect called with thread:', thread);
    console.log('unviewedThreadIds:', Array.from(unviewedThreadIds));
    console.log('thread.conversationKey:', thread.conversationKey);
    console.log('AI responses enabled for this campaign:', isAIResponseEnabled(thread.campaignId));
    
    setSelectedThread(thread);
    setReplyMode(false);
    setReplyContent('');
    
    // Try multiple ways to match unviewed emails with this thread
    let threadUnviewedEmails: any[] = [];
    
    if (unviewedEmails?.data) {
      // Method 1: Direct conversationKey match
      threadUnviewedEmails = unviewedEmails.data.filter(
        email => email.threadId === thread.conversationKey
      );
      console.log('Method 1 - Direct conversationKey match found:', threadUnviewedEmails.length, 'emails');
      
      // Method 2: Match by campaignId, leadEmail, and stepId combination
      if (threadUnviewedEmails.length === 0) {
        threadUnviewedEmails = unviewedEmails.data.filter(
          email => email.campaignId === thread.campaignId &&
                   email.leadEmail === thread.leadEmail &&
                   email.stepId === thread.stepId
        );
        console.log('Method 2 - Combination match found:', threadUnviewedEmails.length, 'emails');
      }
      
      // Method 3: Create a potential conversationKey and match
      if (threadUnviewedEmails.length === 0) {
        const potentialConversationKey = `${thread.campaignId}-${thread.leadEmail}-${thread.stepId}`;
        threadUnviewedEmails = unviewedEmails.data.filter(
          email => email.threadId === potentialConversationKey
        );
        console.log('Method 3 - Generated key match found:', threadUnviewedEmails.length, 'emails');
      }
      
      // Method 4: Check if any of the thread identifiers match unviewed thread identifiers
      if (threadUnviewedEmails.length === 0) {
        const threadIdentifiers = [
          thread.conversationKey,
          `campaign:${thread.campaignId}`,
          `lead:${thread.leadEmail}`,
          `step:${thread.stepId}`
        ];
        
        threadUnviewedEmails = unviewedEmails.data.filter(email => {
          const emailIdentifiers = [
            email.threadId,
            `${email.campaignId}-${email.leadEmail}-${email.stepId}`,
            `campaign:${email.campaignId}`,
            `lead:${email.leadEmail}`,
            `step:${email.stepId}`
          ];
          
          return emailIdentifiers.some(emailId => 
            threadIdentifiers.includes(emailId)
          );
        });
        console.log('Method 4 - Identifier match found:', threadUnviewedEmails.length, 'emails');
      }
    }
    
    console.log('Final unviewed emails for thread:', threadUnviewedEmails);
    console.log('Total unviewed emails available:', unviewedEmails?.data?.length || 0);
    
    // Mark as viewed if we found any unviewed emails
    if (threadUnviewedEmails.length > 0) {
      console.log('Thread has unviewed emails, marking as viewed...');
      setMarkingViewed(thread.conversationKey);
      try {
        console.log('Marking', threadUnviewedEmails.length, 'emails as viewed');
        // Mark all unviewed emails in this thread as viewed
        for (const unviewedEmail of threadUnviewedEmails) {
          console.log('Marking email as viewed:', {
            campaignId: unviewedEmail.campaignId,
            leadEmail: unviewedEmail.leadEmail,
            stepId: unviewedEmail.stepId,
            messageId: unviewedEmail.messageId
          });
          
          await emailActions.markEmailViewed(
            unviewedEmail.campaignId,
            unviewedEmail.leadEmail,
            unviewedEmail.stepId,
            unviewedEmail.messageId,
            false // repliedTo = false
          );
          console.log('Email marked as viewed successfully');
        }
        
        // Refetch to update unviewed count
        console.log('Refetching unviewed emails...');
        refetch();
      } catch (error) {
        console.error('Failed to mark as viewed:', error);
        // Error handling is already done in the useEmailActions hook
      } finally {
        setMarkingViewed(null);
      }
    } else {
      console.log('No unviewed emails found for this thread');
      console.log('This might indicate a mismatch between thread data and unviewed emails data');
      console.log('Thread data:', {
        conversationKey: thread.conversationKey,
        campaignId: thread.campaignId,
        leadEmail: thread.leadEmail,
        stepId: thread.stepId
      });
    }
  };

  const handleSendReply = async () => {
    if (!selectedThread || !replyContent.trim()) return;

    const latestMessage = selectedThread.messages[selectedThread.messages.length - 1];
    if (!latestMessage?.id) {
      toast.error('Cannot send reply: No valid message to reply to');
      return;
    }

    try {
      await emailActions.manualReply({
        campaignId: selectedThread.campaignId,
        leadEmail: selectedThread.leadEmail,
        stepId: selectedThread.stepId,
        messageId: latestMessage.id,
        subject: `${selectedThread.subject}`,
        body: replyContent,
        replyTo: undefined,
        fromEmail: selectedThread.participants?.agent?.email
      });

      setReplyContent('');
      setReplyMode(false);
      
      // Refetch to get updated thread
      refetch();
    } catch (error) {
      console.error('Failed to send reply:', error);
      // Error handling is already done in the useEmailActions hook
    }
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
    if (name && name !== email) {
      return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    }
    return email.slice(0, 2).toUpperCase();
  };



  // Helper function to safely render text content
  const renderTextContent = (text: string, maxLength: number = 80) => {
    if (!text) return 'No content available';
    
    // Convert to string if it's an object
    const textString = typeof text === 'string' ? text : String(text);
    
    // Clean the text and truncate
    const cleanedText = textString
      .replace(/<[^>]*>/g, '') // Remove HTML tags
      .replace(/&lt;/g, '<') // Decode HTML entities
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\s+/g, ' ') // Replace multiple spaces with single space
      .trim();
    
    // For reply content, try to extract just the current reply part
    if (cleanedText.includes('On ') && cleanedText.includes(' wrote:')) {
      // Extract content before the "On ... wrote:" part
      const replyMatch = cleanedText.match(/^(.+?)(?=On .+? wrote:)/);
      if (replyMatch && replyMatch[1].trim()) {
        const replyText = replyMatch[1].trim();
        return replyText.length > maxLength 
          ? `${replyText.substring(0, maxLength)}...` 
          : replyText;
      }
    }
    
    return cleanedText.length > maxLength 
      ? `${cleanedText.substring(0, maxLength)}...` 
      : cleanedText;
  };

  // Helper function to extract reply context from renderedHtml
  const extractReplyContext = (renderedHtml: string) => {
    if (!renderedHtml) return null;
    
    // Extract the sender name from the "On ... wrote:" part
    // Handle both formats: "On Name, email wrote:" and "On Name &lt;email&gt; wrote:"
    const wroteMatch = renderedHtml.match(/On (.+?) wrote:/);
    if (wroteMatch) {
      let sender = wroteMatch[1];
      
      // Clean up HTML entities and extract just the name
      sender = sender
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&amp;/g, '&')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'");
      
      // Extract just the name part (before the email)
      const nameMatch = sender.match(/^(.+?)(?:,|\s*<|$)/);
      if (nameMatch) {
        const name = nameMatch[1].trim();
        // If name is too long, truncate it
        return name.length > 20 ? name.substring(0, 20) + '...' : name;
      }
      
      const cleanSender = sender.trim();
      return cleanSender.length > 20 ? cleanSender.substring(0, 20) + '...' : cleanSender;
    }
    
    return null;
  };

  if (loadingEmails || loadingThreads) {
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
      {/* Left Sidebar - Thread List */}
      <div className="w-96 h-full border-r border-gray-200 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-xl font-semibold text-gray-900">Inbox</h1>
            <div className="flex items-center space-x-2">
              <Badge variant="secondary" className="bg-red-100 text-red-800">
                {unviewedCount} unread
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
              { key: 'all', label: 'All', count: conversations.length },
              { 
                key: 'unread', 
                label: 'Unread', 
                count: conversations.filter(c => {
                  // Check if this conversation has unviewed emails using multiple methods
                  let hasUnviewed = false;
                  
                  // Method 1: Direct conversationKey match
                  if (unviewedThreadIds.has(c.conversationKey)) {
                    hasUnviewed = true;
                  }
                  
                  // Method 2: Match by campaignId, leadEmail, and stepId combination
                  if (!hasUnviewed && unviewedEmails?.data) {
                    hasUnviewed = unviewedEmails.data.some(
                      email => email.campaignId === c.campaignId &&
                               email.leadEmail === c.leadEmail &&
                               email.stepId === c.stepId
                    );
                  }
                  
                  // Method 3: Create a potential conversationKey and match
                  if (!hasUnviewed && unviewedEmails?.data) {
                    const potentialConversationKey = `${c.campaignId}-${c.leadEmail}-${c.stepId}`;
                    hasUnviewed = unviewedEmails.data.some(
                      email => email.threadId === potentialConversationKey
                    );
                  }
                  
                  return hasUnviewed;
                }).length 
              },
              { key: 'replied', label: 'Replied', count: conversations.filter(c => c.hasReplies).length }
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

        {/* Thread List */}
        <ScrollArea className="flex-1">
          <div className="p-2 w-[380px]">
            {filteredConversations.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Mail className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                <p>No emails found</p>
              </div>
            ) : (
              filteredConversations.map((conversation) => {
                // Check if this conversation has unviewed emails using multiple methods
                let hasUnviewed = false;
                
                // Method 1: Direct conversationKey match
                if (unviewedThreadIds.has(conversation.conversationKey)) {
                  hasUnviewed = true;
                }
                
                // Method 2: Match by campaignId, leadEmail, and stepId combination
                if (!hasUnviewed && unviewedEmails?.data) {
                  hasUnviewed = unviewedEmails.data.some(
                    email => email.campaignId === conversation.campaignId &&
                             email.leadEmail === conversation.leadEmail &&
                             email.stepId === conversation.stepId
                  );
                }
                
                // Method 3: Create a potential conversationKey and match
                if (!hasUnviewed && unviewedEmails?.data) {
                  const potentialConversationKey = `${conversation.campaignId}-${conversation.leadEmail}-${conversation.stepId}`;
                  hasUnviewed = unviewedEmails.data.some(
                    email => email.threadId === potentialConversationKey
                  );
                }
                
                const isSelected = selectedThread?.conversationKey === conversation.conversationKey;
                const isMarkingViewed = markingViewed === conversation.conversationKey;
                
                return (
                    <div
                      key={conversation.conversationKey}
                      onClick={() => !isMarkingViewed && handleThreadSelect(conversation)}
                      className={`p-3 rounded-lg transition-all hover:bg-gray-50 mb-2 border ${
                        isMarkingViewed 
                          ? 'cursor-not-allowed opacity-75' 
                          : 'cursor-pointer'
                      } ${
                        isSelected 
                          ? 'bg-blue-50 border-blue-200 shadow-sm' 
                          : hasUnviewed
                            ? 'bg-gray-50 border-gray-200 shadow-sm'
                            : 'bg-white border-gray-100 hover:border-gray-200'
                      }`}
                    >
                      <div className="flex items-start space-x-3">
                        <Avatar className="h-8 w-8 flex-shrink-0">
                          <AvatarImage src="" />
                          <AvatarFallback className="text-xs bg-gray-100">
                            {getInitials(conversation.participants.lead.name, conversation.participants.lead.email)}
                          </AvatarFallback>
                        </Avatar>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <div className="flex items-center space-x-2">
                              <span className={`text-sm font-medium truncate ${
                                hasUnviewed ? 'text-gray-900' : 'text-gray-700'
                              }`}>
                                {conversation.participants.lead.name || conversation.participants.lead.email}
                              </span>
                              {hasUnviewed && !isMarkingViewed && (
                                <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0"></div>
                              )}
                              {isMarkingViewed && (
                                <RefreshCw className="h-3 w-3 text-blue-500 animate-spin flex-shrink-0" />
                              )}
                            </div>
                            <span className="text-xs text-gray-500 flex-shrink-0">
                              {formatTimestamp(conversation.lastMessageAt)}
                            </span>
                          </div>
                          
                          <div className="flex items-start justify-between">
                            <div className={`text-sm mb-1 truncate flex-1 ${
                              hasUnviewed ? 'font-medium text-gray-900' : 'text-gray-700'
                            }`}>
                              {conversation.subject || 'No subject'}
                            </div>
                            {hasUnviewed && (
                              <Badge 
                                variant="destructive" 
                                className="ml-2 flex-shrink-0 text-xs bg-red-500 text-white"
                              >
                                {conversation.unreadCount}
                              </Badge>
                            )}
                          </div>
                          
                          <div className="text-xs text-gray-500 truncate">
                            {renderTextContent(conversation.snippet || conversation.messages[conversation.messages.length - 1]?.text, 80)}
                          </div>
                          {conversation.messages[conversation.messages.length - 1]?.isReply && conversation.messages[conversation.messages.length - 1]?.renderedHtml && (
                            <div className="text-xs text-blue-600 mt-1">
                              ↳ {extractReplyContext(conversation.messages[conversation.messages.length - 1].renderedHtml) || 'previous message'}
                            </div>
                          )}
                          
                          <div className="flex items-center justify-between mt-1">
                            <div className="flex items-center space-x-2">
                              {conversation.hasReplies && (
                                <Badge variant="outline" className="text-xs">
                                  Replied
                                </Badge>
                              )}
                              {conversation.messages[0]?.isReply && (
                                <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-700">
                                  <Reply className="h-3 w-3 mr-1" />
                                  Reply
                                </Badge>
                              )}
                            </div>
                            {conversation.messageCount > 1 && (
                              <Badge variant="secondary" className="text-xs bg-green-100 text-green-700">
                                {conversation.messageCount} messages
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

      {/* Right Side - Email View */}
      <div className="flex-1 flex flex-col">
        {selectedThread ? (
          <>
            {/* Email Header */}
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start space-x-4">
                  <Avatar className="h-12 w-12">
                    <AvatarImage src="" />
                    <AvatarFallback className="bg-gray-100">
                      {getInitials(selectedThread.participants.lead.name, selectedThread.participants.lead.email)}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div>
                    <div className="flex items-center space-x-2 mb-1">
                      <h2 className="text-lg font-semibold text-gray-900">
                        {selectedThread.participants.lead.name || selectedThread.participants.lead.email}
                      </h2>
                      <span className="text-sm text-gray-500">
                        &lt;{selectedThread.participants.lead.email}&gt;
                      </span>
                    </div>
                    <div className="text-sm text-gray-600 mb-2">
                      {formatTimestamp(selectedThread.lastMessageAt)}
                    </div>
                    <div className="flex items-center space-x-2">
                      <h3 className="text-xl font-medium text-gray-900">
                        {selectedThread.subject || 'No subject'}
                      </h3>
                      {selectedThread.messages[0]?.isReply && (
                        <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-700">
                          <Reply className="h-3 w-3 mr-1" />
                          Reply
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  {/* Show reply button only if AI responses are disabled */}
                  {!isAIResponseEnabled(selectedThread.campaignId) && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setReplyMode(!replyMode)}
                      className="h-10 w-10"
                      title="Reply to this email"
                    >
                      <Reply className="h-4 w-4" />
                    </Button>
                  )}
                  
                  {/* Show AI indicator if AI responses are enabled */}
                  {isAIResponseEnabled(selectedThread.campaignId) && (
                    <div className="flex items-center space-x-2 px-3 py-1 bg-green-100 rounded-full">
                      <Bot className="h-4 w-4 text-green-600" />
                      <span className="text-xs text-green-700 font-medium">AI Enabled</span>
                    </div>
                  )}
                  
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
                {selectedThread.messages && selectedThread.messages.length > 1 ? (
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-sm font-medium text-gray-700">Thread History</h4>
                      <Badge variant="outline" className="text-xs">
                        {selectedThread.messageCount} messages in conversation
                      </Badge>
                    </div>
                    <div className="space-y-3">
                      {selectedThread.messages.slice(0, -1).map((message: ThreadMessage) => (
                        <div
                          key={message.id}
                          className={`p-4 rounded-lg border ${
                            message.direction === 'sent' 
                              ? 'bg-blue-50 border-blue-200 ml-8' 
                              : 'bg-gray-50 border-gray-200 mr-8'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center space-x-2">
                              <span className="text-sm font-medium">
                                {message.direction === 'sent' ? 'You' : selectedThread.participants.lead.name}
                              </span>
                              {message.direction === 'sent' && (
                                <Badge variant="outline" className="text-xs">
                                  Sent
                                </Badge>
                              )}
                            </div>
                            <span className="text-xs text-gray-500">
                              {formatTimestamp(message.timestamp)}
                            </span>
                          </div>
                          <div className="text-sm text-gray-600">
                            {message.renderedHtml ? (
                              <div 
                                className="email-content gmail-style"
                                dangerouslySetInnerHTML={{ __html: message.renderedHtml }}
                                style={{
                                  fontSize: '13px',
                                  lineHeight: '1.5',
                                  color: '#5f6368',
                                }}
                              />
                            ) : (
                              <div className="whitespace-pre-wrap">
                                {renderTextContent(message.text || '', 200)}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="mb-6">
                    <h4 className="text-sm font-medium text-gray-700 mb-3">Thread History</h4>
                    <div className="text-sm text-gray-500 italic">
                      No thread history available
                    </div>
                  </div>
                )}

                {/* Current Email */}
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <div className="prose max-w-none">
                    {selectedThread.messages[selectedThread.messages.length - 1]?.renderedHtml ? (
                      <div 
                        className="email-content gmail-style"
                        dangerouslySetInnerHTML={{ __html: selectedThread.messages[selectedThread.messages.length - 1].renderedHtml }}
                        style={{
                          fontSize: '14px',
                          lineHeight: '1.6',
                          color: '#202124',
                          fontFamily: 'Roboto, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
                        }}
                      />
                    ) : selectedThread.messages[selectedThread.messages.length - 1]?.text ? (
                      <div 
                        className="whitespace-pre-wrap text-gray-700 leading-relaxed"
                      >
                        {renderTextContent(selectedThread.messages[selectedThread.messages.length - 1].text || '', 1000)}
                      </div>
                    ) : (
                      <div className="whitespace-pre-wrap text-gray-700 leading-relaxed">
                        {renderTextContent(selectedThread.messages[selectedThread.messages.length - 1]?.text || '', 1000)}
                      </div>
                    )}
                  </div>
                </div>

                {/* Reply Section - Only show if AI responses are disabled */}
                {replyMode && !isAIResponseEnabled(selectedThread.campaignId) && (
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
                    
                    <Textarea
                      value={replyContent}
                      onChange={(e) => setReplyContent(e.target.value)}
                      placeholder="Type your reply..."
                      className="w-full h-32 p-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    
                    <div className="flex items-center justify-between mt-4">
                      <div className="text-sm text-gray-500">
                        Replying to {selectedThread.participants.lead.name || selectedThread.participants.lead.email}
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
                          disabled={emailActions.isLoading || !replyContent.trim()}
                          className="bg-blue-600 hover:bg-blue-700"
                        >
                          <Send className="h-4 w-4 mr-2" />
                          {emailActions.isLoading ? 'Sending...' : 'Send Reply'}
                        </Button>
                      </div>
                    </div>
                  </div>
                )}

                {/* AI Response Notice */}
                {isAIResponseEnabled(selectedThread.campaignId) && (
                  <div className="mt-6 bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-center space-x-2">
                      <Bot className="h-5 w-5 text-green-600" />
                      <div>
                        <h4 className="text-sm font-medium text-green-800">AI Response Enabled</h4>
                        <p className="text-sm text-green-700">
                          This campaign has AI responses enabled. Replies will be handled automatically.
                        </p>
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