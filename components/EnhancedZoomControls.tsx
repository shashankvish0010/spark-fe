import React from 'react';
import { Button } from '@/components/ui/button';
import { ZoomIn, ZoomOut, RotateCcw, Maximize2, Minus, Plus } from 'lucide-react';

interface EnhancedZoomControlsProps {
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
  onFitToScreen: () => void;
}

export const EnhancedZoomControls: React.FC<EnhancedZoomControlsProps> = ({
  zoom,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  onFitToScreen,
}) => {
  const zoomPercentage = Math.round(zoom * 100);

  return (
    <div className="absolute top-4 right-4 z-50 flex flex-col items-end space-y-2">
      {/* Main zoom controls */}
      <div className="flex items-center space-x-2 bg-white rounded-lg shadow-lg border p-2">
        <Button
          variant="outline"
          size="sm"
          onClick={onZoomOut}
          disabled={zoom <= 0.1}
          className="h-8 w-8 p-0"
          title="Zoom Out"
        >
          <ZoomOut className="h-4 w-4" />
        </Button>
        
        <div className="px-3 py-1 text-sm font-medium min-w-[60px] text-center bg-gray-50 rounded">
          {zoomPercentage}%
        </div>
        
        <Button
          variant="outline"
          size="sm"
          onClick={onZoomIn}
          disabled={zoom >= 5}
          className="h-8 w-8 p-0"
          title="Zoom In"
        >
          <ZoomIn className="h-4 w-4" />
        </Button>
        
        <Button
          variant="outline"
          size="sm"
          onClick={onResetZoom}
          className="h-8 w-8 p-0"
          title="Reset Zoom (100%)"
        >
          <RotateCcw className="h-4 w-4" />
        </Button>
      </div>

      {/* Additional controls */}
      <div className="flex items-center space-x-2 bg-white rounded-lg shadow-lg border p-2">
        <Button
          variant="outline"
          size="sm"
          onClick={onFitToScreen}
          className="h-8 px-3 text-xs"
          title="Fit to Screen"
        >
          <Maximize2 className="h-4 w-4 mr-1" />
          Fit
        </Button>
      </div>

      {/* Zoom presets */}
      <div className="bg-white rounded-lg shadow-lg border p-2">
        <div className="text-xs font-medium text-gray-600 mb-2">Quick Zoom</div>
        <div className="flex flex-col space-y-1">
          {[25, 50, 75, 100, 125, 150, 200].map((percentage) => (
            <Button
              key={percentage}
              variant="ghost"
              size="sm"
              onClick={() => {
                const newZoom = percentage / 100;
                // This would need to be passed as a prop or handled differently
                // For now, we'll just show the presets
              }}
              className={`h-6 px-2 text-xs ${
                zoomPercentage === percentage ? 'bg-blue-100 text-blue-700' : ''
              }`}
            >
              {percentage}%
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
};
