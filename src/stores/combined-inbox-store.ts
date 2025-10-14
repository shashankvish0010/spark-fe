import { create } from 'zustand';

interface CombinedInboxState {
  // Email counts (from existing email store)
  emailUnviewedCount: number;
  emailLastPollTime: number;
  
  // SMS counts (new)
  smsUnrepliedCount: number;
  smsLastPollTime: number;
  
  // LinkedIn counts (new)
  linkedinUnviewedCount: number;
  linkedinLastPollTime: number;
  
  // Combined counts
  totalUnreadCount: number;
  
  // Actions
  setEmailUnviewedCount: (count: number) => void;
  setEmailLastPollTime: (time: number) => void;
  setSMSUnrepliedCount: (count: number) => void;
  setSMSLastPollTime: (time: number) => void;
  setLinkedInUnviewedCount: (count: number) => void;
  setLinkedInLastPollTime: (time: number) => void;
  updateTotalUnreadCount: () => void;
}

export const useCombinedInboxStore = create<CombinedInboxState>((set, get) => ({
  // Initial state
  emailUnviewedCount: 0,
  emailLastPollTime: 0,
  smsUnrepliedCount: 0,
  smsLastPollTime: 0,
  linkedinUnviewedCount: 0,
  linkedinLastPollTime: 0,
  totalUnreadCount: 0,
  
  // Actions
  setEmailUnviewedCount: (count: number) => {
    set({ emailUnviewedCount: count });
    get().updateTotalUnreadCount();
  },
  
  setEmailLastPollTime: (time: number) => {
    set({ emailLastPollTime: time });
  },
  
  setSMSUnrepliedCount: (count: number) => {
    set({ smsUnrepliedCount: count });
    get().updateTotalUnreadCount();
  },
  
  setSMSLastPollTime: (time: number) => {
    set({ smsLastPollTime: time });
  },
  
  setLinkedInUnviewedCount: (count: number) => {
    set({ linkedinUnviewedCount: count });
    get().updateTotalUnreadCount();
  },
  
  setLinkedInLastPollTime: (time: number) => {
    set({ linkedinLastPollTime: time });
  },
  
  updateTotalUnreadCount: () => {
    const { emailUnviewedCount, smsUnrepliedCount, linkedinUnviewedCount } = get();
    set({ totalUnreadCount: emailUnviewedCount + smsUnrepliedCount + linkedinUnviewedCount });
  },
})); 