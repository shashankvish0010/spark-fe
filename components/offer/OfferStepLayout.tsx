"use client"

import { ReactNode } from "react"
import { motion } from "framer-motion"
import Link from "next/link"
import { ArrowLeft, CheckCircle2, Circle, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface Step {
  id: string
  label: string
  icon: React.ElementType
  status: 'completed' | 'current' | 'upcoming'
}

interface OfferStepLayoutProps {
  children: ReactNode
  steps: Step[]
  currentStep: number
  title: string
  description: string
  backHref?: string
  backLabel?: string
  disableBack?: boolean
  showProgress?: boolean
}

export function OfferStepLayout({
  children,
  steps,
  currentStep,
  title,
  description,
  backHref = "/campaigns/offer",
  backLabel = "Back to Offers",
  disableBack = false,
  showProgress = true
}: OfferStepLayoutProps) {
  const progressPercentage = ((currentStep + 1) / steps.length) * 100

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-white to-primary/5">
      <div className="max-w-7xl p-4">
        {/* Header with back button */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mb-8"
        >
          {disableBack ? (
            <div className="flex items-center text-sm text-gray-400 mb-6 cursor-not-allowed">
              <ArrowLeft className="h-4 w-4 mr-2" />
              {backLabel}
            </div>
          ) : (
            <Link 
              href={backHref} 
              className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 transition-colors group mb-6"
            >
              <ArrowLeft className="h-4 w-4 mr-2 transition-transform group-hover:-translate-x-1" />
              {backLabel}
            </Link>
          )}

          {/* Title and Description */}
          <div className="space-y-2">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-900 via-gray-800 to-gray-700 bg-clip-text text-transparent">
              {title}
            </h1>
            <p className="text-lg text-gray-600 max-w-3xl">
              {description}
            </p>
          </div>
        </motion.div>

        {/* Modern Progress Steps */}
        {showProgress && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="mb-12"
          >
            {/* Progress Bar */}
            <div className="relative mb-8">
              <div className="overflow-hidden h-2 text-xs flex rounded-full bg-gray-200">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPercentage}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-primary"
                />
              </div>
              <div className="absolute -top-1 transition-all duration-800 ease-out" 
                   style={{ left: `${progressPercentage}%`, transform: 'translateX(-50%)' }}>
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 0.6, repeat: Infinity, repeatDelay: 2 }}
                  className="w-4 h-4 rounded-full bg-primary shadow-lg"
                />
              </div>
            </div>

            {/* Step Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {steps.map((step, index) => {
                const StepIcon = step.icon
                const isCompleted = step.status === 'completed'
                const isCurrent = step.status === 'current'
                const isUpcoming = step.status === 'upcoming'

                return (
                  <motion.div
                    key={step.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.2 + index * 0.1 }}
                    className={cn(
                      "relative p-6 rounded-2xl border-2 transition-all duration-300",
                      isCompleted && "bg-gradient-to-br from-green-50 to-emerald-50 border-green-200 shadow-sm",
                      isCurrent && "bg-primary/5 border-primary/30 shadow-lg ring-2 ring-primary/20",
                      isUpcoming && "bg-white border-gray-200"
                    )}
                  >
                    <div className="flex items-start gap-4">
                      {/* Step Icon */}
                      <div className={cn(
                        "flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300",
                        isCompleted && "bg-gradient-to-br from-green-500 to-emerald-600 shadow-md",
                        isCurrent && "bg-primary shadow-md",
                        isUpcoming && "bg-gray-100"
                      )}>
                        {isCompleted ? (
                          <CheckCircle2 className="h-6 w-6 text-white" />
                        ) : isCurrent ? (
                          <StepIcon className="h-6 w-6 text-white" />
                        ) : (
                          <Circle className="h-6 w-6 text-gray-400" />
                        )}
                      </div>

                      {/* Step Info */}
                      <div className="flex-1 min-w-0">
                        <p className={cn(
                          "text-xs font-semibold uppercase tracking-wider mb-1",
                          isCompleted && "text-green-700",
                          isCurrent && "text-primary",
                          isUpcoming && "text-gray-400"
                        )}>
                          Step {index + 1}
                        </p>
                        <h3 className={cn(
                          "text-lg font-bold mb-1",
                          isCompleted && "text-green-900",
                          isCurrent && "text-primary",
                          isUpcoming && "text-gray-500"
                        )}>
                          {step.label}
                        </h3>
                        {isCurrent && (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="flex items-center gap-2 text-sm text-primary"
                          >
                            <Loader2 className="h-3 w-3 animate-spin" />
                            <span>In Progress</span>
                          </motion.div>
                        )}
                        {isCompleted && (
                          <span className="text-sm text-green-700">Completed</span>
                        )}
                      </div>
                    </div>

                    {/* Connector Line */}
                    {index < steps.length - 1 && (
                      <div className="hidden md:block absolute top-1/2 -right-4 w-8 h-0.5 bg-gradient-to-r from-gray-300 to-transparent -translate-y-1/2" />
                    )}
                  </motion.div>
                )
              })}
            </div>
          </motion.div>
        )}

        {/* Main Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          {children}
        </motion.div>
      </div>
    </div>
  )
}

