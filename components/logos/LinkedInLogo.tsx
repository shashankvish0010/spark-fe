"use client"

import React from 'react'
import { FaLinkedin, FaLinkedinIn } from 'react-icons/fa'
import { SiLinkedin } from 'react-icons/si'
import { cn } from '@/lib/utils'

/**
 * LinkedIn Logo Component Variants
 */
export type LinkedInLogoVariant = 'icon' | 'wordmark' | 'full'

/**
 * Props for the LinkedIn Logo Component
 */
export interface LinkedInLogoProps {
  /**
   * The variant of the LinkedIn logo to display
   * @default 'icon'
   */
  variant?: LinkedInLogoVariant
  
  /**
   * Size of the logo in pixels or CSS units
   * @default 20
   */
  size?: number | string
  
  /**
   * Color of the logo
   * @default 'currentColor'
   */
  color?: string
  
  /**
   * Additional CSS classes to apply
   */
  className?: string
  
  /**
   * Accessibility label for screen readers
   * @default 'LinkedIn'
   */
  'aria-label'?: string
  
  /**
   * Role for accessibility
   * @default 'img'
   */
  role?: string
}

/**
 * LinkedIn Logo Component
 * 
 * A reusable component that provides different LinkedIn logo variants:
 * - icon: Just the LinkedIn "in" icon
 * - wordmark: LinkedIn text logo
 * - full: Icon + wordmark combined
 * 
 * @example
 * ```tsx
 * // Basic usage
 * <LinkedInLogo variant="icon" />
 * 
 * // Custom size and color
 * <LinkedInLogo variant="icon" size={24} color="#0077B5" />
 * 
 * // Full variant with wordmark
 * <LinkedInLogo variant="full" size={32} />
 * ```
 */
export const LinkedInLogo = React.memo<LinkedInLogoProps>(({
  variant = 'icon',
  size = 20,
  color = 'currentColor',
  className,
  'aria-label': ariaLabel = 'LinkedIn',
  role = 'img',
  ...props
}) => {
  const iconStyle = {
    width: typeof size === 'number' ? `${size}px` : size,
    height: typeof size === 'number' ? `${size}px` : size,
    color,
  }

  const renderIcon = () => {
    switch (variant) {
      case 'icon':
        return <FaLinkedinIn style={iconStyle} />
      
      case 'wordmark':
        return <SiLinkedin style={iconStyle} />
      
      case 'full':
        return (
          <div className="flex items-center gap-1" style={{ color }}>
            <FaLinkedinIn 
              style={{ 
                width: typeof size === 'number' ? `${size * 0.6}px` : size,
                height: typeof size === 'number' ? `${size * 0.6}px` : size,
              }} 
            />
            <span 
              className="font-semibold"
              style={{ 
                fontSize: typeof size === 'number' ? `${size * 0.4}px` : size,
                lineHeight: 1,
              }}
            >
              LinkedIn
            </span>
          </div>
        )
      
      default:
        return <FaLinkedinIn style={iconStyle} />
    }
  }

  return (
    <span
      className={cn('inline-flex items-center', className)}
      role={role}
      aria-label={ariaLabel}
      {...props}
    >
      {renderIcon()}
    </span>
  )
})

LinkedInLogo.displayName = 'LinkedInLogo'

/**
 * Default export for convenience
 */
export default LinkedInLogo
