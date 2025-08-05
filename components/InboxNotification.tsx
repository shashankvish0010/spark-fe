'use client';

import React from 'react';
import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useUnviewedEmails } from '@/features/outreach';
import { useRouter } from 'next/navigation';

export const InboxNotification: React.FC = () => {
  const router = useRouter();
  const { data: unviewedEmails } = useUnviewedEmails('all');
  
  const unreadCount = unviewedEmails?.data?.filter(email => !email.isViewed).length || 0;

  const handleInboxClick = () => {
    router.push('/inbox');
  };

  return (
    <Button 
      variant="ghost" 
      size="icon" 
      className="relative hover:bg-gray-50 w-12 h-12 rounded-2xl"
      onClick={handleInboxClick}
    >
      <Bell className="h-5 w-5 text-gray-400" />
      {unreadCount > 0 && (
        <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
          <span className="text-xs text-white font-medium">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        </div>
      )}
    </Button>
  );
}; 