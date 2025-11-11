"use client"

import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react"

interface StepNavigationProps {
  onPrevious?: () => void
  onNext?: () => void
  disablePrevious?: boolean
  disableNext?: boolean
  loadingNext?: boolean
  nextLabel?: string
  previousLabel?: string
  showPrevious?: boolean
  showNext?: boolean
}

export function StepNavigation({
  onPrevious,
  onNext,
  disablePrevious = false,
  disableNext = false,
  loadingNext = false,
  nextLabel = "Next Step",
  previousLabel = "Previous",
  showPrevious = true,
  showNext = true
}: StepNavigationProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.4 }}
      className="flex items-center justify-between pt-8"
    >
      {showPrevious ? (
        <Button
          onClick={onPrevious}
          disabled={disablePrevious}
          variant="outline"
          size="lg"
          className="rounded-xl border-2 hover:border-gray-400 transition-all"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          {previousLabel}
        </Button>
      ) : (
        <div />
      )}

      {showNext && (
        <Button
          onClick={onNext}
          disabled={disableNext || loadingNext}
          size="lg"
        >
          {loadingNext ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Processing...
            </>
          ) : (
            <>
              {nextLabel}
              <ArrowRight className="h-4 w-4 ml-2" />
            </>
          )}
        </Button>
      )}
    </motion.div>
  )
}

