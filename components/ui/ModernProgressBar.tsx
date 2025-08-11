"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { CheckCircle, AlertCircle, Clock, Loader2 } from "lucide-react"

interface ModernProgressBarProps {
  value: number
  max?: number
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info' | 'primary'
  size?: 'sm' | 'md' | 'lg' | 'xl'
  showAnimation?: boolean
  showLabel?: boolean
  label?: string
  showPercentage?: boolean
  showIcon?: boolean
  status?: 'pending' | 'loading' | 'success' | 'error'
  className?: string
  animated?: boolean
  striped?: boolean
  rounded?: boolean
}

export function ModernProgressBar({
  value = 0,
  max = 100,
  variant = 'default',
  size = 'md',
  showAnimation = true,
  showLabel = false,
  label,
  showPercentage = false,
  showIcon = false,
  status,
  className,
  animated = true,
  striped = false,
  rounded = true,
}: ModernProgressBarProps) {
  const progressValue = Math.min(Math.max((value / max) * 100, 0), 100)
  const isComplete = progressValue >= 100
  const isPending = progressValue === 0

  const getVariantStyles = () => {
    switch (variant) {
      case 'success':
        return {
          bg: 'bg-green-50',
          track: 'bg-green-100',
          indicator: 'bg-gradient-to-r from-green-600 via-green-700 to-green-800',
          text: 'text-green-700',
          icon: 'text-green-500'
        }
      case 'warning':
        return {
          bg: 'bg-yellow-50',
          track: 'bg-yellow-100',
          indicator: 'bg-gradient-to-r from-yellow-400 via-orange-400 to-orange-500',
          text: 'text-yellow-700',
          icon: 'text-yellow-500'
        }
      case 'error':
        return {
          bg: 'bg-red-50',
          track: 'bg-red-100',
          indicator: 'bg-gradient-to-r from-red-400 via-red-500 to-red-600',
          text: 'text-red-700',
          icon: 'text-red-500'
        }
      case 'info':
        return {
          bg: 'bg-blue-50',
          track: 'bg-blue-100',
          indicator: 'bg-gradient-to-r from-blue-400 via-blue-500 to-blue-600',
          text: 'text-blue-700',
          icon: 'text-blue-500'
        }
      case 'primary':
        return {
          bg: 'bg-indigo-50',
          track: 'bg-indigo-100',
          indicator: 'bg-gradient-to-r from-indigo-400 via-purple-500 to-purple-600',
          text: 'text-indigo-700',
          icon: 'text-indigo-500'
        }
      default:
        return {
          bg: 'bg-gray-50',
          track: 'bg-gray-200',
          indicator: 'bg-gradient-to-r from-emerald-400 via-emerald-500 to-emerald-600',
          text: 'text-gray-700',
          icon: 'text-emerald-500'
        }
    }
  }

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return {
          height: 'h-2',
          text: 'text-xs',
          icon: 'h-3 w-3'
        }
      case 'lg':
        return {
          height: 'h-4',
          text: 'text-sm',
          icon: 'h-4 w-4'
        }
      case 'xl':
        return {
          height: 'h-6',
          text: 'text-base',
          icon: 'h-5 w-5'
        }
      default:
        return {
          height: 'h-3',
          text: 'text-sm',
          icon: 'h-4 w-4'
        }
    }
  }

  const getStatusIcon = () => {
    if (!showIcon) return null
    
    if (status === 'success' || isComplete) {
      return <CheckCircle className={cn("animate-pulse", getSizeStyles().icon, getVariantStyles().icon)} />
    }
    if (status === 'error') {
      return <AlertCircle className={cn("animate-pulse", getSizeStyles().icon, getVariantStyles().icon)} />
    }
    if (status === 'loading' || (animated && !isComplete && progressValue > 0)) {
      return <Loader2 className={cn("animate-spin", getSizeStyles().icon, getVariantStyles().icon)} />
    }
    if (status === 'pending' || isPending) {
      return <Clock className={cn(getSizeStyles().icon, getVariantStyles().icon)} />
    }
    return null
  }

  const variantStyles = getVariantStyles()
  const sizeStyles = getSizeStyles()

  return (
    <div className={cn("w-full space-y-2", className)}>
      {/* Header with Label, Icon, and Percentage */}
      {(showLabel || showPercentage || showIcon) && (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {getStatusIcon()}
            {showLabel && (
              <span
                className={cn(
                  "font-medium inline-flex items-center px-2 py-0.5 rounded-md bg-white shadow-sm",
                  variantStyles.text,
                  sizeStyles.text
                )}
              >
                {label || 'Progress'}
              </span>
            )}
          </div>
          {showPercentage && (
            <span
              className={cn(
                "font-medium inline-flex items-center px-2 py-0.5 rounded-md bg-white shadow-sm",
                variantStyles.text,
                sizeStyles.text
              )}
            >
              {progressValue.toFixed(1)}%
            </span>
          )}
        </div>
      )}

      {/* Progress Bar Container */}
      <div className={cn(
        "relative overflow-hidden transition-all duration-300",
        variantStyles.track,
        sizeStyles.height,
        rounded ? "rounded-full" : "rounded-md"
      )}>
        {/* Main Progress Indicator */}
        <div
          className={cn(
            "h-full transition-all duration-700 ease-out relative",
            variantStyles.indicator,
            striped && !isComplete && "animate-pulse",
            animated && !isComplete && progressValue > 0 && "animate-pulse"
          )}
          style={{ 
            width: `${progressValue}%`,
            transition: 'width 0.7s cubic-bezier(0.4, 0, 0.2, 1)'
          }}
        >
          {/* Wavy Animation Overlay */}
          {showAnimation && !isComplete && progressValue > 0 && (
            <div className="absolute inset-0 overflow-hidden">
              {/* Shimmer Effect */}
              <div 
                className="absolute inset-0 opacity-40"
                style={{
                  background: `linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.6) 50%, transparent 100%)`,
                  animation: 'shimmer 2s infinite',
                }}
              />
              
              {/* Pulse Overlay */}
              <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
              
              {/* Wave Effect */}
              <div className="absolute inset-0">
                <div 
                  className="absolute inset-0 opacity-30"
                  style={{
                    background: `linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.3) 25%, rgba(255,255,255,0.6) 50%, rgba(255,255,255,0.3) 75%, transparent 100%)`,
                    animation: 'wave 3s ease-in-out infinite',
                  }}
                />
              </div>
            </div>
          )}
          
          {/* Completion Effects */}
          {isComplete && (
            <div className="absolute inset-0">
              {/* Success Pulse */}
              <div className="absolute inset-0 bg-white/40 animate-ping rounded-full"></div>
              <div className="absolute inset-0 bg-white/20 animate-pulse rounded-full"></div>
              
              {/* Enhanced Sparkle Effect */}
              <div className="absolute inset-0">
                {/* Primary Sparkles */}
                <div 
                  className="absolute top-0 left-1/4 w-1.5 h-1.5 bg-white rounded-full animate-ping shadow-lg"
                  style={{ animationDelay: '0s' }}
                />
                <div 
                  className="absolute top-1/2 left-1/2 w-2 h-2 bg-white rounded-full animate-ping shadow-lg"
                  style={{ animationDelay: '0.5s' }}
                />
                <div 
                  className="absolute bottom-0 left-3/4 w-1.5 h-1.5 bg-white rounded-full animate-ping shadow-lg"
                  style={{ animationDelay: '1s' }}
                />
                
                {/* Secondary Sparkles */}
                <div 
                  className="absolute top-1/4 left-0 w-1 h-1 bg-yellow-200 rounded-full animate-ping"
                  style={{ animationDelay: '0.3s' }}
                />
                <div 
                  className="absolute top-3/4 right-0 w-1 h-1 bg-yellow-200 rounded-full animate-ping"
                  style={{ animationDelay: '0.8s' }}
                />
                <div 
                  className="absolute top-1/3 right-1/4 w-1 h-1 bg-blue-200 rounded-full animate-ping"
                  style={{ animationDelay: '1.2s' }}
                />
                <div 
                  className="absolute bottom-1/3 left-1/3 w-1 h-1 bg-pink-200 rounded-full animate-ping"
                  style={{ animationDelay: '1.5s' }}
                />
                
                {/* Floating Sparkles */}
                <div 
                  className="absolute top-1/6 left-1/2 w-0.5 h-0.5 bg-white rounded-full animate-bounce"
                  style={{ animationDelay: '0.2s', animationDuration: '2s' }}
                />
                <div 
                  className="absolute bottom-1/6 right-1/3 w-0.5 h-0.5 bg-white rounded-full animate-bounce"
                  style={{ animationDelay: '0.7s', animationDuration: '2.5s' }}
                />
                
                {/* Custom Sparkle Animations */}
                <div 
                  className="absolute top-1/4 right-1/4 w-1 h-1 bg-white"
                  style={{ 
                    animation: 'sparkle 1.5s ease-in-out infinite',
                    animationDelay: '0.4s',
                    clipPath: 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)'
                  }}
                />
                <div 
                  className="absolute bottom-1/4 left-1/4 w-1 h-1 bg-yellow-300"
                  style={{ 
                    animation: 'sparkle 1.8s ease-in-out infinite',
                    animationDelay: '0.9s',
                    clipPath: 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)'
                  }}
                />
              </div>
              
              {/* Completion Glow */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-pulse"></div>
            </div>
          )}
        </div>

        {/* Striped Pattern */}
        {striped && !isComplete && (
          <div 
            className="absolute inset-0 opacity-20"
            style={{
              background: `repeating-linear-gradient(
                45deg,
                transparent,
                transparent 4px,
                rgba(255,255,255,0.3) 4px,
                rgba(255,255,255,0.3) 8px
              )`,
              animation: 'stripes 1s linear infinite',
            }}
          />
        )}
      </div>

      {/* Custom CSS Animations */}
      <style jsx>{`
        @keyframes shimmer {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }
        
        @keyframes wave {
          0%, 100% {
            transform: translateX(-100%);
          }
          50% {
            transform: translateX(100%);
          }
        }
        
        @keyframes stripes {
          0% {
            background-position: 0 0;
          }
          100% {
            background-position: 8px 0;
          }
        }
        
        @keyframes sparkle {
          0%, 100% {
            transform: scale(0) rotate(0deg);
            opacity: 0;
          }
          50% {
            transform: scale(1) rotate(180deg);
            opacity: 1;
          }
        }
        
        @keyframes completion-glow {
          0%, 100% {
            opacity: 0.3;
          }
          50% {
            opacity: 0.8;
          }
        }
      `}</style>
    </div>
  )
}
