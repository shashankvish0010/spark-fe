'use client';

import React, { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Bell } from 'lucide-react';
import { useCombinedInboxStore } from '@/src/stores/combined-inbox-store';
import { useUnviewedEmails } from '@/src/features/outreach/hooks';
import { useUnviewedSMS } from '@/src/features/sms/hooks';
import { useUnviewedLinkedInMessages } from '@/src/features/linkedin/hooks';
import { useRouter } from 'next/navigation';

export const InboxNotification: React.FC = () => {
  const [totalUnreadCount, setTotalUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const { setEmailUnviewedCount, setSMSUnrepliedCount, setLinkedInUnviewedCount } = useCombinedInboxStore();
  const router = useRouter();
  // Fetch unviewed emails, SMS, and LinkedIn messages
  const { data: unviewedEmails, refetch: refetchEmails } = useUnviewedEmails('all');
  const { data: unviewedSMS, refetch: refetchSMS } = useUnviewedSMS('all');
  const { data: unviewedLinkedIn, refetch: refetchLinkedIn } = useUnviewedLinkedInMessages();

  // Update counts when data changes
  useEffect(() => {
    try {
      if (unviewedEmails?.data) {
        const emailCount = unviewedEmails.data.length;
        console.log('📧 Setting email unviewed count:', emailCount);
        setEmailUnviewedCount(emailCount);
      } else {
        console.log('📧 No email data available, setting count to 0');
        setEmailUnviewedCount(0);
      }
    } catch (error) {
      console.error('📧 Error setting email count:', error);
      setEmailUnviewedCount(0);
    }
  }, [unviewedEmails?.data, setEmailUnviewedCount]);

  useEffect(() => {
    try {
      if (unviewedSMS?.data?.data && Array.isArray(unviewedSMS.data.data)) {
        const smsCount = unviewedSMS.data.data.length;
        console.log('📱 [InboxNotification] Setting SMS unreplied count:', smsCount);
        console.log('📱 [InboxNotification] SMS data structure:', {
          hasData: !!unviewedSMS.data,
          hasDataData: !!unviewedSMS.data.data,
          isArray: Array.isArray(unviewedSMS.data.data),
          length: unviewedSMS.data.data?.length,
          firstItem: unviewedSMS.data.data?.[0]
        });
        setSMSUnrepliedCount(smsCount);
      } else {
        console.log('📱 [InboxNotification] No SMS data available, setting count to 0');
        console.log('📱 [InboxNotification] SMS data structure:', {
          hasData: !!unviewedSMS?.data,
          hasDataData: !!unviewedSMS?.data?.data,
          isArray: unviewedSMS?.data?.data ? Array.isArray(unviewedSMS.data.data) : 'no data',
          length: unviewedSMS?.data?.data?.length,
          dataType: typeof unviewedSMS?.data?.data
        });
        setSMSUnrepliedCount(0);
      }
    } catch (error) {
      console.error('📱 [InboxNotification] Error setting SMS count:', error);
      setSMSUnrepliedCount(0);
    }
  }, [unviewedSMS?.data, setSMSUnrepliedCount]);

  // Update LinkedIn count when data changes
  useEffect(() => {
    try {
      if (unviewedLinkedIn?.messages && Array.isArray(unviewedLinkedIn.messages)) {
        const linkedinCount = unviewedLinkedIn.messages.length;
        console.log('💼 [InboxNotification] Setting LinkedIn unviewed count:', linkedinCount);
        setLinkedInUnviewedCount(linkedinCount);
      } else {
        console.log('💼 [InboxNotification] No LinkedIn data available, setting count to 0');
        setLinkedInUnviewedCount(0);
      }
    } catch (error) {
      console.error('💼 [InboxNotification] Error setting LinkedIn count:', error);
      setLinkedInUnviewedCount(0);
    }
  }, [unviewedLinkedIn?.messages, setLinkedInUnviewedCount]);

  // Calculate total unread count
  useEffect(() => {
    try {
      const emailCount = unviewedEmails?.data?.length || 0;
      const smsCount = unviewedSMS?.data?.data?.length || 0;
      const linkedinCount = unviewedLinkedIn?.messages?.length || 0;
      const total = emailCount + smsCount + linkedinCount;
      
      console.log('🔔 [InboxNotification] Total unread count calculated:', { 
        emailCount, 
        smsCount, 
        linkedinCount,
        total,
        emailData: unviewedEmails?.data,
        smsData: unviewedSMS?.data ? 'defined' : 'undefined',
        linkedinData: unviewedLinkedIn?.messages ? 'defined' : 'undefined'
      });
      
      setTotalUnreadCount(total);
      setIsLoading(false);
    } catch (error) {
      console.error('🔔 [InboxNotification] Error calculating total count:', error);
      setTotalUnreadCount(0);
      setIsLoading(false);
    }
  }, [unviewedEmails?.data?.length, unviewedSMS?.data?.data?.length, unviewedLinkedIn?.messages?.length]);

  // Poll for updates
  useEffect(() => {
    const pollInbox = async () => {
      try {
        await Promise.all([refetchEmails(), refetchSMS(), refetchLinkedIn()]);
      } catch (error) {
        console.error('🔔 Error polling inbox:', error);
      }
    };

    const interval = setInterval(pollInbox, 30000); // Poll every 30 seconds
    return () => clearInterval(interval);
  }, [refetchEmails, refetchSMS, refetchLinkedIn]);

  // Always show the notification bell, but only show badge if there are unread messages
  return (
    <div onClick={() => router.push('/inbox')} className="relative flex items-center">
      <Bell className="h-5 w-5 text-gray-600 hover:text-gray-800 cursor-pointer" />
      {!isLoading && totalUnreadCount > 0 && (
        <Badge 
          variant="destructive" 
          className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center text-xs p-0"
        >
          {totalUnreadCount > 99 ? '99+' : totalUnreadCount}
        </Badge>
      )}
    </div>
  );
}; 