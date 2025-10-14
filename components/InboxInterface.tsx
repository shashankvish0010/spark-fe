'use client';

import React from 'react';
import { InboxInterface as RefactoredInboxInterface } from './inbox';

interface InboxInterfaceProps {
  campaignId?: string;
}

export function InboxInterface({ campaignId }: InboxInterfaceProps) {
  return <RefactoredInboxInterface campaignId={campaignId as any} />;
}

export default InboxInterface;