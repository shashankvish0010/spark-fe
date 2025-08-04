"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Loader2, Users, Target, Sparkles } from "lucide-react"

interface ClusteringConfirmationModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => Promise<void>
  onDecline: () => void
  isLoading?: boolean
}

export function ClusteringConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  onDecline,
  isLoading = false
}: ClusteringConfirmationModalProps) {
  const [isProcessing, setIsProcessing] = useState(false)

  console.log('🔍 ClusteringConfirmationModal rendered with isOpen:', isOpen)

  const handleConfirm = async () => {
    setIsProcessing(true)
    try {
      await onConfirm()
    } finally {
      setIsProcessing(false)
    }
  }

  const handleDecline = () => {
    onDecline()
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto backdrop-blur-xl bg-white/95 border-0 shadow-2xl">
        <DialogHeader className="space-y-4">
          <DialogTitle className="flex items-center gap-3 text-xl font-bold text-gray-900">
            <div className="p-2 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600 shadow-lg">
              <Target className="h-6 w-6 text-white" />
            </div>
            Lead Categorization
          </DialogTitle>
          <DialogDescription className="text-left text-base text-gray-600 leading-relaxed">
            Would you like to categorize your leads into different tiers based on their fit with your ideal customer profile?
          </DialogDescription>
        </DialogHeader>
        
                  <div className="space-y-6 py-4">
            <div className="gradient-card p-6 rounded-xl border border-yellow-200/50 shadow-lg w-full">
              <div className="flex flex-col items-start gap-4 w-full">
                <div className="flex items-center gap-2 w-full">
                  <div className="p-2 rounded-full bg-blue-100 shadow-sm">
                    <Users className="h-6 w-6 text-blue-600" />
                  </div>
                  <h4 className="font-semibold text-gray-900 text-lg">Tier-based Categorization</h4>
                </div>
                <div className="space-y-4 w-full">
                  <div className="space-y-3 w-full">
                    <div className="flex items-center w-full gap-3 p-3 rounded-lg bg-green-50 border border-green-200">
                      <div className="w-4 h-4 bg-green-500 rounded-full shadow-sm flex-shrink-0"></div>
                      <div className="flex-1">
                        <span className="font-medium text-green-900">Tier 1:</span>
                        <span className="text-green-700 ml-1">Perfect fit - High priority leads</span>
                      </div>
                    </div>
                    <div className="flex items-center w-full gap-3 p-3 rounded-lg bg-yellow-50 border border-yellow-200">
                      <div className="w-4 h-4 bg-yellow-500 rounded-full shadow-sm flex-shrink-0"></div>
                      <div className="flex-1">
                        <span className="font-medium text-yellow-900">Tier 2:</span>
                        <span className="text-yellow-700 ml-1">Good fit - Medium priority leads</span>
                      </div>
                    </div>
                    <div className="flex items-center w-full gap-3 p-3 rounded-lg bg-red-50 border border-red-200">
                      <div className="w-4 h-4 bg-red-500 rounded-full shadow-sm flex-shrink-0"></div>
                      <div className="flex-1">
                        <span className="font-medium text-red-900">Tier 3:</span>
                        <span className="text-red-700 ml-1">Basic fit - Lower priority leads</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          
          <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="h-5 w-5 text-yellow-600" />
              <h4 className="font-semibold text-gray-900">Benefits of categorization:</h4>
            </div>
            <ul className="space-y-2 text-gray-700">
              <li className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full"></div>
                <span>Personalized messaging for each tier</span>
              </li>
              <li className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full"></div>
                <span>Better conversion rates</span>
              </li>
            </ul>
          </div>
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-3 pt-6 border-t border-gray-200">
          <Button
            variant="outline"
            onClick={handleDecline}
            disabled={isProcessing || isLoading}
            className="w-full sm:w-auto h-11 px-6 font-medium"
          >
            No, skip categorization
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={isProcessing || isLoading}
            className="w-full sm:w-auto h-11 px-6 font-medium bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white shadow-lg"
          >
            {isProcessing || isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Enabling...
              </>
            ) : (
              <>
                <Target className="mr-2 h-4 w-4" />
                Yes, enable categorization
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
} 