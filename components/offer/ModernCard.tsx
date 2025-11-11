"use client"

import { ReactNode } from "react"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

interface ModernCardProps {
  children: ReactNode
  className?: string
  hover?: boolean
  gradient?: boolean
}

export function ModernCard({ 
  children, 
  className,
  hover = false,
  gradient = false
}: ModernCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={hover ? { y: -4 } : undefined}
      transition={{ duration: 0.3 }}
      className={cn(
        "relative rounded-2xl border-2 transition-all duration-300",
        gradient 
          ? "bg-gradient-to-br from-white to-gray-50 border-gray-200 shadow-lg hover:shadow-xl"
          : "bg-white border-gray-200 shadow-md hover:shadow-lg",
        className
      )}
    >
      {children}
    </motion.div>
  )
}

