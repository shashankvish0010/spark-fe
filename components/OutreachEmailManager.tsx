'use client';

import React, { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  useUnviewedEmails,
  useThreadHistory,
  useThreadStats,
  useThreads,
  useEmailActions,
  type UnviewedEmail,
  type ThreadMessage,
} from '@/src/features/outreach';

interface OutreachEmailManagerProps {
  campaignId: string;
}

export const OutreachEmailManager: React.FC<OutreachEmailManagerProps> = ({ campaignId }) => {
  const [selectedEmail, setSelectedEmail] = useState<UnviewedEmail | null>(null);
  const [replyData, setReplyData] = useState({
    subject: '',
    body: '',
    replyTo: 'support@yourdomain.com'
  });

  // Hooks
  const { data: unviewedEmails, isLoading: loadingEmails } = useUnviewedEmails(campaignId);
  const { data: threadStats } = useThreadStats(campaignId);
  const { markEmailViewed, manualReply, isLoading } = useEmailActions();
  const { data: threads } = useThreads(50);
  
  const { data: threadHistory } = useThreadHistory(
    selectedEmail?.campaignId || '',
    selectedEmail?.leadEmail || '',
    selectedEmail?.stepId || ''
  );

  const handleEmailSelect = (email: UnviewedEmail) => {
    const conv = threads?.data?.find(
      (t) =>
        t.campaignId === email.campaignId &&
        t.leadEmail === email.leadEmail &&
        t.stepId === email.stepId
    );
    setSelectedEmail(email);
    setReplyData({
      subject: `${conv?.subject || ''}`.trim(),
      body: '',
      replyTo: 'support@yourdomain.com'
    });
  };

  const handleMarkAsViewed = async (email: UnviewedEmail) => {
    await markEmailViewed(
      email.campaignId,
      email.leadEmail,
      email.stepId,
      email.messageId,
      false
    );
  };

  const handleSendReply = async () => {
    if (!selectedEmail) return;

    const agentEmail = threads?.data?.find(
      (t: any) =>
        t.campaignId === selectedEmail.campaignId &&
        t.leadEmail === selectedEmail.leadEmail &&
        t.stepId === selectedEmail.stepId
    )?.participants?.agent?.email;

    await manualReply({
      campaignId: selectedEmail.campaignId,
      leadEmail: selectedEmail.leadEmail,
      stepId: selectedEmail.stepId,
      messageId: selectedEmail.messageId,
      subject: replyData.subject,
      body: replyData.body,
      replyTo: replyData.replyTo,
      fromEmail: agentEmail
    });

    // Clear form
    setReplyData({
      subject: '',
      body: '',
      replyTo: 'support@yourdomain.com'
    });
    setSelectedEmail(null);
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  if (loadingEmails) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Loading emails...</div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Statistics Card */}
      <Card className="lg:col-span-3">
        <CardHeader>
          <CardTitle>Email Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold">{threadStats?.data?.totalThreads || 0}</div>
              <div className="text-sm text-muted-foreground">Total Threads</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{threadStats?.data?.activeThreads || 0}</div>
              <div className="text-sm text-muted-foreground">Active Threads</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{threadStats?.data?.unviewedEmails || 0}</div>
              <div className="text-sm text-muted-foreground">Unviewed Emails</div>
            </div>
            {/* Avg Response Time not available in ThreadStats type */}
          </div>
        </CardContent>
      </Card>

      {/* Unviewed Emails List */}
      <Card className="lg:col-span-1">
        <CardHeader>
          <CardTitle>Unviewed Emails</CardTitle>
          <CardDescription>
            {unviewedEmails?.data?.length || 0} unread messages
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 max-h-96 overflow-y-auto">
          {unviewedEmails?.data?.map((email: UnviewedEmail) => {
            const conv = threads?.data?.find(
              (t) =>
                t.campaignId === email.campaignId &&
                t.leadEmail === email.leadEmail &&
                t.stepId === email.stepId
            );
            const lastMsg = conv?.messages?.[conv.messages.length - 1];
            const subject = conv?.subject || 'No subject';
            const preview = lastMsg?.renderedHtml
              ? lastMsg.renderedHtml.replace(/<[^>]*>/g, '')
              : lastMsg?.text || conv?.snippet || '';

            return (
              <div
              key={email.id}
              className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                selectedEmail?.id === email.id 
                  ? 'border-primary bg-primary/5' 
                  : 'border-border hover:border-primary/50'
              }`}
              onClick={() => handleEmailSelect(email)}
            >
              <div className="flex justify-between items-start mb-2">
                <div className="font-medium text-sm truncate">{email.leadEmail}</div>
                <Badge variant="secondary">New</Badge>
              </div>
              <div className="text-sm font-medium mb-1">{subject}</div>
              <div className="text-xs text-muted-foreground mb-2">
                {preview.substring(0, 100)}...
              </div>
              <div className="flex justify-between items-center">
                <div className="text-xs text-muted-foreground">
                  {formatTimestamp(email.timestamp)}
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleMarkAsViewed(email);
                  }}
                >
                  Mark Viewed
                </Button>
              </div>
            </div>
            );
          })}
          {(!unviewedEmails?.data || unviewedEmails.data.length === 0) && (
            <div className="text-center text-muted-foreground py-8">
              No unviewed emails
            </div>
          )}
        </CardContent>
      </Card>

      {/* Email Details and Reply */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>
            {selectedEmail ? `Reply to ${selectedEmail.leadEmail}` : 'Select an email to reply'}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {selectedEmail && (
            <>
              {/* Original Email */}
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="font-medium">{selectedEmail.leadEmail}</div>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {formatTimestamp(selectedEmail.timestamp)}
                  </div>
                </div>
                <div className="p-3 bg-muted rounded-lg text-sm">
                  {/* Content preview unavailable in UnviewedEmail type; showing placeholder */}
                  No preview available
                </div>
              </div>

              <Separator />

              {/* Thread History */}
              {threadHistory?.data && threadHistory.data.length > 0 && (
                <div className="space-y-3">
                  <h4 className="font-medium">Thread History</h4>
                  <div className="space-y-2 max-h-32 overflow-y-auto">
                    {threadHistory.data.map((message: ThreadMessage) => (
                      <div
                        key={message.id}
                        className={`p-2 rounded text-xs ${
                          message.direction === 'sent' 
                            ? 'bg-primary/10 ml-4' 
                            : 'bg-muted mr-4'
                        }`}
                      >
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-medium">
                            {message.direction === 'sent' ? 'You' : selectedEmail?.leadEmail}
                          </span>
                          <span className="text-muted-foreground">
                            {formatTimestamp(message.timestamp)}
                          </span>
                        </div>
                        <div className="truncate">{message.subject}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <Separator />

              {/* Reply Form */}
              <div className="space-y-4">
                <h4 className="font-medium">Send Reply</h4>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium">Subject</label>
                    <Input
                      value={replyData.subject}
                      onChange={(e) => setReplyData(prev => ({ ...prev, subject: e.target.value }))}
                      placeholder="Subject"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Reply To</label>
                    <Input
                      value={replyData.replyTo}
                      onChange={(e) => setReplyData(prev => ({ ...prev, replyTo: e.target.value }))}
                      placeholder="Reply to email"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Message</label>
                    <Textarea
                      value={replyData.body}
                      onChange={(e) => setReplyData(prev => ({ ...prev, body: e.target.value }))}
                      placeholder="Type your reply..."
                      rows={6}
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      onClick={handleSendReply}
                      disabled={isLoading || !replyData.subject || !replyData.body}
                    >
                      {isLoading ? 'Sending...' : 'Send Reply'}
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => setSelectedEmail(null)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </div>
            </>
          )}

          {!selectedEmail && (
            <div className="text-center text-muted-foreground py-12">
              Select an email from the list to view details and send a reply
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}; 