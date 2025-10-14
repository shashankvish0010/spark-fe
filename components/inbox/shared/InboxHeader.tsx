import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { RefreshCw } from 'lucide-react';
import type { InboxHeaderProps } from '../types';
import { MESSAGE_TYPES, MESSAGE_TYPE_LABELS } from '../constants';

export const InboxHeader: React.FC<InboxHeaderProps> = ({
    unreadCount,
    messageType,
    onMessageTypeChange,
    onRefresh,
}) => {
    return (
        <div className="flex items-center justify-between p-4 border-b bg-white">
            {
                unreadCount > 0 &&
                <div className="flex items-center space-x-4">
                    {unreadCount > 0 && (
                        <Badge variant="destructive" className="px-2 py-1">
                            {unreadCount} unread
                        </Badge>
                    )}
                </div>
            }

            <div className="flex items-center space-x-6">
                {/* Message Type Selector */}
                <div className="flex items-center space-x-1">
                    {MESSAGE_TYPES.map((type) => (
                        <Button
                            key={type}
                            variant={messageType === type ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => onMessageTypeChange(type)}
                            className="text-xs"
                        >
                            {MESSAGE_TYPE_LABELS[type]}
                        </Button>
                    ))}
                </div>

                {/* Refresh Button */}
                <Button
                    variant="outline"
                    size="sm"
                    onClick={onRefresh}
                    className="ml-2"
                >
                    <RefreshCw className="h-4 w-4" />
                </Button>
            </div>
        </div>
    );
};
