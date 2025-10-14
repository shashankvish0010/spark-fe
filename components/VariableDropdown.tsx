"use client"

import React, { useState, useEffect, useMemo, useRef } from 'react'
import { Search, Loader2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Pill } from '@/components/ui/pill'
import { cn } from '@/lib/utils'

interface VariableDropdownProps {
  options: string[]
  isOpen: boolean
  position: { x: number; y: number }
  onSelect: (value: string) => void
  onClose: () => void
  isLoading?: boolean
  emptyMessage?: string
}

export function VariableDropdown({
  options,
  isOpen,
  position,
  onSelect,
  onClose,
  isLoading = false,
  emptyMessage = "No variables found"
}: VariableDropdownProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)

  // Filter options based on search query
  const filteredOptions = useMemo(() => {
    if (!searchQuery.trim()) return options
    
    return options.filter(option =>
      option.toLowerCase().includes(searchQuery.toLowerCase())
    )
  }, [options, searchQuery])

  // Reset search and selection when dropdown opens/closes
  useEffect(() => {
    if (isOpen) {
      setSearchQuery('')
      setSelectedIndex(0)
      // Focus search input when dropdown opens
      setTimeout(() => {
        searchInputRef.current?.focus()
      }, 100)
    }
  }, [isOpen])

  // Handle click outside to close
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen, onClose])

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) return

    switch (e.key) {
      case 'Escape':
        onClose()
        break
      case 'Enter':
        e.preventDefault()
        if (filteredOptions.length > 0) {
          onSelect(filteredOptions[selectedIndex])
        }
        break
      case 'ArrowDown':
        e.preventDefault()
        setSelectedIndex(prev => 
          prev < filteredOptions.length - 1 ? prev + 1 : 0
        )
        break
      case 'ArrowUp':
        e.preventDefault()
        setSelectedIndex(prev => 
          prev > 0 ? prev - 1 : filteredOptions.length - 1
        )
        break
    }
  }

  // Update selected index when filtered options change
  useEffect(() => {
    if (selectedIndex >= filteredOptions.length) {
      setSelectedIndex(Math.max(0, filteredOptions.length - 1))
    }
  }, [filteredOptions.length, selectedIndex])

  if (!isOpen) return null

  return (
    <div
      ref={dropdownRef}
      className="fixed z-50 animate-in fade-in-0 zoom-in-95 duration-200"
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
      }}
      onKeyDown={handleKeyDown}
    >
      <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-3 w-[280px] max-h-[300px]">
        {/* Search Input */}
        <div className="mb-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              ref={searchInputRef}
              placeholder="Search variables..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-8 text-sm"
            />
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-4">
            <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
            <span className="ml-2 text-sm text-gray-500">Loading variables...</span>
          </div>
        )}

        {/* Pills Container */}
        {!isLoading && (
          <div className="max-h-[200px] min-h-[200px] p-1 overflow-y-auto">
            {filteredOptions.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {filteredOptions.map((option, index) => (
                  <Pill
                    key={option}
                    variant="default"
                    className={cn(
                      "cursor-pointer bg-blue-50 text-blue-700 transition-all duration-150 hover:scale-105 hover:shadow-md",
                      index === selectedIndex && "ring-1x ring-blue-500 ring-offset-1"
                    )}
                    onClick={() => onSelect(option)}
                  >
                    {option}
                  </Pill>
                ))}
              </div>
            ) : (
              <div className="text-center text-sm text-gray-400 py-4">
                {searchQuery ? emptyMessage : "No variables available"}
              </div>
            )}
          </div>
        )}

        {/* Footer with hint */}
        {!isLoading && filteredOptions.length > 0 && (
          <div className="mt-2 pt-2 border-t border-gray-100">
            <div className="text-xs text-gray-400 text-center">
              Press Enter to select • Esc to close
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
