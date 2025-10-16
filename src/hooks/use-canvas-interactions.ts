import { useCallback, useRef } from 'react';
import { useSequencerStore } from '@/src/stores/sequencer-store';
import { SequencerNode } from '@/types/campaign';

export const useCanvasInteractions = () => {
  const canvasRef = useRef<HTMLDivElement>(null);
  
  const {
    // Canvas state
    zoom,
    pan,
    isPanning,
    lastPanPoint,
    
    // Interaction state
    draggedNodeType,
    draggingNodeId,
    dragOffset,
    connectingFromNodeId,
    connectingCondition,
    mousePosition,
    isConnecting,
    
    // Actions
    setDraggedNodeType,
    startDrag,
    updateDrag,
    endDrag,
    startConnection,
    updateConnectionPreview,
    endConnection,
    setZoom,
    setPan,
    setPanning,
    setLastPanPoint,
    resetZoom,
    addNode,
    addConnection,
    generateNextNodeId,
    selectNode,
    updateConnection,
  } = useSequencerStore();
  
  // Node drag start
  const handleNodeDragStart = useCallback((nodeType: string) => {
    setDraggedNodeType(nodeType);
  }, [setDraggedNodeType]);
  
  // Canvas drop
  const handleCanvasDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (!draggedNodeType || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left - pan.x) / zoom;
    const y = (e.clientY - rect.top - pan.y) / zoom;

    const nodeTypes = [
      { type: "trigger", title: "Trigger" },
      { type: "action", title: "Send Message" },
      { type: "send_inmail", title: "Send InMail" },
      { type: "linkedin", title: "LinkedIn" },
    ];

    const newNode: SequencerNode = {
      id: generateNextNodeId(),
      type: draggedNodeType as any,
      position: { x: x - 75, y: y - 40 },
      data: {
        title: nodeTypes.find((nt) => nt.type === draggedNodeType)?.title || "New Node",
        messageType: draggedNodeType === "action" ? "custom" : draggedNodeType === "send_inmail" ? "InMail" : undefined,
      },
      channel: draggedNodeType === "action" ? "email" : draggedNodeType === "send_inmail" ? "linkedin" : undefined,
    };

    addNode(newNode);
    setDraggedNodeType(null);
    
    // Auto-select the newly created node
    selectNode(newNode);
  }, [draggedNodeType, pan, zoom, generateNextNodeId, addNode, setDraggedNodeType, selectNode]);
  
  // Node mouse down
  const handleNodeMouseDown = useCallback((e: React.MouseEvent, node: SequencerNode) => {
    e.stopPropagation();
    
    if (canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      const adjustedX = (e.clientX - rect.left - pan.x) / zoom;
      const adjustedY = (e.clientY - rect.top - pan.y) / zoom;
      
      startDrag(node.id, {
        x: adjustedX - node.position.x,
        y: adjustedY - node.position.y,
      });
    }
  }, [pan, zoom, startDrag]);
  
  // Mouse move
  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (draggingNodeId && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      const adjustedX = (e.clientX - rect.left - pan.x) / zoom;
      const adjustedY = (e.clientY - rect.top - pan.y) / zoom;
      
      updateDrag({ x: adjustedX, y: adjustedY });
    }
  }, [draggingNodeId, pan, zoom, updateDrag]);
  
  // Mouse up
  const handleMouseUp = useCallback(() => {
    endDrag();
    setPanning(false);
  }, [endDrag, setPanning]);
  
  // Canvas mouse down
  const handleCanvasMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button === 1 || (e.button === 0 && (e.altKey || e.shiftKey))) {
      e.preventDefault();
      setPanning(true);
      setLastPanPoint({ x: e.clientX, y: e.clientY });
    }
  }, [setPanning, setLastPanPoint]);
  
  // Canvas mouse move
  const handleCanvasMouseMove = useCallback((e: React.MouseEvent) => {
    // Handle panning
    if (isPanning) {
      const deltaX = e.clientX - lastPanPoint.x;
      const deltaY = e.clientY - lastPanPoint.y;
      setPan({
        x: pan.x + deltaX,
        y: pan.y + deltaY
      });
      setLastPanPoint({ x: e.clientX, y: e.clientY });
    }
    
    // Handle node dragging
    handleMouseMove(e);
    
    // Handle connection drawing
    if (connectingFromNodeId && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      const adjustedX = (e.clientX - rect.left - pan.x) / zoom;
      const adjustedY = (e.clientY - rect.top - pan.y) / zoom;
      updateConnectionPreview({ x: adjustedX, y: adjustedY });
    }
  }, [isPanning, lastPanPoint, pan, setPan, setLastPanPoint, handleMouseMove, connectingFromNodeId, zoom, updateConnectionPreview]);
  
  // Canvas wheel (zoom)
  const handleCanvasWheel = useCallback((e: React.WheelEvent) => {
    if (e.ctrlKey || e.metaKey) {
      if (canvasRef.current) {
        const rect = canvasRef.current.getBoundingClientRect();
        const isOverCanvas = e.clientX >= rect.left && e.clientX <= rect.right && 
                           e.clientY >= rect.top && e.clientY <= rect.bottom;
        
        if (isOverCanvas) {
          e.preventDefault();
          const delta = e.deltaY > 0 ? -0.05 : 0.05;
          setZoom(Math.max(0.25, Math.min(3, zoom + delta)));
        }
      }
    } else {
      // Allow natural scrolling - don't prevent default
      // Browser will handle scrolling the overflow-auto container
    }
  }, [zoom, setZoom]);
  
  // Zoom controls
  const handleZoomIn = useCallback(() => {
    setZoom(Math.min(zoom + 0.1, 3));
  }, [zoom, setZoom]);
  
  const handleZoomOut = useCallback(() => {
    setZoom(Math.max(zoom - 0.1, 0.25));
  }, [zoom, setZoom]);
  
  const handleResetZoom = useCallback(() => {
    resetZoom();
  }, [resetZoom]);
  
  // Connection handling
  const handleConnectionStart = useCallback((nodeId: string, condition?: "yes" | "no") => {
    startConnection(nodeId, condition);
  }, [startConnection]);
  
  const handleConnectionEnd = useCallback((targetNodeId: string) => {
    const { connectingFromNodeId, connectingCondition, sequencer } = useSequencerStore.getState();
    
    if (connectingFromNodeId && connectingFromNodeId !== targetNodeId) {
      // Get source and target nodes for validation
      const sourceNode = sequencer.nodes.find(n => n.id === connectingFromNodeId);
      const targetNode = sequencer.nodes.find(n => n.id === targetNodeId);
      
      // Check for invalid email-linkedin connection
      const isEmailNode = (node: any) => node?.type === 'action' && node?.channel === 'email';
      const isLinkedInNode = (node: any) => node?.type === 'linkedin' || node?.channel === 'linkedin';
      
      if ((isEmailNode(sourceNode) && isLinkedInNode(targetNode)) || 
          (isLinkedInNode(sourceNode) && isEmailNode(targetNode))) {
        // Import toast dynamically to avoid circular dependencies
        import('sonner').then(({ toast }) => {
          toast.warning('⚠️ Direct Email-LinkedIn connection detected. Consider using a LinkedIn conditional node in between for better flow control.');
        });
        // Still create the connection as requested
      }
      
      // Check if connection already exists
      const existingConnection = sequencer.connections.find(conn => 
        conn.source === connectingFromNodeId && 
        conn.condition === (connectingCondition || undefined)
      );
      
      if (existingConnection) {
        // Replace existing connection
        updateConnection(existingConnection.id, {
          target: targetNodeId,
          delay: 0,
          delayUnit: "minutes",
        });
      } else {
        // Create new connection
        addConnection({
          id: `conn_${sequencer.connections.length + 1}`,
          source: connectingFromNodeId,
          target: targetNodeId,
          delay: 0,
          delayUnit: "minutes",
          condition: connectingCondition || undefined,
        });
      }
    }
    
    endConnection();
  }, [addConnection, endConnection, updateConnection]);
  
  return {
    canvasRef,
    zoom,
    pan,
    isPanning,
    draggedNodeType,
    draggingNodeId,
    connectingFromNodeId,
    connectingCondition,
    mousePosition,
    isConnecting,
    
    // Event handlers
    handleNodeDragStart,
    handleCanvasDrop,
    handleNodeMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleCanvasMouseDown,
    handleCanvasMouseMove,
    handleCanvasWheel,
    handleZoomIn,
    handleZoomOut,
    handleResetZoom,
    handleConnectionStart,
    handleConnectionEnd,
  };
};
