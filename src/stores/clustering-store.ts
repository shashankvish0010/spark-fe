import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ClusteringState {
  clusteringEnabled: boolean | null; // null = not decided yet, true = enabled, false = explicitly disabled
  setClusteringEnabled: (enabled: boolean) => void;
  clearClusteringState: () => void;
  isClusteringEnabled: () => boolean;
  hasUserMadeDecision: () => boolean;
}

export const useClusteringStore = create<ClusteringState>()(
  persist(
    (set, get) => ({
      clusteringEnabled: null, // null means user hasn't made a decision yet

      setClusteringEnabled: (enabled: boolean) => {
        set({ clusteringEnabled: enabled });
      },

      clearClusteringState: () => {
        set({ clusteringEnabled: null });
        // Also clear from localStorage to ensure complete cleanup
        if (typeof window !== 'undefined') {
          localStorage.removeItem('clustering-store');
        }
      },

      isClusteringEnabled: () => {
        const { clusteringEnabled } = get();
        return clusteringEnabled === true;
      },

      hasUserMadeDecision: () => {
        const { clusteringEnabled } = get();
        return clusteringEnabled !== null;
      },
    }),
    {
      name: 'clustering-store',
      // Persist clustering decisions
      partialize: (state) => ({
        clusteringEnabled: state.clusteringEnabled,
      }),
    }
  )
);

 