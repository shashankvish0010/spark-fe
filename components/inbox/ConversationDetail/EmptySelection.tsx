import React from 'react';
import { MessageSquare, Mail, Smartphone, Linkedin } from 'lucide-react';
import type { MessageType } from '../types';

interface EmptySelectionProps {
  messageType: MessageType;
}

const getIcon = (messageType: MessageType) => {
  switch (messageType) {
    case 'email':
      return <Mail className="h-16 w-16 text-gray-300" />;
    case 'sms':
      return <Smartphone className="h-16 w-16 text-gray-300" />;
    case 'linkedin':
      return <Linkedin className="h-16 w-16 text-gray-300" />;
    default:
      return <MessageSquare className="h-16 w-16 text-gray-300" />;
  }
};

const getMessage = (messageType: MessageType) => {
  switch (messageType) {
    case 'email':
      return {
        title: 'Select an email conversation',
        description: 'Choose an email conversation from the list to view messages and reply.',
      };
    case 'sms':
      return {
        title: 'Select an SMS conversation',
        description: 'Choose an SMS conversation from the list to view messages and reply.',
      };
    case 'linkedin':
      return {
        title: 'Select a LinkedIn conversation',
        description: 'Choose a LinkedIn conversation from the list to view messages and reply.',
      };
    default:
      return {
        title: 'Select a conversation',
        description: 'Choose a conversation from the list to view messages and reply.',
      };
  }
};

export const EmptySelection: React.FC<EmptySelectionProps> = ({ messageType }) => {
  const message = getMessage(messageType);
  
  return (
    <div className="flex flex-col items-center justify-center h-full text-center p-8">
      {getIcon(messageType)}
      <h3 className="mt-6 text-xl font-semibold text-gray-900">
        {message.title}
      </h3>
      <p className="mt-2 text-sm text-gray-500 max-w-md">
        {message.description}
      </p>
    </div>
  );
};
