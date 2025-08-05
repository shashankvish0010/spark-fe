'use client';

import React, { useState } from 'react';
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
  useEmailActions,
  useManualEmailReply,
  type UnviewedEmail,
  type ThreadMessage
} from '@/features/outreach';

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
  
  const { data: threadHistory } = useThreadHistory(
    selectedEmail?.campaignId || '',
    selectedEmail?.leadEmail || '',
    selectedEmail?.stepId || ''
  );

  const handleEmailSelect = (email: UnviewedEmail) => {
    setSelectedEmail(email);
    setReplyData({
      subject: `Re: ${email.subject}`,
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

    await manualReply({
      campaignId: selectedEmail.campaignId,
      leadEmail: selectedEmail.leadEmail,
      stepId: selectedEmail.stepId,
      messageId: selectedEmail.messageId,
      subject: replyData.subject,
      body: replyData.body,
      replyTo: replyData.replyTo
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
            <div className="text-center">
              <div className="text-2xl font-bold">{threadStats?.data?.averageResponseTime || 0}h</div>
              <div className="text-sm text-muted-foreground">Avg Response Time</div>
            </div>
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
          {unviewedEmails?.data?.map((email) => (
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
                <div className="font-medium text-sm truncate">{email.senderName || email.senderEmail}</div>
                <Badge variant={email.repliedTo ? "default" : "secondary"}>
                  {email.repliedTo ? "Replied" : "New"}
                </Badge>
              </div>
              <div className="text-sm font-medium mb-1">{email.subject}</div>
              <div className="text-xs text-muted-foreground mb-2">
                {email.body.substring(0, 100)}...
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
          ))}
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
            {selectedEmail ? `Reply to ${selectedEmail.senderName || selectedEmail.senderEmail}` : 'Select an email to reply'}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {selectedEmail && (
            <>
              {/* Original Email */}
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="font-medium">{selectedEmail.senderName || selectedEmail.senderEmail}</div>
                    <div className="text-sm text-muted-foreground">{selectedEmail.subject}</div>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {formatTimestamp(selectedEmail.timestamp)}
                  </div>
                </div>
                <div className="p-3 bg-muted rounded-lg text-sm">
                  {selectedEmail.body}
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
                            {message.direction === 'sent' ? 'You' : message.metadata.senderName || message.metadata.senderEmail}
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