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
  Search,
  RefreshCw,
  Send,
  ChevronDown,
  MessageSquare
} from 'lucide-react';
import { 
  useUnviewedEmails, 
  useThreads,
  useManualEmailReply,
  useMarkEmailViewed,
  useEmailActions,
  outreachKeys
} from '@/src/features/outreach/hooks';
import { 
  useUnviewedSMS,
  useMarkSMSAsViewed,
  useSMSThreads,
  useSendSMS,
  useSMSCredentials,
  useUpdateSMSThreadHistory
} from '@/src/features/sms/hooks';
import { useCombinedInboxStore } from '@/src/stores/combined-inbox-store';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import { Campaign, CampaignConfig } from '@/src/features/campaigns/calls';
import { useCampaign } from '@/src/features/campaigns/hooks';
import { campaignCalls } from '@/src/features/campaigns/calls';
import type { UnviewedSMS } from '@/src/features/sms/calls';
import type { SMSThread } from '@/src/features/sms/calls';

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

interface SMSConversation {
  conversationKey: string;
  campaignId: string;
  leadPhone: string;
  stepId: string;
  subject: string;
  lastMessageAt: string;
  messageCount: number;
  unreadCount: number;
  snippet: string;
  participants: {
    lead: { phone: string; name: string };
    agent: { phone: string; name: string };
  };
  messages: ThreadMessage[];
  isRead: boolean;
  hasReplies: boolean;
  lastActivity: string;
  // SMS-specific fields
  isSMS: true;
  fromPhone: string;
  toPhone: string;
  // Add missing conversation property
  conversation: {
    messages: Array<{
      id: string;
      direction: 'inbound' | 'outbound';
      body: string;
      from: string;
      to: string;
      timestamp: string;
      status?: string;
      messageSid?: string;
    }>;
    totalMessages: number;
    lastUpdated: string;
    campaignId: string;
    leadPhone: string;
    twilioNumber: string;
  };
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

interface InboxInterfaceProps {
  campaignId?: string;
}

export const InboxInterface: React.FC<InboxInterfaceProps> = ({ campaignId }) => {
  const [selectedThread, setSelectedThread] = useState<EmailConversation | SMSConversation | UnviewedSMS | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const [replyMode, setReplyMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'unread' | 'replied'>('all');
  const [markingViewed, setMarkingViewed] = useState<string | null>(null);
  const [messageType, setMessageType] = useState<'all' | 'email' | 'sms'>('all');
  const [isLoadingThread, setIsLoadingThread] = useState(false);
  
  // Store
  const { totalUnreadCount } = useCombinedInboxStore();
  
  // Hooks
  const { data: unviewedEmails, isLoading: loadingEmails, refetch } = useUnviewedEmails('all');
  const { data: threads, isLoading: loadingThreads } = useThreads(200);
  const { data: smsThreads, isLoading: loadingSMSTreads, refetch: refetchSMSTreads } = useSMSThreads(200);
  
  const manualReply = useManualEmailReply();
  const markViewed = useMarkEmailViewed();
  const emailActions = useEmailActions();
  const markSMSAsReplied = useMarkSMSAsViewed();
  const sendSMS = useSendSMS();
  const updateSMSThreadHistory = useUpdateSMSThreadHistory();
  const queryClient = useQueryClient();

  // Get SMS credentials for the selected thread's campaign
  const selectedThreadCampaignId = selectedThread?.campaignId;
  const { data: smsCredentials, isLoading: loadingCredentials, error: credentialsError } = useSMSCredentials(selectedThreadCampaignId || '');

  // Debug SMS credentials structure
  useEffect(() => {
    console.log('🔍 SMS Credentials Debug:', {
      selectedThreadCampaignId,
      hasSelectedThread: !!selectedThread,
      selectedThreadType: selectedThread ? ('isSMS' in selectedThread ? 'SMS' : 'leadEmail' in selectedThread ? 'Email' : 'UnviewedSMS') : 'None',
      loadingCredentials,
      credentialsError,
      hasCredentialsData: !!smsCredentials,
      credentialsData: smsCredentials
    });
    
    if (smsCredentials) {
      console.log('🔍 SMS Credentials structure:', {
        fullData: smsCredentials,
        data: smsCredentials.data,
        dataType: typeof smsCredentials.data,
        isArray: Array.isArray(smsCredentials.data),
        hasDataProperty: smsCredentials.data?.data,
        dataDataIsArray: Array.isArray(smsCredentials.data?.data)
      });
    }
  }, [smsCredentials, selectedThreadCampaignId, selectedThread, loadingCredentials, credentialsError]);

  // Auto-refresh SMS threads when SMS is sent successfully
  useEffect(() => {
    if (sendSMS.isSuccess && refetchSMSTreads) {
      console.log('🔄 Auto-refreshing SMS threads after successful send...');
      // Small delay to ensure backend has processed the message
      const timer = setTimeout(async () => {
        try {
          await refetchSMSTreads();
          console.log('✅ Auto-refresh completed');
          
          // Update selected thread with fresh data if it's an SMS conversation
          if (selectedThread && 'isSMS' in selectedThread && smsThreads?.data?.data) {
            const freshThreadData = (smsThreads.data.data as SMSThread[]).find(
              thread => thread.threadId === selectedThread.conversationKey
            );
            
            if (freshThreadData) {
              console.log('🔄 Updating selected thread with fresh data:', freshThreadData);
              // Convert the fresh SMSThread data back to SMSConversation format
              const updatedThread: SMSConversation = {
                ...selectedThread,
                conversation: {
                  messages: selectedThread.conversation.messages, // Keep existing messages
                  totalMessages: freshThreadData.messageCount,
                  lastUpdated: freshThreadData.lastActivity,
                  campaignId: freshThreadData.campaignId,
                  leadPhone: freshThreadData.leadPhone,
                  twilioNumber: 'Unknown'
                },
                messages: selectedThread.messages, // Keep existing messages
                messageCount: freshThreadData.messageCount,
                lastMessageAt: freshThreadData.lastActivity,
                lastActivity: freshThreadData.lastActivity
              };
              
              setSelectedThread(updatedThread);
              console.log('✅ Selected thread updated with fresh data');
            }
          }
        } catch (error) {
          console.error('❌ Error during auto-refresh:', error);
        }
      }, 1000);
      
      return () => clearTimeout(timer);
    }
  }, [sendSMS.isSuccess, refetchSMSTreads, selectedThread, smsThreads?.data?.data]);

  // Update unviewed count in store
  useEffect(() => {
    if (unviewedEmails?.data) {
      console.log('Unviewed emails loaded:', unviewedEmails.data);
      const emailCount = unviewedEmails.data.length;
      const smsCount = unviewedEmails.data.filter(email => email.threadId).length; // Count emails with threadId
      // The combined store will automatically calculate the total
      // updateTotalUnreadCount(); // This line is removed as per the edit hint
    }
  }, [unviewedEmails?.data]); // Removed updateTotalUnreadCount from dependency array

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
      campaignId: email.campaignId,
      leadEmail: email.leadEmail,
      stepId: email.stepId,
      threadId: email.threadId,
      conversationKey: `${email.campaignId}-${email.leadEmail}-${email.stepId}`
    })));
    
    return threadIdentifiers;
  }, [unviewedEmails?.data]);

  // Create a map of unreplied SMS thread IDs for badge display
  const unrepliedSMSMap = useMemo(() => {
    const map = new Map<string, UnviewedSMS[]>();
    
    console.log('🔍 SMS data structure:', smsThreads);
    console.log('🔍 SMS data.data:', smsThreads?.data?.data);
    console.log('🔍 SMS data.data type:', typeof smsThreads?.data?.data);
    console.log('🔍 SMS data.data isArray:', Array.isArray(smsThreads?.data?.data));
    
    // Handle nested data structure: data.data[]
    const smsData = smsThreads?.data?.data || smsThreads?.data || [];
    
    if (Array.isArray(smsData)) {
      console.log('✅ Processing SMS data array with length:', smsData.length);
      smsData.forEach((sms: UnviewedSMS) => {
        const key = `${sms.campaignId}-${sms.leadPhone}-${sms.stepId}`;
        if (!map.has(key)) {
          map.set(key, []);
        }
        map.get(key)!.push(sms);
      });
    } else {
      console.log('⚠️ SMS data is not in expected format');
    }
    
    return map;
  }, [smsThreads?.data]);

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

  // Create SMS conversations from SMSThread data (similar to email conversations)
  const smsConversations = useMemo(() => {
    console.log('🔍 Creating SMS conversations from SMSThread data:', smsThreads);
    console.log('🔍 SMS data structure:', smsThreads?.data);
    console.log('🔍 SMS data.data:', smsThreads?.data?.data);
    
    // Handle nested data structure: data.data[]
    const smsData = smsThreads?.data?.data || smsThreads?.data || [];
    
    if (!Array.isArray(smsData)) {
      console.log('⚠️ SMS data is not an array, returning empty array. Data:', smsData);
      return [];
    }
    
    console.log('✅ SMS data is available, processing', smsData.length, 'SMS threads');
    
    // Convert SMSThread objects to conversation format similar to emails
    const conversations: SMSConversation[] = smsData.map((thread: SMSThread) => {
      console.log('🔍 Processing SMS thread:', thread);
      
      // Extract conversation history from the thread data
      // The API response should have conversationHistory.messages[] structure
      const conversationHistory = (thread as any).conversationHistory || {};
      const messagesArray = conversationHistory.messages || [];
      console.log('🔍 Conversation history for thread:', conversationHistory);
      console.log('🔍 Messages array from conversationHistory.messages:', messagesArray);
      
      // Create messages array from the conversationHistory.messages array
      const messages: ThreadMessage[] = Array.isArray(messagesArray) ? messagesArray.map((msg: any, index: number) => ({
        id: msg.id || msg.messageId || `sms-${thread.threadId}-${index}`,
        direction: msg.direction === 'outbound' || msg.direction === 'sent' ? 'sent' : 'received',
        timestamp: msg.timestamp || msg.createdAt || thread.lastActivity,
        subject: `SMS with ${thread.leadPhone}`,
        text: msg.body || msg.messageBody || msg.content || 'No message content',
        renderedHtml: msg.body || msg.messageBody || msg.content || 'No message content',
        snippet: msg.body || msg.messageBody || msg.content || 'No message content',
        isReply: index > 0, // Consider subsequent messages as replies
        position: index
      })) : [];
      
      // If no conversation history, create a placeholder message
      if (messages.length === 0) {
        messages.push({
          id: thread.threadId,
          direction: 'received',
          timestamp: thread.lastActivity,
          subject: `SMS with ${thread.leadPhone}`,
          text: `SMS conversation with ${thread.messageCount} messages`,
          renderedHtml: `SMS conversation with ${thread.messageCount} messages`,
          snippet: `SMS conversation with ${thread.messageCount} messages`,
          isReply: false,
          position: 0
        });
      }
      
      return {
        conversationKey: thread.threadId,
        campaignId: thread.campaignId,
        leadPhone: thread.leadPhone,
        stepId: thread.stepId,
        subject: `SMS with ${thread.leadPhone}`,
        lastMessageAt: thread.lastActivity,
        messageCount: thread.messageCount,
        unreadCount: 0, // SMS threads don't have unread count concept
        snippet: messages.length > 0 ? messages[messages.length - 1]?.text || 'No message content' : 'No message content',
        participants: {
          lead: { phone: thread.leadPhone, name: thread.leadPhone },
          agent: { phone: 'You', name: 'You' }
        },
        messages: messages, // Use the actual conversation history
        isRead: true, // SMS threads are always considered "read"
        hasReplies: thread.messageCount > 1,
        lastActivity: thread.lastActivity,
        // SMS-specific fields
        isSMS: true as const,
        fromPhone: thread.leadPhone,
        toPhone: 'You',
        // Add conversation property with proper structure from thread
        conversation: {
          messages: messagesArray || [], // Use the actual messages from conversationHistory.messages
          totalMessages: thread.messageCount,
          lastUpdated: thread.lastActivity,
          campaignId: thread.campaignId,
          leadPhone: thread.leadPhone,
          twilioNumber: 'Unknown'
        }
      };
    });
    
    console.log('✅ Created', conversations.length, 'SMS conversation objects from threads');
    console.log('✅ Sample SMS conversation with messages:', conversations[0]);
    
    // Sort by latest activity
    return conversations.sort((a, b) => 
      new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime()
    );
  }, [smsThreads?.data]);

  // Combine email and SMS conversations
  const allConversations = useMemo(() => {
    const emailConvs = conversations || [];
    const smsConvs = smsConversations || [];
    
    console.log('🔍 Combining conversations:');
    console.log('  - Email conversations:', emailConvs.length);
    console.log('  - SMS conversations:', smsConvs.length);
    
    // Combine and sort by latest activity
    const combined = [...emailConvs, ...smsConvs].sort((a, b) => 
      new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime()
    );
    
    console.log('✅ Total combined conversations:', combined.length);
    console.log('✅ Combined conversations sample:', combined.slice(0, 2));
    
    return combined;
  }, [conversations, smsConversations]);

  // Filter conversations based on search and filter
  const filteredConversations = useMemo(() => {
    let conversationsToFilter = allConversations;
    
    // Filter by message type first
    if (messageType === 'email') {
      conversationsToFilter = allConversations.filter(conv => !('isSMS' in conv));
    } else if (messageType === 'sms') {
      conversationsToFilter = allConversations.filter(conv => 'isSMS' in conv);
    }
    // messageType === 'all' shows all conversations
    
    return conversationsToFilter.filter(conversation => {
      // Check if this conversation has unviewed messages
      let hasUnviewed = false;
      
      if ('isSMS' in conversation) {
        // SMS conversation - check unviewed count
        hasUnviewed = conversation.unreadCount > 0;
      } else {
        // Email conversation - check using multiple methods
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
          if (!hasUnviewed && unviewedEmails?.data) {
            const potentialConversationKey = `${conversation.campaignId}-${conversation.leadEmail}-${conversation.stepId}`;
            hasUnviewed = unviewedEmails.data.some(
              email => email.threadId === potentialConversationKey
            );
          }
        }
      }
      
      const matchesSearch = searchQuery === '' || 
        conversation.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ('isSMS' in conversation ? 
          conversation.leadPhone.includes(searchQuery) :
          conversation.participants.lead.name.toLowerCase().includes(searchQuery.toLowerCase())
        ) ||
        conversation.snippet.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesFilter = filterType === 'all' || 
        (filterType === 'unread' && hasUnviewed) ||
        (filterType === 'replied' && conversation.hasReplies);
      
      return matchesSearch && matchesFilter;
    });
  }, [allConversations, searchQuery, filterType, unviewedEmails?.data, messageType]);

  // Properly check if AI responses are enabled for a campaign
  const isAIResponseEnabled = (campaignIdParam: string): boolean => {
    console.log('Checking AI response status for campaign:', campaignIdParam);
    
    // Get campaign data from cache if available
    const campaignQueries = queryClient.getQueriesData<{ data: Campaign }>({
      queryKey: ['campaigns', 'detail', campaignIdParam],
    });
    
    console.log('Found campaign queries in cache:', campaignQueries.length);
    
    for (const [, campaignData] of campaignQueries) {
      console.log('Campaign data from cache:', campaignData);
      if (campaignData?.data?.config?.aiResponses) {
        console.log('AI responses enabled for campaign:', campaignIdParam);
        return true;
      }
    }
    
    // If no campaign data found in cache, try to fetch it
    console.log('No campaign data found in cache, attempting to fetch for campaign:', campaignIdParam);
    prefetchCampaignData(campaignIdParam);
    
    // Default to false if no campaign data found
    console.log('Defaulting to AI responses disabled for campaign:', campaignIdParam);
    return false;
  };

  // Function to prefetch campaign data for threads
  const prefetchCampaignData = async (campaignIdParam: string) => {
    try {
      console.log('Prefetching campaign data for:', campaignIdParam);
      await queryClient.prefetchQuery({
        queryKey: ['campaigns', 'detail', campaignIdParam],
        queryFn: () => campaignCalls.getCampaignById(campaignIdParam),
        staleTime: 300000, // 5 minutes
      });
      console.log('Campaign data prefetched successfully for:', campaignIdParam);
    } catch (error) {
      console.error('Failed to prefetch campaign data for:', campaignIdParam, error);
    }
  };

  // Prefetch campaign data for threads when they load
  useEffect(() => {
    if (threads?.data) {
      const uniqueCampaignIds = [...new Set(threads.data.map(thread => thread.campaignId))];
      uniqueCampaignIds.forEach(campaignIdParam => {
        prefetchCampaignData(campaignIdParam);
      });
    }
  }, [threads?.data]);

  // Also fetch campaign data when component mounts
  useEffect(() => {
    if (threads?.data && threads.data.length > 0) {
      const uniqueCampaignIds = [...new Set(threads.data.map(thread => thread.campaignId))];
      uniqueCampaignIds.forEach(campaignIdParam => {
        prefetchCampaignData(campaignIdParam);
      });
    }
  }, []); // Empty dependency array for mount-only execution

  const handleThreadSelect = async (thread: EmailConversation | SMSConversation | UnviewedSMS) => {
    console.log('handleThreadSelect called with thread:', thread);
    console.log('unviewedThreadIds:', Array.from(unviewedThreadIds));
    
    setIsLoadingThread(true);
    setSelectedThread(thread);
    setReplyMode(false);
    setReplyContent('');
    
    try {
      if ('leadEmail' in thread) {
        // Email conversation logic
        console.log('📧 Processing email conversation...');
        console.log('AI responses enabled for this campaign:', isAIResponseEnabled(thread.campaignId));
        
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
      } else {
        // SMS conversation logic
        console.log('📱 Processing SMS conversation...');
        // SMS conversations don't need marking as viewed logic
      }
    } catch (error) {
      console.error('Error processing thread selection:', error);
      toast.error('Failed to load conversation. Please try again.');
    } finally {
      setIsLoadingThread(false);
    }
  };

  const handleSendReply = async () => {
    if (!selectedThread || !replyContent.trim()) return;

    try {
      console.log('📱 Sending reply:', {
        campaignId: selectedThread.campaignId,
        threadType: 'isSMS' in selectedThread ? 'SMS' : 'Email'
      });

      if ('isSMS' in selectedThread) {
        // SMS reply logic
        console.log('📱 Processing SMS reply...');
        
        // Check if we have credentials data
        if (loadingCredentials) {
          toast.info('Loading SMS credentials...');
      return;
    }

        if (credentialsError) {
          console.error('❌ Error loading SMS credentials:', credentialsError);
          toast.error('Failed to load SMS credentials');
          return;
        }
        
        // Get the Twilio number from the selected thread's campaign
        let twilioNumber = null;
        
        // Safely extract Twilio number from credentials with proper type checking
        if (smsCredentials?.data) {
          console.log('📱 SMS credentials data:', smsCredentials.data);
          
          // Check if data is an array
          if (Array.isArray(smsCredentials.data)) {
            if (smsCredentials.data.length === 0) {
              console.log('📱 No SMS credentials found for campaign');
            } else {
              const activeCredential = smsCredentials.data.find((cred: any) => cred.inUse);
              if (activeCredential?.phoneNumber) {
                twilioNumber = activeCredential.phoneNumber;
                console.log('📱 Found active Twilio number:', twilioNumber);
              } else {
                console.log('📱 No active SMS credentials found, available credentials:', smsCredentials.data);
                // Fallback to first available credential if no active one
                if (smsCredentials.data[0]?.phoneNumber) {
                  twilioNumber = smsCredentials.data[0].phoneNumber;
                  console.log('📱 Using fallback Twilio number:', twilioNumber);
                }
              }
            }
          } else if (smsCredentials.data.phoneNumber) {
            // Handle case where data is a single credential object
            twilioNumber = smsCredentials.data.phoneNumber;
            console.log('📱 Found single Twilio number:', twilioNumber);
          } else if (smsCredentials.data.data && Array.isArray(smsCredentials.data.data)) {
            // Handle nested data structure
            const activeCredential = smsCredentials.data.data.find((cred: any) => cred.inUse);
            if (activeCredential?.phoneNumber) {
              twilioNumber = activeCredential.phoneNumber;
              console.log('📱 Found active Twilio number from nested data:', twilioNumber);
            }
          }
        } else {
          console.log('📱 No SMS credentials data available');
        }
        
        if (!twilioNumber) {
          console.warn('⚠️ No SMS credentials found for campaign, SMS will be sent using default number');
          toast.warning('No campaign-specific SMS number found, using default number');
        }

        // Send SMS using the SMS hook
        try {
          const result = await sendSMS.mutateAsync({
            phoneNumber: selectedThread.leadPhone, // Use selectedThread.leadPhone for SMS
            message: replyContent,
            senderNumber: twilioNumber // Use campaign's Twilio number if available
          });

          console.log('✅ SMS sent successfully:', result);
          toast.success('SMS reply sent successfully!');
          
          // Clear reply content
      setReplyContent('');
          
          // Small delay to ensure backend processing is complete
          await new Promise(resolve => setTimeout(resolve, 500));
          
          // Update the SMS thread conversation history in the backend
          try {
            const newMessage = {
              id: `sent_${Date.now()}`,
              direction: 'outbound' as const,
              body: replyContent,
              from: twilioNumber || 'You',
              to: selectedThread.leadPhone,
              timestamp: new Date().toISOString(),
              status: 'sent',
              messageSid: `sent_${Date.now()}`
            };
            
            await updateSMSThreadHistory.mutateAsync({
          campaignId: selectedThread.campaignId,
          leadPhone: selectedThread.leadPhone,
          stepId: selectedThread.stepId,
              message: newMessage
            });
            
            console.log('✅ SMS thread conversation history updated in backend');
          } catch (updateError) {
            console.error('⚠️ Failed to update SMS thread history:', updateError);
            // Don't fail the entire operation if history update fails
          }
          
          // Force refresh of all SMS-related data
          try {
            // Invalidate and refetch SMS threads
            if (refetchSMSTreads) {
              console.log('🔄 Refreshing SMS threads...');
              await refetchSMSTreads();
            }
            
            // Also invalidate the query cache to force fresh data
            queryClient.invalidateQueries({ queryKey: ['sms', 'threads'] });
            queryClient.invalidateQueries({ queryKey: ['sms', 'unviewed'] });
            
            console.log('✅ SMS data cache invalidated and refreshed');
          } catch (refreshError) {
            console.error('⚠️ Failed to refresh SMS data:', refreshError);
          }
          
          // Update the selected thread to show the sent message immediately
          if (selectedThread && 'conversation' in selectedThread) {
            const newMessage = {
              id: `sent_${Date.now()}`,
              direction: 'outbound' as const,
              body: replyContent,
              from: twilioNumber || 'You',
              to: selectedThread.leadPhone,
              timestamp: new Date().toISOString(),
              status: 'sent',
              messageSid: `sent_${Date.now()}`
            };
            
            // Create a properly typed updated thread
            const updatedThread: SMSConversation = {
              ...selectedThread,
              conversation: {
                ...selectedThread.conversation,
                messages: [...selectedThread.conversation.messages, newMessage],
                totalMessages: selectedThread.conversation.totalMessages + 1,
                lastUpdated: new Date().toISOString()
              },
              // Update the main messages array as well for consistency
              messages: [...selectedThread.messages, {
                id: `sent_${Date.now()}`,
                direction: 'sent' as const,
                timestamp: new Date().toISOString(),
                subject: `SMS with ${selectedThread.leadPhone}`,
                text: replyContent,
                renderedHtml: replyContent,
                snippet: replyContent,
                isReply: true,
                position: selectedThread.messages.length
              }],
              messageCount: selectedThread.messageCount + 1,
              lastMessageAt: new Date().toISOString(),
              lastActivity: new Date().toISOString()
            };
            
            console.log('🔄 Updating selected thread with new message:', {
              oldMessageCount: selectedThread.messages.length,
              newMessageCount: updatedThread.messages.length,
              newMessage: newMessage
            });
            
            setSelectedThread(updatedThread);
          }
          
          // Close reply mode after successful send
          setReplyMode(false);
      } catch (error) {
          console.error('❌ Failed to send SMS:', error);
          toast.error(`Failed to send SMS: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      } else if ('leadEmail' in selectedThread) {
        // Email reply logic
        console.log('📧 Processing email reply...');
        
        // Cast to EmailConversation to access conversationKey
        const emailThread = selectedThread as EmailConversation;
        
        const response = await fetch('/api/v1/emails/send-reply', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            threadId: emailThread.conversationKey, // Use conversationKey instead of threadId
            message: replyContent,
            campaignId: emailThread.campaignId,
          }),
        });

        if (response.ok) {
          toast.success('Email reply sent successfully!');
        setReplyContent('');
          
          // Refresh email threads - use the existing refetch function
          if (refetch) {
            refetch();
          }
        } else {
          const errorData = await response.json();
          toast.error(`Failed to send email: ${errorData.error || 'Unknown error'}`);
        }
      } else {
        // Handle UnviewedSMS case
        console.log('📱 Processing UnviewedSMS reply...');
        toast.error('Cannot send reply to this type of SMS thread');
      }
    } catch (error) {
      console.error('❌ Error sending reply:', error);
      toast.error('Failed to send reply. Please try again.');
    } finally {
      // setIsSending(false); // This line is removed as per the edit hint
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

  // Loading state
  if (loadingEmails || loadingThreads || loadingSMSTreads) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading inbox...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-white">
      {/* Custom CSS for email styling */}
      <style jsx>{`
        .email-content.gmail-style {
          font-family: 'Roboto', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          line-height: 1.6;
          color: #202124;
        }
        
        .email-content.gmail-style p {
          margin-bottom: 1rem;
        }
        
        .email-content.gmail-style blockquote {
          border-left: 4px solid #e8eaed;
          padding-left: 1rem;
          margin: 1rem 0;
          color: #5f6368;
        }
        
        .email-content.gmail-style a {
          color: #1a73e8;
          text-decoration: underline;
        }
        
        .email-content.gmail-style ul, .email-content.gmail-style ol {
          padding-left: 1.5rem;
          margin: 1rem 0;
        }
        
        .email-content.gmail-style li {
          margin-bottom: 0.5rem;
        }
        
        .email-content.gmail-style h1, .email-content.gmail-style h2, 
        .email-content.gmail-style h3, .email-content.gmail-style h4, 
        .email-content.gmail-style h5, .email-content.gmail-style h6 {
          margin: 1.5rem 0 1rem 0;
          font-weight: 600;
          color: #202124;
        }
        
        .email-content.gmail-style h1 { font-size: 1.5rem; }
        .email-content.gmail-style h2 { font-size: 1.25rem; }
        .email-content.gmail-style h3 { font-size: 1.125rem; }
        
        .email-content.gmail-style code {
          background-color: #f1f3f4;
          padding: 0.125rem 0.25rem;
          border-radius: 0.25rem;
          font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
          font-size: 0.875rem;
        }
        
        .email-content.gmail-style pre {
          background-color: #f1f3f4;
          padding: 1rem;
          border-radius: 0.5rem;
          overflow-x: auto;
          margin: 1rem 0;
        }
        
        .email-content.gmail-style table {
          border-collapse: collapse;
          width: 100%;
          margin: 1rem 0;
        }
        
        .email-content.gmail-style th, .email-content.gmail-style td {
          border: 1px solid #e8eaed;
          padding: 0.5rem;
          text-align: left;
        }
        
        .email-content.gmail-style th {
          background-color: #f8f9fa;
          font-weight: 600;
        }
      `}</style>
      
      {/* Left Sidebar - Thread List */}
      <div className="w-96 h-full border-r border-gray-200 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-xl font-semibold text-gray-900">Inbox</h1>
            <div className="flex items-center space-x-2">
              <Badge variant="secondary" className="bg-red-100 text-red-800">
                {totalUnreadCount} unread
              </Badge>
              <div className="relative">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setMessageType(messageType === 'all' ? 'email' : messageType === 'email' ? 'sms' : 'all')}
                  className="flex items-center gap-2 min-w-[100px] justify-between"
                >
                  <div className="flex items-center gap-2">
                    {messageType === 'all' ? (
                      <>
                        <MessageSquare className="h-4 w-4" />
                        All
                      </>
                    ) : messageType === 'email' ? (
                      <>
                        <Mail className="h-4 w-4" />
                        Email
                      </>
                    ) : (
                      <>
                        <MessageSquare className="h-4 w-4" />
                        SMS
                      </>
                    )}
                  </div>
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  refetch();
                  // refetchSMS(); // This line is removed as per the edit hint
                }}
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
              placeholder={
                messageType === 'all' ? "Search all messages..." :
                messageType === 'email' ? "Search emails..." :
                "Search SMS..."
              }
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          {/* Filter Tabs */}
          <div className="flex space-x-1">
            <button
              key="all"
              onClick={() => setFilterType('all')}
              className={`flex-1 px-3 py-2 text-sm rounded-md transition-colors ${
                filterType === 'all'
                  ? 'bg-blue-100 text-blue-700 font-medium'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              All ({filteredConversations.length})
            </button>
            <button
              key="unread"
              onClick={() => setFilterType('unread')}
              className={`flex-1 px-3 py-2 text-sm rounded-md transition-colors ${
                filterType === 'unread'
                  ? 'bg-blue-100 text-blue-700 font-medium'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Unread ({filteredConversations.filter(c => {
              // Check if this conversation has unviewed messages
              let hasUnviewed = false;
              
              if ('isSMS' in c) {
                // SMS conversation - check unviewed count
                hasUnviewed = c.unreadCount > 0;
              } else {
                // Email conversation - check using multiple methods
                if (unviewedEmails?.data) {
                  // Method 1: Direct conversationKey match
                  hasUnviewed = unviewedEmails.data.some(
                    email => email.threadId === c.conversationKey
                  );
                  
                  // Method 2: Match by campaignId, leadEmail, and stepId combination
                  if (!hasUnviewed) {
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
                }
              }
              
              return hasUnviewed;
              }).length})
            </button>
            <button
              key="replied"
              onClick={() => setFilterType('replied')}
              className={`flex-1 px-3 py-2 text-sm rounded-md transition-colors ${
                filterType === 'replied'
                  ? 'bg-blue-100 text-blue-700 font-medium'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Replied ({filteredConversations.filter(c => c.hasReplies).length})
            </button>
          </div>
          
          {/* Message Type Indicator */}
          <div className="mt-2 text-xs text-gray-500">
            {messageType === 'all' && (
              <span>Showing all messages (Email + SMS)</span>
            )}
            {messageType === 'email' && (
              <span>Showing email messages only</span>
            )}
            {messageType === 'sms' && (
              <span>Showing SMS messages only</span>
            )}
          </div>
        </div>

        {/* Thread List */}
        <ScrollArea className="flex-1">
          <div className="p-2 w-[380px]">
            {filteredConversations.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                {messageType === 'all' ? (
                  <>
                    <MessageSquare className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                    <p>No messages found</p>
                    <p className="text-xs mt-1">Try adjusting your filters or search terms</p>
                  </>
                ) : messageType === 'email' ? (
                  <>
                    <Mail className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                    <p>No emails found</p>
                    <p className="text-xs mt-1">Try adjusting your filters or search terms</p>
                  </>
                ) : (
                  <>
                    <MessageSquare className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                    <p>No SMS found</p>
                    <p className="text-xs mt-1">Try adjusting your filters or search terms</p>
                  </>
                )}
              </div>
            ) : (
              filteredConversations.map((conversation) => {
                // Check if this conversation has unviewed messages
                let hasUnviewed = false;
                
                if ('isSMS' in conversation) {
                  // SMS conversation - check unviewed count
                  hasUnviewed = conversation.unreadCount > 0;
                } else {
                  // Email conversation - check using multiple methods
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
                    if (!hasUnviewed && unviewedEmails?.data) {
                      const potentialConversationKey = `${conversation.campaignId}-${conversation.leadEmail}-${conversation.stepId}`;
                      hasUnviewed = unviewedEmails.data.some(
                        email => email.threadId === potentialConversationKey
                      );
                    }
                  }
                }
                
                  const isSelected = selectedThread && 'conversationKey' in selectedThread 
                    ? selectedThread.conversationKey === conversation.conversationKey
                    : false;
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
                            {'isSMS' in conversation ? 
                              conversation.leadPhone.slice(-2).toUpperCase() :
                              getInitials(conversation.participants.lead.name, conversation.participants.lead.email)
                            }
                          </AvatarFallback>
                        </Avatar>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <div className="flex items-center space-x-2">
                              <span className={`text-sm font-medium truncate ${
                                hasUnviewed ? 'text-gray-900' : 'text-gray-700'
                              }`}>
                                {'isSMS' in conversation ? 
                                  conversation.leadPhone :
                                  (conversation.participants.lead.name || conversation.participants.lead.email)
                                }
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
                              {/* Only show subject for email conversations, not SMS */}
                              {('isSMS' in conversation) ? (
                                <span className="text-gray-500 italic"></span>
                              ) : (
                                conversation.subject || 'No subject'
                              )}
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
                            {renderTextContent(
                              'isSMS' in conversation 
                                ? (conversation.messages.length > 0 
                                    ? conversation.messages[conversation.messages.length - 1]?.text 
                                    : conversation.snippet)
                                : conversation.snippet || conversation.messages[conversation.messages.length - 1]?.text, 
                              80
                            )}
                          </div>
                          {!('isSMS' in conversation) && conversation.messages[conversation.messages.length - 1]?.isReply && conversation.messages[conversation.messages.length - 1]?.renderedHtml && (
                            <div className="text-xs text-blue-600 mt-1">
                              ↳ {extractReplyContext(conversation.messages[conversation.messages.length - 1].renderedHtml) || 'previous message'}
                            </div>
                          )}
                          
                          <div className="flex items-center justify-between mt-1">
                            <div className="flex items-center space-x-2">
                              {'isSMS' in conversation ? (
                                <Badge variant="outline" className="text-xs">
                                  SMS
                                </Badge>
                              ) : (
                                <>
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
                                </>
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

      {/* Right Side - Content View */}
      <div className="flex-1 flex flex-col">
        {selectedThread ? (
          // Show thread content when a thread is selected
          <>
            {/* Loading State */}
            {isLoadingThread && (
              <div className="flex items-center justify-center p-6">
                <div className="flex items-center space-x-2">
                  <RefreshCw className="h-5 w-5 animate-spin text-blue-500" />
                  <span className="text-sm text-gray-600">Loading conversation...</span>
                </div>
              </div>
            )}
            
            {/* Thread Content - Only show when not loading */}
            {!isLoadingThread && (
              <>
                {/* Thread Header */}
                <div className="p-6 border-b border-gray-200">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start space-x-4">
                      <Avatar className="h-12 w-12">
                        <AvatarImage src="" />
                        <AvatarFallback className="bg-gray-100">
                          {'leadEmail' in selectedThread 
                            ? getInitials(selectedThread.participants.lead.name, selectedThread.participants.lead.email)
                            : 'isSMS' in selectedThread
                              ? selectedThread.leadPhone.slice(-2).toUpperCase()
                              : selectedThread.leadPhone.slice(-2).toUpperCase()
                          }
                        </AvatarFallback>
                      </Avatar>
                      
                      <div>
                        <div className="flex items-center space-x-2 mb-1">
                          <h2 className="text-lg font-semibold text-gray-900">
                            {'leadEmail' in selectedThread 
                              ? (selectedThread.participants.lead.name || selectedThread.participants.lead.email)
                              : 'isSMS' in selectedThread
                                ? selectedThread.leadPhone
                                : selectedThread.leadPhone
                            }
                          </h2>
                          {'leadEmail' in selectedThread && (
                            <span className="text-sm text-gray-500">
                              &lt;{selectedThread.participants.lead.email}&gt;
                            </span>
                          )}
                          {/* Message Type Badge */}
                          {'leadEmail' in selectedThread ? (
                            <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-700 border-blue-200">
                              <Mail className="h-3 w-3 mr-1" />
                              Email
                            </Badge>
                          ) : (
                            <Badge variant="secondary" className="text-xs bg-green-100 text-green-700 border-green-200">
                              <MessageSquare className="h-3 w-3 mr-1" />
                              SMS
                            </Badge>
                          )}
                        </div>
                        <div className="text-sm text-gray-600 mb-2">
                          {'leadEmail' in selectedThread 
                            ? formatTimestamp(selectedThread.lastMessageAt)
                            : 'isSMS' in selectedThread
                              ? formatTimestamp(selectedThread.lastMessageAt)
                              : formatTimestamp(selectedThread.timestamp)
                          }
                        </div>
                        <div className="text-sm text-gray-600">
                          {/* Only show subject for email conversations, not SMS */}
                          {'leadEmail' in selectedThread 
                            ? selectedThread.subject
                            : 'isSMS' in selectedThread
                              ? 'SMS Conversation'
                              : 'SMS Conversation'
                          }
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setReplyMode(!replyMode)}
                      >
                        <Reply className="h-4 w-4 mr-2" />
                        Reply
                      </Button>
                      
                      {/* Add refresh button for SMS conversations */}
                      {'isSMS' in selectedThread && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={async () => {
                            if (refetchSMSTreads) {
                              console.log('🔄 Manually refreshing SMS conversation...');
                              await refetchSMSTreads();
                              toast.success('SMS conversation refreshed!');
                            }
                          }}
                          className="flex items-center gap-2"
                        >
                          <RefreshCw className="h-4 w-4" />
                          Refresh
                        </Button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Reply Form */}
                {replyMode && (
                  <div className="p-6 border-b border-gray-200 bg-gray-50">
                    <div className="space-y-4">
                      <Label htmlFor="reply-content">Your reply</Label>
                      <Textarea
                        id="reply-content"
                        placeholder="Type your reply..."
                        value={replyContent}
                        onChange={(e) => setReplyContent(e.target.value)}
                        className="min-h-[120px]"
                      />
                      <div className="flex justify-end space-x-2">
                        <Button
                          variant="outline"
                          onClick={() => setReplyMode(false)}
                        >
                          Cancel
                        </Button>
                        <Button
                          onClick={handleSendReply}
                          disabled={!replyContent.trim() || sendSMS.isPending}
                        >
                          <Send className="h-4 w-4 mr-2" />
                          {sendSMS.isPending ? 'Sending...' : 'Send Reply'}
                        </Button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Messages Content - Separated by Type */}
                <ScrollArea className="flex-1 p-6">
                  {'leadEmail' in selectedThread ? (
                    // EMAIL INTERFACE - Clean email threading with proper formatting
                    <div className="max-w-4xl">
                      {/* Email Thread History */}
                      {selectedThread.messages && selectedThread.messages.length > 1 ? (
                        <div className="mb-6">
                          <div className="flex items-center justify-between mb-3">
                            <h4 className="text-sm font-medium text-gray-700 flex items-center gap-2">
                              <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                              Thread History
                            </h4>
                            <Badge variant="outline" className="text-xs">
                              {selectedThread.messageCount} messages in conversation
                            </Badge>
                          </div>
                          <div className="space-y-3">
                            {selectedThread.messages.slice(0, -1).map((message: ThreadMessage, index) => (
                              <div
                                key={message.id}
                                className={`p-4 rounded-lg border-l-4 ${
                                  message.direction === 'sent' 
                                    ? 'bg-blue-50 border-l-blue-400 ml-8' 
                                    : 'bg-gray-50 border-l-gray-400 mr-8'
                                }`}
                              >
                                <div className="flex items-center justify-between mb-2">
                                  <div className="flex items-center space-x-2">
                                    <span className="text-sm font-medium">
                                      {message.direction === 'sent' ? 'You' : selectedThread.participants.lead.name}
                                    </span>
                                    {message.direction === 'sent' && (
                                      <Badge variant="outline" className="text-xs bg-blue-100 text-blue-700 border-blue-200">
                                        Sent
                                      </Badge>
                                    )}
                                    {message.direction === 'received' && (
                                      <Badge variant="outline" className="text-xs bg-gray-100 text-gray-700 border-gray-200">
                                        Received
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
                          <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
                            <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                            Thread History
                          </h4>
                          <div className="text-sm text-gray-500 italic">
                            No thread history available
                          </div>
                        </div>
                      )}

                      {/* Current Email */}
                      <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
                        <div className="border-b border-gray-100 pb-4 mb-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <span className="text-sm font-medium text-gray-700">Current Message</span>
                              <Badge variant="secondary" className="text-xs bg-green-100 text-green-700">
                                Latest
                              </Badge>
                            </div>
                            <span className="text-xs text-gray-500">
                              {formatTimestamp(selectedThread.messages[selectedThread.messages.length - 1]?.timestamp || selectedThread.lastMessageAt)}
                            </span>
                          </div>
                        </div>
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
                    </div>
                  ) : (
                    // SMS INTERFACE - Chat bubble style (keeping current SMS design)
                    <div className="mb-6">
                      {'isSMS' in selectedThread && selectedThread.messages && selectedThread.messages.length > 0 ? (
                        (selectedThread as SMSConversation).messages.map((message: ThreadMessage, index: number) => (
                          <div
                            key={message.id}
                            className={`mb-4 flex ${
                              message.direction === 'sent' ? 'justify-end' : 'justify-start'
                            }`}
                          >
                            <div
                              className={`max-w-[70%] p-4 rounded-2xl shadow-sm ${
                                message.direction === 'sent'
                                  ? 'bg-blue-500 text-white rounded-br-md'
                                  : 'bg-gray-100 text-gray-900 rounded-bl-md'
                              }`}
                            >
                              <div className="text-sm font-medium mb-2">
                                {message.direction === 'sent' ? 'You' : (selectedThread as SMSConversation).fromPhone}
                              </div>
                              <div className="text-sm mb-2 leading-relaxed">{message.text}</div>
                              <div className={`text-xs ${message.direction === 'sent' ? 'text-blue-100' : 'text-gray-500'}`}>
                                {formatTimestamp(message.timestamp)}
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="flex justify-start mb-4">
                          <div className="max-w-[70%] p-4 rounded-2xl rounded-bl-md bg-gray-100 text-gray-900 shadow-sm">
                            <div className="text-sm font-medium mb-2">
                              {selectedThread.fromPhone}
                            </div>
                            <div className="text-sm mb-2 leading-relaxed">
                              {'isSMS' in selectedThread 
                                ? (selectedThread as SMSConversation).snippet || 'No message content available'
                                : selectedThread.messageBody || 'No message content'
                              }
                            </div>
                            <div className="text-xs text-gray-500">
                              {'isSMS' in selectedThread 
                                ? formatTimestamp(selectedThread.lastMessageAt)
                                : formatTimestamp(selectedThread.timestamp)
                              }
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </ScrollArea>
              </>
            )}
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500">
            <div className="text-center">
              <Mail className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p className="text-lg font-medium">Select a conversation</p>
              <p className="text-sm">Choose an email or SMS from the list to start reading</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}; 