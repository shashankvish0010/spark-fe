import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { VisualSequencer, SequencerNode, Connection } from '@/types/campaign';

// UI State Interface
interface SequencerUIState {
  // Selection State
  selectedNode: SequencerNode | null;
  selectedConnection: Connection | null;
  isSidebarCollapsed: boolean;
  
  // Modal State
  isLinkedInModalOpen: boolean;
  pendingLinkedInNode: { x: number; y: number } | null;
  isSaveModalOpen: boolean;
  isActivateModalOpen: boolean;
  
  // Canvas State
  zoom: number;
  pan: { x: number; y: number };
  isPanning: boolean;
  lastPanPoint: { x: number; y: number };
  
  // Interaction State
  draggedNodeType: string | null;
  draggingNodeId: string | null;
  dragOffset: { x: number; y: number };
  connectingFromNodeId: string | null;
  connectingCondition: "yes" | "no" | null;
  mousePosition: { x: number; y: number } | null;
  isConnecting: boolean;
  connectionStart: string | null;
  
  // Form State
  sequenceName: string;
}

// Data State Interface
interface SequencerDataState {
  // Core Data
  sequencer: VisualSequencer;
  initialSequencerState: VisualSequencer | null;
  hasChanges: boolean;
  
  // Save State
  isSaving: boolean;
  lastSavedPayload: any;
  originalSavedMessage: string;
  isSavingScript: boolean;
  
  // Edit State
  isEditMode: boolean;
  isLoadingExistingSequence: boolean;
}

// Actions Interface
interface SequencerActions {
  // Data Actions
  setSequencer: (sequencer: VisualSequencer) => void;
  updateSequencer: (updates: Partial<VisualSequencer>) => void;
  resetSequencer: () => void;
  clearSequencerStore: () => void;
  
  // Node Actions
  addNode: (node: SequencerNode) => void;
  updateNode: (nodeId: string, updates: Partial<SequencerNode>) => void;
  updateNodeData: (nodeId: string, data: Partial<SequencerNode['data']>) => void;
  deleteNode: (nodeId: string) => void;
  selectNode: (node: SequencerNode | null) => void;
  
  // Connection Actions
  addConnection: (connection: Connection) => void;
  updateConnection: (connectionId: string, updates: Partial<Connection>) => void;
  deleteConnection: (connectionId: string) => void;
  selectConnection: (connection: Connection | null) => void;
  
  // UI Actions
  setSidebarCollapsed: (collapsed: boolean) => void;
  setLinkedInModalOpen: (open: boolean) => void;
  setPendingLinkedInNode: (position: { x: number; y: number } | null) => void;
  setSaveModalOpen: (open: boolean) => void;
  setActivateModalOpen: (open: boolean) => void;
  setSequenceName: (name: string) => void;
  
  // Canvas Actions
  setZoom: (zoom: number) => void;
  setPan: (pan: { x: number; y: number }) => void;
  setPanning: (panning: boolean) => void;
  setLastPanPoint: (point: { x: number; y: number }) => void;
  resetZoom: () => void;
  
  // Interaction Actions
  setDraggedNodeType: (type: string | null) => void;
  startDrag: (nodeId: string, offset: { x: number; y: number }) => void;
  updateDrag: (position: { x: number; y: number }) => void;
  endDrag: () => void;
  startConnection: (nodeId: string, condition?: "yes" | "no") => void;
  updateConnectionPreview: (position: { x: number; y: number }) => void;
  endConnection: () => void;
  setConnecting: (connecting: boolean) => void;
  setConnectionStart: (nodeId: string | null) => void;
  setConnectingCondition: (condition: "yes" | "no" | null) => void;
  
  // Save Actions
  setSaving: (saving: boolean) => void;
  setHasChanges: (hasChanges: boolean) => void;
  setLastSavedPayload: (payload: any) => void;
  setOriginalSavedMessage: (message: string) => void;
  setSavingScript: (saving: boolean) => void;
  
  // Edit Actions
  setEditMode: (editMode: boolean) => void;
  setLoadingExistingSequence: (loading: boolean) => void;
  
  // Utility Actions
  normalizeNodeIds: () => void;
  generateNextNodeId: () => string;
  isConnectionPointConnected: (nodeId: string, condition?: "yes" | "no") => boolean;
  
  // Batch Actions
  clearSelection: () => void;
  resetUI: () => void;
}

type SequencerStore = SequencerUIState & SequencerDataState & SequencerActions;

