import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Send, X } from 'lucide-react';

interface ReplyFormProps {
  onSend: (message: string) => Promise<void>;
  onCancel: () => void;
  isLoading: boolean;
  disabled: boolean;
  placeholder?: string;
}

export const ReplyForm: React.FC<ReplyFormProps> = ({
  onSend,
  onCancel,
  isLoading,
  disabled,
  placeholder = "Type your reply...",
}) => {
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || isLoading || disabled) return;
    
    try {
      await onSend(message.trim());
      setMessage(''); // Clear form after successful send
    } catch (error) {
      // Error handling is done in the parent component
      console.error('Failed to send reply:', error);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="border-t bg-gray-50 p-4">
      <form onSubmit={handleSubmit} className="space-y-3">
        <Textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled || isLoading}
          className="min-h-[100px] resize-none"
        />
        
        <div className="flex items-center justify-between">
          <p className="text-xs text-gray-500">
            Press Cmd+Enter to send
          </p>
          
          <div className="flex items-center space-x-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onCancel}
              disabled={isLoading}
            >
              <X className="h-4 w-4 mr-2" />
              Cancel
            </Button>
            
            <Button
              type="submit"
              size="sm"
              disabled={!message.trim() || isLoading || disabled}
            >
              {isLoading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
              ) : (
                <Send className="h-4 w-4 mr-2" />
              )}
              {isLoading ? 'Sending...' : 'Send'}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
};
