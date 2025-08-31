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

interface DeleteCampaignDialogProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  campaignName: string
}

export function DeleteCampaignDialog({ isOpen, onClose, onConfirm, campaignName }: DeleteCampaignDialogProps) {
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
            Delete Campaign
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
