import { create } from 'zustand';

interface ClusteringState {
  clusteringEnabled: boolean;
  setClusteringEnabled: (enabled: boolean) => void;
  clearClusteringState: () => void;
  isClusteringEnabled: () => boolean;
}

export const useClusteringStore = create<ClusteringState>((set, get) => ({
  clusteringEnabled: false,

  setClusteringEnabled: (enabled: boolean) => {
    set({ clusteringEnabled: enabled });
  },

  clearClusteringState: () => {
    set({ clusteringEnabled: false });
  },

  isClusteringEnabled: () => {
    const { clusteringEnabled } = get();
    return clusteringEnabled;
  },
})); 