// Initial state
const initialSequencer: VisualSequencer = {
  id: "seq_1",
  name: "Lead Nurture Sequence",
  description: "Automated lead nurturing workflow",
  isActive: true,
  nodes: [],
  connections: [],
};

export const useSequencerStore = create<SequencerStore>()(
  persist(
    (set, get) => ({
      // Initial UI State
      selectedNode: null,
      selectedConnection: null,
      isSidebarCollapsed: true,
      isLinkedInModalOpen: false,
      pendingLinkedInNode: null,
      isSaveModalOpen: false,
      isActivateModalOpen: false,
      sequenceName: "",
      
      // Initial Canvas State
      zoom: 1,
      pan: { x: 0, y: 0 },
      isPanning: false,
      lastPanPoint: { x: 0, y: 0 },
      
      // Initial Interaction State
      draggedNodeType: null,
      draggingNodeId: null,
      dragOffset: { x: 0, y: 0 },
      connectingFromNodeId: null,
      connectingCondition: null,
      mousePosition: null,
      isConnecting: false,
      connectionStart: null,
      
      // Initial Data State
      sequencer: initialSequencer,
      initialSequencerState: null,
      hasChanges: false,
      
      // Initial Save State
      isSaving: false,
      lastSavedPayload: null,
      originalSavedMessage: "",
      isSavingScript: false,
      
      // Initial Edit State
      isEditMode: false,
      isLoadingExistingSequence: false,
      
      // Data Actions
      setSequencer: (sequencer) => {
        set({ 
          sequencer,
          initialSequencerState: JSON.parse(JSON.stringify(sequencer)),
          hasChanges: false
        });
      },
      
      updateSequencer: (updates) => {
        set((state) => ({
          sequencer: { ...state.sequencer, ...updates },
          hasChanges: true
        }));
      },
      
      resetSequencer: () => {
        set({
          sequencer: initialSequencer,
          initialSequencerState: null,
          hasChanges: false,
          selectedNode: null,
          selectedConnection: null,
        });
      },
      
      clearSequencerStore: () => {
        console.log('clearSequencerStore called');
        
        // Clear the persisted storage FIRST to prevent re-hydration
        if (typeof window !== 'undefined') {
          console.log('Removing sequencer-store from localStorage');
          localStorage.removeItem('sequencer-store');
        }
        
        // Clear the entire store and reset to initial state
        console.log('Resetting store to initial state');
        set({
          // Reset all UI state
          selectedNode: null,
          selectedConnection: null,
          isSidebarCollapsed: true,
          isLinkedInModalOpen: false,
          pendingLinkedInNode: null,
          isSaveModalOpen: false,
          isActivateModalOpen: false,
          sequenceName: "",
          
          // Reset canvas state
          zoom: 1,
          pan: { x: 0, y: 0 },
          isPanning: false,
          lastPanPoint: { x: 0, y: 0 },
          
          // Reset interaction state
          draggedNodeType: null,
          draggingNodeId: null,
          dragOffset: { x: 0, y: 0 },
          connectingFromNodeId: null,
          connectingCondition: null,
          mousePosition: null,
          isConnecting: false,
          connectionStart: null,
          
          // Reset data state
          sequencer: initialSequencer,
          initialSequencerState: null,
          hasChanges: false,
          
          // Reset save state
          isSaving: false,
          lastSavedPayload: null,
          originalSavedMessage: "",
          isSavingScript: false,
          
          // Reset edit state
          isEditMode: false,
          isLoadingExistingSequence: false,
        });
      },
      
      // Node Actions
      addNode: (node) => {
        set((state) => ({
          sequencer: {
            ...state.sequencer,
            nodes: [...state.sequencer.nodes, node]
          },
          hasChanges: true
        }));
      },
      
      updateNode: (nodeId, updates) => {
        set((state) => {
          const updatedNodes = state.sequencer.nodes.map(node =>
            node.id === nodeId ? { ...node, ...updates } : node
          );
          
          // Update selectedNode if it's the one being updated
          const updatedSelectedNode = state.selectedNode?.id === nodeId 
            ? { ...state.selectedNode, ...updates }
            : state.selectedNode;
          
          return {
            sequencer: {
              ...state.sequencer,
              nodes: updatedNodes
            },
            selectedNode: updatedSelectedNode,
            hasChanges: true
          };
        });
      },
      
      updateNodeData: (nodeId, data) => {
        set((state) => {
          const updatedNodes = state.sequencer.nodes.map(node =>
            node.id === nodeId 
              ? { ...node, data: { ...node.data, ...data } }
              : node
          );
          
          // Update selectedNode if it's the one being updated
          const updatedSelectedNode = state.selectedNode?.id === nodeId 
            ? { ...state.selectedNode, data: { ...state.selectedNode.data, ...data } }
            : state.selectedNode;
          
          return {
            sequencer: {
              ...state.sequencer,
              nodes: updatedNodes
            },
            selectedNode: updatedSelectedNode,
            hasChanges: true
          };
        });
      },
      
      deleteNode: (nodeId) => {
        set((state) => ({
          sequencer: {
            ...state.sequencer,
            nodes: state.sequencer.nodes.filter(node => node.id !== nodeId),
            connections: state.sequencer.connections.filter(
              conn => conn.source !== nodeId && conn.target !== nodeId
            )
          },
          hasChanges: true,
          selectedNode: state.selectedNode?.id === nodeId ? null : state.selectedNode
        }));
      },
      
      selectNode: (node) => {
        set({ 
          selectedNode: node,
          selectedConnection: null,
          isSidebarCollapsed: false
        });
      },
      
      // Connection Actions
      addConnection: (connection) => {
        set((state) => ({
          sequencer: {
            ...state.sequencer,
            connections: [...state.sequencer.connections, connection]
          },
          hasChanges: true
        }));
      },
      
      updateConnection: (connectionId, updates) => {
        set((state) => {
          const updatedConnections = state.sequencer.connections.map(conn =>
            conn.id === connectionId ? { ...conn, ...updates } : conn
          );
          
          // Update selectedConnection if it's the one being updated
          const updatedSelectedConnection = state.selectedConnection?.id === connectionId 
            ? { ...state.selectedConnection, ...updates }
            : state.selectedConnection;
          
          return {
            sequencer: {
              ...state.sequencer,
              connections: updatedConnections
            },
            selectedConnection: updatedSelectedConnection,
            hasChanges: true
          };
        });
      },
      
      deleteConnection: (connectionId) => {
        set((state) => ({
          sequencer: {
            ...state.sequencer,
            connections: state.sequencer.connections.filter(conn => conn.id !== connectionId)
          },
          hasChanges: true,
          selectedConnection: state.selectedConnection?.id === connectionId ? null : state.selectedConnection
        }));
      },
      
      selectConnection: (connection) => {
        set({ 
          selectedConnection: connection,
          selectedNode: null,
          isSidebarCollapsed: false
        });
      },
      
      // UI Actions
      setSidebarCollapsed: (collapsed) => set({ isSidebarCollapsed: collapsed }),
      setLinkedInModalOpen: (open) => set({ isLinkedInModalOpen: open }),
      setPendingLinkedInNode: (position) => set({ pendingLinkedInNode: position }),
      setSaveModalOpen: (open) => set({ isSaveModalOpen: open }),
      setActivateModalOpen: (open) => set({ isActivateModalOpen: open }),
      setSequenceName: (name) => set({ sequenceName: name }),
      
      // Canvas Actions
      setZoom: (zoom) => set({ zoom: Math.max(0.25, Math.min(3, zoom)) }),
      setPan: (pan) => set({ pan }),
      setPanning: (panning) => set({ isPanning: panning }),
      setLastPanPoint: (point) => set({ lastPanPoint: point }),
      resetZoom: () => set({ zoom: 1, pan: { x: 0, y: 0 } }),
      
      // Interaction Actions
      setDraggedNodeType: (type) => set({ draggedNodeType: type }),
      startDrag: (nodeId, offset) => {
        set({ 
          draggingNodeId: nodeId,
          dragOffset: offset
        });
      },
      
      updateDrag: (position) => {
        const { draggingNodeId, dragOffset, sequencer } = get();
        if (!draggingNodeId) return;
        
        const newPosition = {
          x: position.x - dragOffset.x,
          y: position.y - dragOffset.y
        };
        
        set({
          sequencer: {
            ...sequencer,
            nodes: sequencer.nodes.map(node =>
              node.id === draggingNodeId
                ? { ...node, position: newPosition }
                : node
            )
          }
        });
      },
      
      endDrag: () => {
        set({ 
          draggingNodeId: null,
          dragOffset: { x: 0, y: 0 }
        });
      },
      
      startConnection: (nodeId, condition) => {
        set({
          connectingFromNodeId: nodeId,
          connectingCondition: condition || null,
          isConnecting: true,
          connectionStart: nodeId
        });
      },
      
      updateConnectionPreview: (position) => {
        set({ mousePosition: position });
      },
      
      endConnection: () => {
        set({
          connectingFromNodeId: null,
          connectingCondition: null,
          mousePosition: null,
          isConnecting: false,
          connectionStart: null
        });
      },
      
      setConnecting: (connecting) => set({ isConnecting: connecting }),
      setConnectionStart: (nodeId) => set({ connectionStart: nodeId }),
      setConnectingCondition: (condition) => set({ connectingCondition: condition }),
      
      // Save Actions
      setSaving: (saving) => set({ isSaving: saving }),
      setHasChanges: (hasChanges) => set({ hasChanges }),
      setLastSavedPayload: (payload) => set({ lastSavedPayload: payload }),
      setOriginalSavedMessage: (message) => set({ originalSavedMessage: message }),
      setSavingScript: (saving) => set({ isSavingScript: saving }),
      
      // Edit Actions
      setEditMode: (editMode) => set({ isEditMode: editMode }),
      setLoadingExistingSequence: (loading) => set({ isLoadingExistingSequence: loading }),
      
      // Utility Actions
      normalizeNodeIds: () => {
        const { sequencer } = get();
        const nodes = [...sequencer.nodes];
        const connections = [...sequencer.connections];
        
        const idMapping = new Map<string, string>();
        let nodeCounter = 1;
        
        const sortedNodes = nodes.sort((a, b) => {
          if (a.type === 'trigger' && b.type !== 'trigger') return -1;
          if (a.type !== 'trigger' && b.type === 'trigger') return 1;
          return a.position.x - b.position.x;
        });
        
        const normalizedNodes = sortedNodes.map(node => {
          const newId = `node_${nodeCounter}`;
          idMapping.set(node.id, newId);
          nodeCounter++;
          return { ...node, id: newId };
        });
        
        const normalizedConnections = connections.map(connection => ({
          ...connection,
          id: `conn_${idMapping.get(connection.source)}_${idMapping.get(connection.target)}`,
          source: idMapping.get(connection.source) || connection.source,
          target: idMapping.get(connection.target) || connection.target,
        }));
        
        set({
          sequencer: {
            ...sequencer,
            nodes: normalizedNodes,
            connections: normalizedConnections
          },
          initialSequencerState: JSON.parse(JSON.stringify({
            ...sequencer,
            nodes: normalizedNodes,
            connections: normalizedConnections
          }))
        });
      },
      
      generateNextNodeId: () => {
        const { sequencer } = get();
        const existingNodes = sequencer.nodes;
        let nextNumber = 1;
        
        for (const node of existingNodes) {
          const match = node.id.match(/^node_(\d+)$/);
          if (match) {
            const nodeNumber = parseInt(match[1]);
            if (nodeNumber >= nextNumber) {
              nextNumber = nodeNumber + 1;
            }
          }
        }
        
        return `node_${nextNumber}`;
      },
      
      isConnectionPointConnected: (nodeId, condition) => {
        const { sequencer } = get();
        if (condition) {
          return sequencer.connections.some(conn => 
            conn.source === nodeId && conn.condition === condition
          );
        } else {
          return sequencer.connections.some(conn => conn.target === nodeId);
        }
      },
      
      // Batch Actions
      clearSelection: () => {
        set({
          selectedNode: null,
          selectedConnection: null,
          isSidebarCollapsed: true
        });
      },
      
      resetUI: () => {
        set({
          selectedNode: null,
          selectedConnection: null,
          isSidebarCollapsed: true,
          isLinkedInModalOpen: false,
          pendingLinkedInNode: null,
          isSaveModalOpen: false,
          isActivateModalOpen: false,
          sequenceName: "",
          connectingCondition: null,
          draggedNodeType: null,
          draggingNodeId: null,
          dragOffset: { x: 0, y: 0 },
          connectingFromNodeId: null,
          mousePosition: null,
          isConnecting: false,
          connectionStart: null,
        });
      },
    }),
    {
      name: 'sequencer-store',
      partialize: (state) => ({
        sequencer: state.sequencer,
        initialSequencerState: state.initialSequencerState,
        hasChanges: state.hasChanges,
        isEditMode: state.isEditMode,
        zoom: state.zoom,
        pan: state.pan,
      }),
    }
  )
);
