'use client';

import React, { useEffect, useRef } from 'react';
import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useUnviewedEmails } from '@/src/features/outreach/hooks';
import { useInboxStore } from '@/src/stores/inbox-store';
import { useRouter } from 'next/navigation';

export const InboxNotification: React.FC = () => {
  const router = useRouter();
  const { data: unviewedEmails, refetch } = useUnviewedEmails('all');
  const { 
    unviewedCount, 
    setUnviewedCount, 
    setLastPollTime 
  } = useInboxStore();
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  
  // Update count when data changes
  useEffect(() => {
    if (unviewedEmails?.data) {
      setUnviewedCount(unviewedEmails.data.length);
    }
  }, [unviewedEmails?.data, setUnviewedCount]);

  // Poll every 15 minutes (900,000 ms)
  useEffect(() => {
    const POLL_INTERVAL = 15 * 60 * 1000; // 15 minutes
    
    const pollUnviewedEmails = async () => {
      try {
        console.log('Polling for unviewed emails...', new Date().toLocaleTimeString());
        await refetch();
        setLastPollTime(Date.now());
        console.log('Poll completed successfully');
      } catch (error) {
        console.error('Failed to poll unviewed emails:', error);
      }
    };

    // Initial poll
    pollUnviewedEmails();

    // Set up interval for polling every 15 minutes
    intervalRef.current = setInterval(pollUnviewedEmails, POLL_INTERVAL);

    // Cleanup function
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [refetch, setLastPollTime]);

  const handleInboxClick = () => {
    router.push('/inbox');
  };

  return (
    <Button 
      variant="ghost" 
      size="icon" 
      className="relative hover:bg-gray-50 w-12 h-12 rounded-2xl transition-all duration-200"
      onClick={handleInboxClick}
    >
      <Bell className="h-5 w-5 text-gray-600" />
      {unviewedCount > 0 && (
        <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center shadow-lg animate-pulse">
          <span className="text-xs text-white font-semibold">
            {unviewedCount > 99 ? '99+' : unviewedCount}
          </span>
        </div>
      )}
    </Button>
  );
}; 