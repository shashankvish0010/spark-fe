"use client"

import * as React from "react"
import * as ProgressPrimitive from "@radix-ui/react-progress"
import { cn } from "@/lib/utils"

interface ProgressProps extends React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Root> {
  value?: number
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info'
  size?: 'sm' | 'md' | 'lg'
  showAnimation?: boolean
  showLabel?: boolean
  label?: string
  showPercentage?: boolean
}

const Progress = React.forwardRef<
  React.ElementRef<typeof ProgressPrimitive.Root>,
  ProgressProps
>(({ 
  className, 
  value = 0, 
  variant = 'default',
  size = 'md',
  showAnimation = true,
  showLabel = false,
  label,
  showPercentage = false,
  ...props 
}, ref) => {
  const progressValue = Math.min(Math.max(value || 0, 0), 100)
  const isComplete = progressValue >= 100

  const getVariantStyles = () => {
    switch (variant) {
      case 'success':
        return {
          bg: 'bg-green-100',
          indicator: 'bg-gradient-to-r from-green-400 to-green-600',
          text: 'text-green-700'
        }
      case 'warning':
        return {
          bg: 'bg-yellow-100',
          indicator: 'bg-gradient-to-r from-yellow-400 to-orange-500',
          text: 'text-yellow-700'
        }
      case 'error':
        return {
          bg: 'bg-red-100',
          indicator: 'bg-gradient-to-r from-red-400 to-red-600',
          text: 'text-red-700'
        }
      case 'info':
        return {
          bg: 'bg-blue-100',
          indicator: 'bg-gradient-to-r from-blue-400 to-blue-600',
          text: 'text-blue-700'
        }
      default:
        return {
          bg: 'bg-gray-100',
          indicator: 'bg-gradient-to-r from-emerald-400 to-emerald-600',
          text: 'text-gray-700'
        }
    }
  }

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return {
          height: 'h-2',
          text: 'text-xs'
        }
      case 'lg':
        return {
          height: 'h-6',
          text: 'text-sm'
        }
      default:
        return {
          height: 'h-3',
          text: 'text-sm'
        }
    }
  }

  const variantStyles = getVariantStyles()
  const sizeStyles = getSizeStyles()

  return (
    <div className="w-full space-y-2">
      {/* Label and Percentage */}
      {(showLabel || showPercentage) && (
        <div className="flex items-center justify-between">
          {showLabel && (
            <span className={cn("font-medium", variantStyles.text, sizeStyles.text)}>
              {label || 'Progress'}
            </span>
          )}
          {showPercentage && (
            <span className={cn("font-medium", variantStyles.text, sizeStyles.text)}>
              {progressValue.toFixed(1)}%
            </span>
          )}
        </div>
      )}

      {/* Progress Bar */}
      <ProgressPrimitive.Root
        ref={ref}
        className={cn(
          "relative w-full overflow-hidden rounded-full transition-all duration-300",
          variantStyles.bg,
          sizeStyles.height,
          className
        )}
        {...props}
      >
        <ProgressPrimitive.Indicator
          className={cn(
            "h-full w-full flex-1 transition-all duration-500 ease-out relative",
            variantStyles.indicator,
            showAnimation && !isComplete && "animate-pulse"
          )}
          style={{ 
            transform: `translateX(-${100 - progressValue}%)`,
          }}
        >
          {/* Wavy Animation Overlay */}
          {showAnimation && !isComplete && progressValue > 0 && (
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
              <div 
                className="absolute inset-0 opacity-30"
                style={{
                  background: `linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.4) 50%, transparent 100%)`,
                  animation: 'shimmer 2s infinite',
                }}
              />
            </div>
          )}
          
          {/* Completion Sparkle Effect */}
          {isComplete && (
            <div className="absolute inset-0">
              <div className="absolute inset-0 bg-white/30 animate-ping rounded-full"></div>
              <div className="absolute inset-0 bg-white/20 animate-pulse rounded-full"></div>
            </div>
          )}
        </ProgressPrimitive.Indicator>
      </ProgressPrimitive.Root>

      {/* Custom CSS for shimmer animation */}
      <style jsx>{`
        @keyframes shimmer {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }
      `}</style>
    </div>
  )
})

Progress.displayName = ProgressPrimitive.Root.displayName

export { Progress }
