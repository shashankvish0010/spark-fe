import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

interface InboxState {
  // State
  unviewedCount: number;
  selectedThreadId: string | null;
  lastPollTime: number;
  
  // Actions
  setUnviewedCount: (count: number) => void;
  setSelectedThreadId: (threadId: string | null) => void;
  setLastPollTime: (time: number) => void;
  incrementUnviewedCount: () => void;
  decrementUnviewedCount: () => void;
  resetUnviewedCount: () => void;
}

export const useInboxStore = create<InboxState>()(
  subscribeWithSelector((set, get) => ({
    // Initial state
    unviewedCount: 0,
    selectedThreadId: null,
    lastPollTime: Date.now(),
    
    // Actions
    setUnviewedCount: (count: number) => set({ unviewedCount: count }),
    setSelectedThreadId: (threadId: string | null) => set({ selectedThreadId: threadId }),
    setLastPollTime: (time: number) => set({ lastPollTime: time }),
    incrementUnviewedCount: () => set((state) => ({ unviewedCount: state.unviewedCount + 1 })),
    decrementUnviewedCount: () => set((state) => ({ unviewedCount: Math.max(0, state.unviewedCount - 1) })),
    resetUnviewedCount: () => set({ unviewedCount: 0 }),
  }))
);
