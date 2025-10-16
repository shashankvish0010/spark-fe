import React from 'react';
import { Connection } from '@/types/campaign';

interface ConnectionThreadProps {
  connection: Connection;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  midX: number;
  midY: number;
  onConnectionClick: (connection: Connection) => void;
  onDelayClick: (connection: Connection) => void;
}

export const ConnectionThread: React.FC<ConnectionThreadProps> = ({
  connection,
  startX,
  startY,
  endX,
  endY,
  midX,
  midY,
  onConnectionClick,
  onDelayClick,
}) => {
  // Smart delay circle positioning
  // Handle straight lines and curves differently
  
  // Check if this is a straight line (same Y coordinate)
  const isStraightLine = startY === endY;
  
  let delayX, delayY;
  
  if (isStraightLine) {
    // For straight lines: center with spacing protection
    delayX = (startX + endX) / 2;
    delayY = (startY + endY) / 2;
    
    // Ensure minimum spacing from nodes to prevent overlap
    const minSpacing = 20; // Minimum pixels from node edges
    
    // If the center is too close to the end node, move it towards the start
    const endNodeLeftEdge = endX - 75; // endX is node center + 75, so left edge is endX - 75
    if (delayX > endNodeLeftEdge - minSpacing) {
      delayX = endNodeLeftEdge - minSpacing;
    }
    
    // If the center is too close to the start node, move it towards the end
    const startNodeRightEdge = startX; // startX is already the right edge of start node
    if (delayX < startNodeRightEdge + minSpacing) {
      delayX = startNodeRightEdge + minSpacing;
    }
  } else {
    // For curved lines: use the corner of the L-shape (midX, midY)
    // This keeps the circle on the actual thread path
    delayX = midX;
    delayY = midY;
  }
  
  // Calculate straight-line distance for visibility threshold
  const straightLineDistance = Math.sqrt(Math.pow(endX - startX, 2) + Math.pow(endY - startY, 2));
  const showDelay = connection.delay && connection.delay > 0 && straightLineDistance > 50;
  
  // Debug logging to verify positioning
  if (showDelay) {
    console.log('Smart Delay Circle Positioning:', {
      connectionId: connection.id,
      start: { x: startX, y: startY },
      end: { x: endX, y: endY },
      isStraightLine,
      finalPosition: { x: delayX, y: delayY },
      straightLineCenter: { x: (startX + endX) / 2, y: (startY + endY) / 2 },
      curveCorner: { x: midX, y: midY }
    });
  }

  return (
    <g key={connection.id}>
      {/* Main connection path */}
      <path
        d={`M ${startX} ${startY} Q ${midX} ${startY} ${midX} ${midY} Q ${midX} ${endY} ${endX} ${endY}`}
        stroke="#cbd5e1"
        strokeWidth="3"
        fill="none"
        className="hover:stroke-blue-400 cursor-pointer transition-colors duration-200"
        onClick={() => onConnectionClick(connection)}
      />
      
      {/* Arrow head */}
      <polygon
        points={`${endX - 8},${endY - 4} ${endX},${endY} ${endX - 8},${endY + 4}`}
        fill="#cbd5e1"
        className="hover:fill-blue-400 transition-colors duration-200"
      />
      
      {/* Delay circle and text */}
      {showDelay && (
        <g>
          {/* Outer glow circle */}
          <circle
            cx={delayX}
            cy={delayY}
            r="18"
            fill="rgba(245, 158, 11, 0.2)"
            stroke="none"
          />
          
          {/* Background circle for better visibility */}
          <circle
            cx={delayX}
            cy={delayY}
            r="16"
            fill="rgba(245, 158, 11, 0.1)"
            stroke="none"
          />
          
          {/* Main delay circle */}
          <circle
            cx={delayX}
            cy={delayY}
            r="14"
            fill="white"
            stroke="#f59e0b"
            strokeWidth="3"
            className="cursor-pointer hover:stroke-yellow-600 hover:fill-yellow-50 transition-colors"
            onClick={(e) => {
              e.stopPropagation();
              onDelayClick(connection);
            }}
          />
          
          {/* Delay text */}
          <text
            x={delayX}
            y={delayY + 5}
            textAnchor="middle"
            className="text-sm font-bold fill-yellow-600 pointer-events-none select-none"
          >
            {connection.delay}
            {connection.delayUnit?.charAt(0)}
          </text>
        </g>
      )}
    </g>
  );
};
