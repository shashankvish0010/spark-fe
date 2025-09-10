"use client"

import React from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Loader2 } from "lucide-react"

interface DeleteCampaignDialogProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  campaignName: string
  isLoading: boolean
}

export function DeleteCampaignDialog({ isOpen, onClose, onConfirm, campaignName, isLoading }: DeleteCampaignDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Delete Campaign</DialogTitle>
          <DialogDescription className="text-gray-600">
            Are you sure you want to delete "{campaignName}"? This action cannot be undone.
            All campaign data, including metrics and lead interactions, will be permanently removed.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} className="rounded-xl">
            Cancel
          </Button>
          <Button variant="destructive" onClick={onConfirm} className="rounded-xl">
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Deleting...
              </>
            ) : (
              'Delete Campaign'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
