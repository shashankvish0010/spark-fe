'use client';

import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { 
  useUnviewedEmails, 
  useThreadHistory, 
  useThreadStats, 
  useThreads,
  useManualEmailReply,
  useMarkEmailViewed,
  useEmailActions,
  outreachKeys
} from '@/src/features/outreach';
import { toast } from 'sonner';
import { Loader2, Save, Send } from 'lucide-react';

interface OutreachInterfaceProps {
  campaignId?: string;
  leadEmail?: string;
  stepId?: string;
}

export const OutreachInterface: React.FC<OutreachInterfaceProps> = ({
  campaignId = 'all',
  leadEmail,
  stepId
}) => {
  const [replyData, setReplyData] = useState({
    subject: '',
    body: '',
    replyTo: ''
  });
  const [selectedEmail, setSelectedEmail] = useState<string | null>(null);
  const [sendingReplies, setSendingReplies] = useState<Set<string>>(new Set());

  // Hooks
  const { data: unviewedEmails, isLoading: unviewedLoading, error: unviewedError } = useUnviewedEmails(campaignId);
  const { data: threadStats, isLoading: statsLoading } = useThreadStats(campaignId === 'all' ? undefined : campaignId);
  const { data: threads, isLoading: threadsLoading } = useThreads(50);
  const { data: threadHistory, isLoading: historyLoading } = useThreadHistory(
    campaignId, 
    leadEmail || '', 
    stepId || ''
  );
  
  const { markEmailViewed, manualReply, isLoading: actionsLoading } = useEmailActions();

  // Create a map of thread content for unviewed emails
  const threadContentMap = useMemo(() => {
    const map = new Map();
    
    // Add content from threads data
    if (threads?.data) {
      threads.data.forEach(thread => {
        const key = `${thread.campaignId}-${thread.leadEmail}-${thread.stepId}`;
        if (!map.has(key)) {
          map.set(key, []);
        }
        map.get(key).push(thread);
      });
    }
    
    // Add content from thread history if available
    if (threadHistory?.data) {
      const key = `${campaignId}-${leadEmail}-${stepId}`;
      if (!map.has(key)) {
        map.set(key, []);
      }
      map.get(key).push(...threadHistory.data);
    }
    
    return map;
  }, [threads?.data, threadHistory?.data, campaignId, leadEmail, stepId]);

  // Helper function to get thread content for an unviewed email
  const getThreadContent = (email: any) => {
    const key = `${email.campaignId}-${email.leadEmail}-${email.stepId}`;
    const threadContent = threadContentMap.get(key) || [];
    
    // Find the specific message by messageId
    const message = threadContent.find((thread: any) => 
      thread.messageId === email.messageId || 
      thread.id === email.messageId
    );
    
    return message;
  };

  // Handle manual reply
  const handleSendReply = async (emailId: string) => {
    if (!replyData.subject || !replyData.body) {
      toast.error('Please fill in subject and body');
      return;
    }

    // Set loading state for this specific email
    console.log('Setting loading state for email:', emailId);
    setSendingReplies(prev => new Set(prev).add(emailId));

    try {
      // Find the email object to get the messageId
      const email = unviewedEmails?.data?.find((e: any) => e.id === emailId);
      if (!email) {
        toast.error('Email not found');
        return;
      }

      const agentEmail = threads?.data?.find(
        (t: any) =>
          t.campaignId === (campaignId === 'all' ? 'default' : campaignId) &&
          t.leadEmail === (leadEmail || 'default@example.com') &&
          t.stepId === (stepId || 'default')
      )?.participants?.agent?.email;

      await manualReply({
        campaignId: campaignId === 'all' ? 'default' : campaignId,
        leadEmail: leadEmail || 'default@example.com',
        stepId: stepId || 'default',
        messageId: email.messageId, // Use the actual messageId from the email object
        subject: replyData.subject,
        body: replyData.body,
        replyTo: replyData.replyTo || undefined,
        fromEmail: agentEmail
      });

      // Clear form
      setReplyData({ subject: '', body: '', replyTo: '' });
      setSelectedEmail(null);
      toast.success('Reply sent successfully!');
    } catch (error) {
      console.error('Failed to send reply:', error);
      toast.error('Failed to send reply. Please try again.');
    } finally {
      // Clear loading state for this specific email
      setSendingReplies(prev => {
        const newSet = new Set(prev);
        newSet.delete(emailId);
        return newSet;
      });
    }
  };

  // Handle mark as viewed
  const handleMarkViewed = async (emailId: string, repliedTo: boolean = false) => {
    try {
      await markEmailViewed(
        campaignId === 'all' ? 'default' : campaignId,
        leadEmail || 'default@example.com',
        stepId || 'default',
        emailId,
        repliedTo
      );
    } catch (error) {
      console.error('Failed to mark as viewed:', error);
    }
  };

  if (unviewedError) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-red-600">
            Error loading unviewed emails: {unviewedError.message}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Email Thread Statistics</CardTitle>
          <CardDescription>
            Overview of email activity for {campaignId === 'all' ? 'all campaigns' : `campaign ${campaignId}`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {statsLoading ? (
            <div className="flex space-x-4">
              <div className="h-8 w-20 bg-gray-200 animate-pulse rounded"></div>
              <div className="h-8 w-20 bg-gray-200 animate-pulse rounded"></div>
              <div className="h-8 w-20 bg-gray-200 animate-pulse rounded"></div>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{threadStats?.data.totalThreads || 0}</div>
                <div className="text-sm text-gray-600">Total Threads</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{threadStats?.data.activeThreads || 0}</div>
                <div className="text-sm text-gray-600">Active Threads</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{threadStats?.data.totalMessages || 0}</div>
                <div className="text-sm text-gray-600">Total Messages</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">{threadStats?.data.unviewedEmails || 0}</div>
                <div className="text-sm text-gray-600">Unviewed Emails</div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Unviewed Emails */}
      <Card>
        <CardHeader>
          <CardTitle>Unviewed Emails</CardTitle>
          <CardDescription>
            {unviewedLoading ? 'Loading...' : `${unviewedEmails?.data?.length || 0} unviewed emails`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {unviewedLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-20 bg-gray-200 animate-pulse rounded"></div>
              ))}
            </div>
          ) : unviewedEmails?.data && unviewedEmails.data.length > 0 ? (
            <div className="space-y-4">
              {unviewedEmails.data.map((email) => {
                const threadContent = getThreadContent(email);
                const subject = threadContent?.subject || 'Loading subject...';
                const body = threadContent?.text || threadContent?.html?.replace(/<[^>]*>/g, '') || 'Loading content...';
                
                return (
                  <div key={email.id} className="border rounded-lg p-4 space-y-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-medium">{subject}</h4>
                        <p className="text-sm text-gray-600">From: {email.leadEmail}</p>
                        <p className="text-sm text-gray-500">
                          {new Date(email.timestamp).toLocaleString()}
                        </p>
                        <p className="text-sm text-gray-400">
                          Thread ID: {email.threadId} | Message ID: {email.messageId}
                        </p>
                      </div>
                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleMarkViewed(email.messageId)}
                          disabled={actionsLoading}
                        >
                          Mark Viewed
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => setSelectedEmail(email.id)}
                          disabled={actionsLoading}
                        >
                          Reply
                        </Button>
                      </div>
                    </div>
                    
                    {/* Email Content Preview */}
                    <div className="bg-gray-50 p-3 rounded text-sm">
                      <p className="text-gray-700 line-clamp-3">{body}</p>
                    </div>
                    
                    {/* Reply Form */}
                    {selectedEmail === email.id && (
                      <div className="mt-4 space-y-3 border-t pt-4">
                        <div>
                          <Label htmlFor="reply-subject">Subject</Label>
                          <Input
                            id="reply-subject"
                            value={replyData.subject}
                            onChange={(e) => setReplyData(prev => ({ ...prev, subject: e.target.value }))}
                            placeholder="Reply subject..."
                          />
                        </div>
                        <div>
                          <Label htmlFor="reply-body">Message</Label>
                          <Textarea
                            id="reply-body"
                            value={replyData.body}
                            onChange={(e) => setReplyData(prev => ({ ...prev, body: e.target.value }))}
                            placeholder="Type your reply..."
                            rows={4}
                          />
                        </div>
                        <div>
                          <Label htmlFor="reply-to">Reply To (Optional)</Label>
                          <Input
                            id="reply-to"
                            value={replyData.replyTo}
                            onChange={(e) => setReplyData(prev => ({ ...prev, replyTo: e.target.value }))}
                            placeholder="reply-to@example.com"
                          />
                        </div>
                        <div className="flex space-x-2">
                          {/* Debug info - remove this later */}
                          <div className="text-xs text-gray-500 mb-2">
                            Debug: sendingReplies has {email.id} = {sendingReplies.has(email.id) ? 'true' : 'false'}
                          </div>
                          <Button 
              onClick={() => handleSendReply(email.id)}
              disabled={actionsLoading}
              variant="outline"
              className="min-w-[120px]"
            >
              {actionsLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" />
                  Send Reply
                </>
              )}
            </Button>
                          <Button
                            variant="outline"
                            onClick={() => {
                              setSelectedEmail(null);
                              setReplyData({ subject: '', body: '', replyTo: '' });
                            }}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center text-gray-500 py-8">
              No unviewed emails found
            </div>
          )}
        </CardContent>
      </Card>

      {/* Thread History */}
      {leadEmail && stepId && (
        <Card>
          <CardHeader>
            <CardTitle>Thread History</CardTitle>
            <CardDescription>
              Email conversation with {leadEmail}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {historyLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-16 bg-gray-200 animate-pulse rounded"></div>
                ))}
              </div>
            ) : threadHistory?.data && threadHistory.data.length > 0 ? (
              <div className="space-y-4">
                {threadHistory.data.map((thread) => (
                  <div key={thread.id} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start mb-2">
                      <Badge variant={thread.direction === 'sent' ? 'default' : 'secondary'}>
                        {thread.direction === 'sent' ? 'Sent' : 'Received'}
                      </Badge>
                      <span className="text-sm text-gray-500">
                        {new Date(thread.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <div className="text-sm">
                      <p className="font-medium">Message ID: {thread.id}</p>
                      <p className="text-gray-600 mt-1">{thread.snippet}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-gray-500 py-8">
                No thread history found
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* All Threads */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Threads</CardTitle>
          <CardDescription>
            Latest email threads across all campaigns
          </CardDescription>
        </CardHeader>
        <CardContent>
          {threadsLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-gray-200 animate-pulse rounded"></div>
              ))}
            </div>
          ) : threads?.data && threads.data.length > 0 ? (
            <div className="space-y-4">
              {threads.data.slice(0, 10).map((conversation) => (
                <div key={conversation.conversationKey} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-medium">{conversation.subject || 'No subject'}</h4>
                      <p className="text-sm text-gray-600">
                        With: {conversation.participants?.lead?.name || conversation.participants?.lead?.email}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      {conversation.unreadCount > 0 && (
                        <Badge variant="secondary">{conversation.unreadCount} unread</Badge>
                      )}
                      <span className="text-sm text-gray-500">
                        {new Date(conversation.lastMessageAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 line-clamp-2">
                    {conversation.snippet}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-gray-500 py-8">
              No threads found
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
