'use client';

import React, { useState, useMemo } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MessageSquare, Phone, Send, Search } from 'lucide-react';
import { useMarkSMSAsViewed, useThreadHistory, useSMSThreadConversationHistory, useSMSThreads, useSendSMSReply, useSMSActions } from '@/features/sms/hooks';
import { UnviewedSMS, SMSThread } from '@/features/sms/calls';

interface SMSInterfaceProps {
  campaignId?: string;
}

export const SMSInterface: React.FC<SMSInterfaceProps> = ({ campaignId }) => {
  const [selectedThread, setSelectedThread] = useState<SMSThread | UnviewedSMS | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [replyContent, setReplyContent] = useState('');

  // Fetch SMS data - ONLY from sms_threads table, not from unviewed/viewed
  const { data: allSMSThreads, isLoading: loadingThreads } = useSMSThreads(200);
  const markSMSAsViewed = useMarkSMSAsViewed();
  const sendSMSReply = useSendSMSReply();
  const smsActions = useSMSActions();
  
  // Fetch thread history when a thread is selected
  const selectedThreadHistory = useThreadHistory(
    selectedThread && 'threadId' in selectedThread ? selectedThread.threadId : ''
  );
  
  // Fetch conversation history from SMSThread table
  const selectedThreadConversationHistory = useSMSThreadConversationHistory(
    selectedThread && 'threadId' in selectedThread ? selectedThread.threadId : ''
  );

  // Use SMS threads directly from database (similar to email threads)
  const smsThreads = useMemo(() => {
    console.log('🔍 Creating SMS threads from database data:', allSMSThreads?.data);
    
    if (!allSMSThreads?.data || !Array.isArray(allSMSThreads.data)) {
      console.log('⚠️ No SMS threads data available from database');
      return [];
    }
    
    console.log('✅ Using database SMS threads:', allSMSThreads.data.length);
    
    // Use threads from database, sorted by last activity
    return allSMSThreads.data.sort((a: SMSThread, b: SMSThread) => 
      new Date(b.lastActivity).getTime() - new Date(a.lastActivity).getTime()
    );
  }, [allSMSThreads?.data]);

  // Filter threads based on search query
  const filteredThreads = useMemo(() => {
    if (!searchQuery.trim()) return smsThreads;
    
    return smsThreads.filter(thread => 
      thread.leadPhone.includes(searchQuery)
    );
  }, [smsThreads, searchQuery]);

  // Handle thread selection
  const handleThreadSelect = (thread: SMSThread | UnviewedSMS) => {
    console.log('📱 [SMSInterface] Thread selected:', {
      threadType: 'messageId' in thread ? 'UnviewedSMS' : 'SMSThread',
      thread: thread
    });
    
    setSelectedThread(thread);
    
    // Mark SMS as viewed if it's an unviewed SMS
    if ('messageId' in thread) {
      // This is an UnviewedSMS object - mark it as viewed
      console.log('📱 [SMSInterface] Processing UnviewedSMS:', {
        hasCampaignId: !!thread.campaignId,
        hasLeadPhone: !!thread.leadPhone,
        hasStepId: !!thread.stepId,
        hasMessageId: !!thread.messageId,
        campaignId: thread.campaignId,
        leadPhone: thread.leadPhone,
        stepId: thread.stepId,
        messageId: thread.messageId
      });
      
      if (thread.campaignId && thread.leadPhone && thread.stepId && thread.messageId) {
        console.log('✅ [SMSInterface] All required fields present, calling markSMSAsViewed');
        
        smsActions.markSMSAsViewed({
          campaignId: thread.campaignId,
          leadPhone: thread.leadPhone,
          stepId: thread.stepId,
          messageId: thread.messageId,
          repliedTo: false
        });
      } else {
        console.error('❌ [SMSInterface] Missing required fields for marking SMS as viewed:', {
          campaignId: thread.campaignId,
          leadPhone: thread.leadPhone,
          stepId: thread.stepId,
          messageId: thread.messageId
        });
      }
    } else {
      // This is an SMSThread object from database - no need to mark as viewed
      // since it's already processed and stored in the database
      console.log('📱 [SMSInterface] SMS thread selected (already processed):', {
        threadId: thread.threadId,
        campaignId: thread.campaignId,
        leadPhone: thread.leadPhone,
        lastActivity: thread.lastActivity
      });
    }
  };

  // Handle send SMS reply
  const handleSendReply = async () => {
    if (!selectedThread || !replyContent.trim()) return;
    
    try {
      console.log('📱 Sending SMS reply:', replyContent);
      
      // Get the campaign and phone information from the selected thread
      let campaignId: string, leadPhone: string;
      
      if ('campaignId' in selectedThread) {
        // This is an SMSThread
        campaignId = selectedThread.campaignId;
        leadPhone = selectedThread.leadPhone;
      } else if ('messageId' in selectedThread) {
        // This is an UnviewedSMS
        campaignId = (selectedThread as UnviewedSMS).campaignId;
        leadPhone = (selectedThread as UnviewedSMS).leadPhone;
      } else {
        console.error('❌ Unknown thread type');
        return;
      }
      
      // Send SMS using the new API format
      await sendSMSReply.mutateAsync({
        campaignId,
        leadPhone,
        message: replyContent
      });
      
      console.log('✅ SMS reply sent successfully');
      setReplyContent('');
      
      // Mark SMS as replied after successful send
      try {
        if ('messageId' in selectedThread) {
          // For UnviewedSMS, mark as replied
          await smsActions.markSMSAsViewed({
            campaignId: selectedThread.campaignId,
            leadPhone: selectedThread.leadPhone,
            stepId: selectedThread.stepId,
            messageId: selectedThread.messageId,
            repliedTo: true
          });
          console.log('✅ SMS marked as replied successfully');
        }
      } catch (markError) {
        console.warn('⚠️ Failed to mark SMS as replied:', markError);
        // Don't fail the entire operation if marking fails
      }
      
      // Refresh the conversation history
      selectedThreadConversationHistory.refetch();
      
    } catch (error) {
      console.error('❌ Failed to send SMS reply:', error);
    }
  };

  // Format timestamp helper function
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

  // Get thread display data with conversation history from SMSThread
  const getThreadDisplay = () => {
    if (!selectedThread) return null;
    
    if ('threadId' in selectedThread && 'lastActivity' in selectedThread) {
      // SMS thread - fetch conversation history from SMSThread table
      const conversationData = selectedThreadConversationHistory.data?.data;
      if (conversationData && conversationData.messages) {
        console.log('📱 Conversation history from SMSThread:', conversationData);
        return {
          title: `SMS with ${selectedThread.leadPhone}`,
          participants: `${selectedThread.leadPhone} ↔ You`,
          timestamp: selectedThread.lastActivity,
          messages: conversationData.messages.map((msg: any) => ({
            id: msg.id,
            direction: msg.direction,
            body: msg.body,
            from: msg.from,
            to: msg.to,
            timestamp: msg.timestamp,
            status: msg.status
          }))
        };
      }
      
      // Fallback to thread history if conversation history not available
      const threadData = selectedThreadHistory.data?.data;
      if (threadData && threadData.length > 0) {
        console.log('📱 Fallback to thread history:', threadData);
        return {
          title: `SMS with ${selectedThread.leadPhone}`,
          participants: `${selectedThread.leadPhone} ↔ You`,
          timestamp: selectedThread.lastActivity,
          messages: threadData.map((msg: any) => ({
            id: msg.messageId || msg.id,
            direction: 'inbound',
            body: msg.messageBody || msg.body,
            from: msg.fromPhone || msg.from,
            to: msg.toPhone || msg.to,
            timestamp: msg.timestamp,
            status: 'received'
          }))
        };
      }
      
      return {
        title: `SMS with ${selectedThread.leadPhone}`,
        participants: `${selectedThread.leadPhone} ↔ You`,
        timestamp: selectedThread.lastActivity,
        messages: []
      };
    } else if ('messageId' in selectedThread) {
      // Unviewed SMS - show single message
      return {
        title: `SMS from ${selectedThread.leadPhone}`,
        participants: `${selectedThread.leadPhone} ↔ You`,
        timestamp: selectedThread.timestamp,
        messages: [{
          id: selectedThread.messageId,
          direction: 'inbound',
          body: selectedThread.messageBody,
          from: selectedThread.fromPhone,
          to: selectedThread.toPhone,
          timestamp: selectedThread.timestamp,
          status: 'received'
        }]
      };
    }
    
    return null;
  };

  // Loading state
  if (loadingThreads) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <MessageSquare className="h-12 w-12 mx-auto mb-4 animate-spin opacity-50" />
          <p>Loading SMS threads...</p>
        </div>
      </div>
    );
  }

  const threadDisplay = getThreadDisplay();

  return (
    <div className="flex h-full bg-background">
      {/* Left sidebar - Thread list */}
      <div className="w-80 border-r bg-muted/30">
        <div className="p-4 border-b">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">SMS Inbox</h2>
            <div className="flex items-center space-x-2">
              <Badge variant="secondary">{smsThreads.length}</Badge>
              <span className="text-xs text-muted-foreground">
                {allSMSThreads?.data ? `DB: ${allSMSThreads.data.length}` : 'DB: N/A'}
              </span>
            </div>
          </div>
          
          {/* Search input */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search SMS threads..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10"
            />
          </div>
        </div>

        {/* Thread list */}
        <ScrollArea className="h-[calc(100vh-200px)]">
          <div className="p-2">
            {filteredThreads.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <MessageSquare className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                <p>No SMS threads found</p>
              </div>
            ) : (
              filteredThreads.map((thread: SMSThread) => {
                const isSelected = selectedThread && (
                  ('threadId' in selectedThread && 
                   thread.threadId === selectedThread.threadId)
                );
                
                return (
                  <div
                    key={thread.threadId}
                    className={`p-3 rounded-lg cursor-pointer transition-colors ${
                      isSelected ? 'bg-accent' : 'hover:bg-accent/50'
                    }`}
                    onClick={() => handleThreadSelect(thread)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-1">
                          <Phone className="h-4 w-4 text-blue-500" />
                          <p className="font-medium text-sm truncate">
                            {thread.leadPhone}
                          </p>
                          <Badge variant="secondary" className="text-xs">
                            {thread.messageCount}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(thread.lastActivity).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Right side - Message content */}
      <div className="flex-1 flex flex-col">
        {selectedThread ? (
          <>
            {/* Header */}
            <div className="p-4 border-b">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold">
                    {threadDisplay?.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {threadDisplay?.participants}
                  </p>
                </div>
                <div className="text-sm text-muted-foreground">
                  {threadDisplay?.timestamp && 
                    new Date(threadDisplay!.timestamp).toLocaleString()
                  }
                </div>
              </div>
            </div>

            {/* Messages */}
            <ScrollArea className="flex-1 p-6">
              {selectedThreadConversationHistory.isLoading ? (
                <div className="text-center py-8 text-gray-500">
                  <MessageSquare className="h-12 w-12 mx-auto mb-3 animate-spin opacity-50" />
                  <p>Loading conversation history...</p>
                </div>
              ) : threadDisplay?.messages && threadDisplay.messages.length > 0 ? (
                threadDisplay.messages.map((message: any, index: number) => (
                  <div
                    key={`${message.id ?? 'msg'}-${index}`}
                    className={`mb-6 ${
                      message.direction === 'outbound' ? 'text-right' : 'text-left'
                    }`}
                  >
                    <div
                      className={`inline-block max-w-[70%] p-4 rounded-lg ${
                        message.direction === 'outbound'
                          ? 'bg-blue-500 text-white'
                          : 'bg-gray-100 text-gray-900'
                      }`}
                    >
                      <div className="text-sm font-medium mb-2">
                        {message.direction === 'outbound' ? 'You' : message.from}
                      </div>
                      <div className="text-sm mb-2">{message.body}</div>
                      <div className="text-xs opacity-70">
                        {formatTimestamp(message.timestamp)}
                      </div>
                      {message.status && (
                        <div className="text-xs opacity-50 mt-1">
                          Status: {message.status}
                        </div>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <MessageSquare className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                  <p>No messages in this conversation</p>
                  {selectedThreadConversationHistory.data && (
                    <p className="text-xs mt-2">
                      Thread found but no conversation history available
                    </p>
                  )}
                </div>
              )}
            </ScrollArea>

            {/* Reply input */}
            <div className="p-4 border-t">
              <div className="flex space-x-2">
                <Input
                  placeholder="Reply to SMS..."
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  className="flex-1"
                />
                <Button onClick={handleSendReply} disabled={!replyContent.trim()}>
                  <Send className="h-4 w-4 mr-2" />
                  Send
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-muted-foreground">
            <div className="text-center">
              <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Select a thread to view messages</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}; 