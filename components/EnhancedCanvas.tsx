import React, { useMemo, useCallback } from 'react';
import { VisualSequencer, SequencerNode, Connection } from '@/types/campaign';
import { ConnectionThread } from './ConnectionThread';

interface EnhancedCanvasProps {
  sequencer: VisualSequencer;
  zoom: number;
  pan: { x: number; y: number };
  selectedNode: SequencerNode | null;
  selectedConnection: Connection | null;
  connectingFromNodeId: string | null;
  connectingCondition: "yes" | "no" | null;
  mousePosition: { x: number; y: number } | null;
  onNodeClick: (node: SequencerNode) => void;
  onConnectionClick: (connection: Connection) => void;
  onNodeMouseDown: (e: React.MouseEvent, node: SequencerNode) => void;
  onNodeMouseUp: (e: React.MouseEvent, node: SequencerNode) => void;
  onConnectionStart: (nodeId: string, condition?: "yes" | "no") => void;
  getNodeIcon: (node: SequencerNode) => React.ReactNode;
  getNodeColor: (node: SequencerNode) => string;
  isConnectionPointConnected: (nodeId: string, condition?: "yes" | "no") => boolean;
}

export const EnhancedCanvas: React.FC<EnhancedCanvasProps> = ({
  sequencer,
  zoom,
  pan,
  selectedNode,
  selectedConnection,
  connectingFromNodeId,
  connectingCondition,
  mousePosition,
  onNodeClick,
  onConnectionClick,
  onNodeMouseDown,
  onNodeMouseUp,
  onConnectionStart,
  getNodeIcon,
  getNodeColor,
  isConnectionPointConnected,
}) => {
  // Calculate dynamic canvas bounds based on nodes
  const canvasBounds = useMemo(() => {
    if (sequencer.nodes.length === 0) {
      return { minX: 0, minY: 0, maxX: 2000, maxY: 2000 };
    }

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    
    sequencer.nodes.forEach(node => {
      const nodeWidth = node.type === 'linkedin' ? 192 : 144;
      const nodeHeight = node.type === 'linkedin' ? 24 : 20;
      
      minX = Math.min(minX, node.position.x);
      minY = Math.min(minY, node.position.y);
      maxX = Math.max(maxX, node.position.x + nodeWidth);
      maxY = Math.max(maxY, node.position.y + nodeHeight);
    });

    // Add padding
    const padding = 200;
    return {
      minX: minX - padding,
      minY: minY - padding,
      maxX: maxX + padding,
      maxY: maxY + padding
    };
  }, [sequencer.nodes]);

  // Render connection
  const renderConnection = useCallback((connection: Connection) => {
    const sourceNode = sequencer.nodes.find((n) => n.id === connection.source);
    const targetNode = sequencer.nodes.find((n) => n.id === connection.target);

    if (!sourceNode || !targetNode) return null;

    // Calculate start position based on source node type and condition
    let startX, startY;
    if (sourceNode.type === 'linkedin' && sourceNode.data.hasCondition && connection.condition) {
      const threadOffset = connection.condition === 'yes' ? 32 : 64;
      startX = sourceNode.position.x + 192 + 40;
      startY = sourceNode.position.y + threadOffset;
    } else {
      const nodeWidth = sourceNode.type === 'linkedin' ? 192 : 144;
      if (sourceNode.type === 'linkedin' && sourceNode.data.hasCondition) {
        startX = sourceNode.position.x;
      } else {
        startX = sourceNode.position.x + nodeWidth;
      }
      startY = sourceNode.position.y + 40;
    }

    const endX = targetNode.position.x + 75;
    const endY = targetNode.position.y + 40;

    const midX = (startX + endX) / 2;
    const midY = (startY + endY) / 2;

    return (
      <ConnectionThread
        key={connection.id}
        connection={connection}
        startX={startX}
        startY={startY}
        endX={endX}
        endY={endY}
        midX={midX}
        midY={midY}
        onConnectionClick={onConnectionClick}
        onDelayClick={onConnectionClick}
      />
    );
  }, [sequencer.nodes, onConnectionClick]);

  return (
    <div className="absolute inset-0 origin-top-left">
      {/* Dynamic Grid Background */}
      <div className="absolute inset-0 opacity-30">
        <svg 
          width="100%" 
          height="100%" 
          viewBox={`${canvasBounds.minX} ${canvasBounds.minY} ${canvasBounds.maxX - canvasBounds.minX} ${canvasBounds.maxY - canvasBounds.minY}`}
          preserveAspectRatio="none"
        >
          <defs>
            <pattern 
              id="enhanced-grid" 
              width="20" 
              height="20" 
              patternUnits="userSpaceOnUse"
            >
              <path 
                d="M 20 0 L 0 0 0 20" 
                fill="none" 
                stroke="#e5e7eb" 
                strokeWidth="1" 
              />
            </pattern>
          </defs>
          <rect 
            width="100%" 
            height="100%" 
            fill="url(#enhanced-grid)" 
          />
        </svg>
      </div>

      {/* Dynamic Connections SVG */}
      <svg 
        className="absolute inset-0 w-full h-full pointer-events-none"
        viewBox={`${canvasBounds.minX} ${canvasBounds.minY} ${canvasBounds.maxX - canvasBounds.minX} ${canvasBounds.maxY - canvasBounds.minY}`}
        preserveAspectRatio="none"
      >
        <g className="pointer-events-auto">
          {sequencer.connections.map(renderConnection)}
        </g>
      </svg>

      {/* Temporary connection line */}
      <svg 
        className="absolute inset-0 w-full h-full pointer-events-none z-50"
        viewBox={`${canvasBounds.minX} ${canvasBounds.minY} ${canvasBounds.maxX - canvasBounds.minX} ${canvasBounds.maxY - canvasBounds.minY}`}
        preserveAspectRatio="none"
      >
        {connectingFromNodeId && mousePosition && (() => {
          const sourceNode = sequencer.nodes.find(n => n.id === connectingFromNodeId);
          if (!sourceNode) return null;
          
          let startX, startY;
          if (sourceNode.type === 'linkedin' && sourceNode.data.hasCondition && connectingCondition) {
            const threadOffset = connectingCondition === 'yes' ? 32 : 64;
            startX = sourceNode.position.x + 192 + 40;
            startY = sourceNode.position.y + threadOffset;
          } else {
            const nodeWidth = sourceNode.type === 'linkedin' ? 192 : 144;
            if (sourceNode.type === 'linkedin' && sourceNode.data.hasCondition) {
              startX = sourceNode.position.x;
            } else {
              startX = sourceNode.position.x + nodeWidth;
            }
            startY = sourceNode.position.y + 40;
          }
          
          return (
            <line
              x1={startX}
              y1={startY}
              x2={mousePosition.x}
              y2={mousePosition.y}
              stroke="#f59e0b"
              strokeWidth="3"
              strokeDasharray="4"
            />
          );
        })()}
      </svg>

      {/* Nodes */}
      {sequencer.nodes.map((node) => (
        <div key={node.id}>
          {/* Main Node */}
          <div
            className={`absolute rounded-lg border-2 cursor-pointer transition-all hover:shadow-lg ${getNodeColor(node)} ${
              selectedNode?.id === node.id ? "ring-2 ring-yellow-400 ring-offset-2" : ""
            } ${
              node.type === 'linkedin' ? 'w-48 h-24' : 'w-36 h-20'
            }`}
            style={{
              left: node.position.x,
              top: node.position.y,
            }}
            onClick={() => onNodeClick(node)}
            onMouseDown={(e) => onNodeMouseDown(e, node)}
            onMouseUp={(e) => onNodeMouseUp(e, node)}
          >
            {/* Connection handle */}
            <div
              className={`absolute ${node.type === 'linkedin' && node.data.hasCondition ? 'left-0' : 'right-0'} top-1/2 -translate-y-1/2 w-4 h-4 rounded-full cursor-crosshair z-10 ${
                isConnectionPointConnected(node.id) 
                  ? 'bg-green-500 border-2 border-white' 
                  : 'bg-yellow-400 border-2 border-white'
              }`}
              onMouseDown={(e) => {
                e.stopPropagation();
                onConnectionStart(node.id);
              }}
              title={isConnectionPointConnected(node.id) ? "Already connected - click to reconnect" : "Click to connect"}
            />
            <div className="p-3 h-full flex flex-col">
              <div className="flex items-center space-x-2 mb-1">
                {getNodeIcon(node)}
                <span className="text-xs font-medium truncate">{node.data.title}</span>
              </div>
              
              {/* LinkedIn specific content */}
              {node.type === 'linkedin' && (
                <div className="flex flex-col space-y-1">
                  {node.data.linkedinMessageType && (
                    <div className="text-xs bg-white bg-opacity-20 rounded px-2 py-1 w-fit">
                      {node.data.linkedinMessageType}
                    </div>
                  )}
                  
                  {node.data.hasCondition && (
                    <div className="text-xs bg-white bg-opacity-20 rounded px-2 py-1">
                      {node.data.conditionText}
                    </div>
                  )}
                  
                  {!node.data.hasCondition && !node.data.linkedinMessageType && (
                    <div className="text-xs text-blue-600 font-medium">
                      Single Action
                    </div>
                  )}
                </div>
              )}
              
              {/* Regular channel badge for non-LinkedIn nodes */}
              {node.type !== 'linkedin' && node.channel && (
                <div className="text-xs mt-auto self-start bg-white bg-opacity-20 rounded px-2 py-1">
                  {node.channel}
                </div>
              )}
            </div>
          </div>

          {/* LinkedIn conditional threads */}
          {node.type === 'linkedin' && node.data.hasCondition && (
            <div className="absolute" style={{ left: node.position.x + 192, top: node.position.y + 17 }}>
              {/* Yes Thread */}
              <div className="flex items-center space-x-0 mb-4">
                <div className={`w-8 h-0.5 ${
                  isConnectionPointConnected(node.id, "yes") ? 'bg-green-500' : 'bg-yellow-400'
                }`}></div>
                <div className={`w-16 h-6 border rounded-full flex items-center justify-center ${
                  isConnectionPointConnected(node.id, "yes") 
                    ? 'bg-green-100 border-green-300' 
                    : 'bg-yellow-100 border-yellow-300'
                }`}>
                  <span className={`text-xs font-medium ${
                    isConnectionPointConnected(node.id, "yes") ? 'text-green-700' : 'text-yellow-700'
                  }`}>Yes</span>
                </div>
                <div
                  className={`w-4 h-4 rounded-full border-2 border-white cursor-crosshair z-20 shadow-sm ${
                    isConnectionPointConnected(node.id, "yes")
                      ? 'bg-green-600'
                      : 'bg-yellow-400'
                  }`}
                  title={isConnectionPointConnected(node.id, "yes") ? "Yes - Already connected" : "Yes - Profile viewed"}
                  onMouseDown={(e) => {
                    e.stopPropagation();
                    onConnectionStart(node.id, "yes");
                  }}
                />
              </div>
              
              {/* No Thread */}
              <div className="flex items-center space-x-0">
                <div className={`w-8 h-0.5 ${
                  isConnectionPointConnected(node.id, "no") ? 'bg-red-500' : 'bg-yellow-400'
                }`}></div>
                <div className={`w-16 h-6 border rounded-full flex items-center justify-center ${
                  isConnectionPointConnected(node.id, "no") 
                    ? 'bg-red-100 border-red-300' 
                    : 'bg-yellow-100 border-yellow-300'
                }`}>
                  <span className={`text-xs font-medium ${
                    isConnectionPointConnected(node.id, "no") ? 'text-red-700' : 'text-yellow-700'
                  }`}>No</span>
                </div>
                <div
                  className={`w-4 h-4 rounded-full border-2 border-white cursor-crosshair z-20 shadow-sm ${
                    isConnectionPointConnected(node.id, "no")
                      ? 'bg-red-600'
                      : 'bg-yellow-400'
                  }`}
                  title={isConnectionPointConnected(node.id, "no") ? "No - Already connected" : "No - Profile not viewed"}
                  onMouseDown={(e) => {
                    e.stopPropagation();
                    onConnectionStart(node.id, "no");
                  }}
                />
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};
