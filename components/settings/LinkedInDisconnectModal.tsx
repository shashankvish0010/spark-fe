"use client"

import React, { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Loader2, Trash2, Mail, AlertTriangle, CheckCircle, XCircle } from "lucide-react"
import { LinkedInAccount } from "@/src/features/campaigns/calls"

interface LinkedInDisconnectModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: (accountId: string, email: string) => void
  account: LinkedInAccount
  isDisconnecting?: boolean
}

export function LinkedInDisconnectModal({
  isOpen,
  onClose,
  onConfirm,
  account,
  isDisconnecting = false
}: LinkedInDisconnectModalProps) {
  const [email, setEmail] = useState("")
  const [emailError, setEmailError] = useState("")
  const [isValidating, setIsValidating] = useState(false)

  const fullName = account.firstName && account.lastName 
    ? `${account.firstName} ${account.lastName}`
    : account.firstName || account.lastName || 'LinkedIn User'

  const initials = account.firstName && account.lastName
    ? `${account.firstName[0]}${account.lastName[0]}`
    : account.firstName?.[0] || account.lastName?.[0] || 'LU'

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setEmail(value)
    
    // Clear error when user starts typing
    if (emailError) {
      setEmailError("")
    }
  }

  const handleConfirm = () => {
    // Validate email format
    if (!email.trim()) {
      setEmailError("Email is required")
      return
    }
    
    if (!validateEmail(email)) {
      setEmailError("Please enter a valid email address")
      return
    }

    onConfirm(account.accountId, email)
  }

  const handleClose = () => {
    if (!isDisconnecting) {
      setEmail("")
      setEmailError("")
      onClose()
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !isDisconnecting && email.trim() && validateEmail(email)) {
      handleConfirm()
    }
  }

  const isFormValid = email.trim() && validateEmail(email) && !emailError

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-red-600">
            <Trash2 className="h-5 w-5" />
            Disconnect LinkedIn Account
          </DialogTitle>
          <DialogDescription>
            This action will permanently disconnect the LinkedIn account. Please confirm by entering the account email.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Account Information */}
          <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
            <Avatar className="h-12 w-12">
              <AvatarImage 
                src={account.profilePictureUrl} 
                alt={fullName}
                className="object-cover"
              />
              <AvatarFallback className="bg-gradient-to-br from-gray-100 to-gray-200 text-gray-700 font-semibold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-900 truncate">
                {fullName}
              </h3>
              <div className="flex items-center gap-2 mt-1">
                <Badge 
                  variant={account.isActive ? "default" : "secondary"}
                  className={`text-xs ${
                    account.isActive 
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200" 
                      : "bg-gray-50 text-gray-600 border-gray-200"
                  }`}
                >
                  {account.isActive ? "Active" : "Inactive"}
                </Badge>
                {account.premium && (
                  <Badge variant="secondary" className="bg-amber-50 text-amber-700 border-amber-200 text-xs">
                    Premium
                  </Badge>
                )}
              </div>
            </div>
          </div>

          {/* Warning Message */}
          <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
            <AlertTriangle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-red-800">
              <p className="font-medium mb-1">Warning: This action cannot be undone</p>
              <p>
                Disconnecting this LinkedIn account will remove it from all active campaigns. 
                If this account is currently being used by running campaigns, the disconnection will be prevented.
              </p>
            </div>
          </div>

          {/* Email Confirmation */}
          <div className="space-y-2">
            <Label htmlFor="confirm-email" className="text-sm font-medium">
              Confirm Account Email
            </Label>
            <div className="relative">
              <Input
                id="confirm-email"
                type="email"
                placeholder="Enter the account email to confirm"
                value={email}
                onChange={handleEmailChange}
                onKeyPress={handleKeyPress}
                disabled={isDisconnecting}
                className={`pr-10 ${emailError ? "border-red-500 focus:border-red-500" : ""}`}
                aria-describedby={emailError ? "email-error" : undefined}
              />
              {email && !emailError && validateEmail(email) && (
                <CheckCircle className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-green-500" />
              )}
              {emailError && (
                <XCircle className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-red-500" />
              )}
            </div>
            {emailError && (
              <p id="email-error" className="text-sm text-red-600 flex items-center gap-1">
                <XCircle className="h-3 w-3" />
                {emailError}
              </p>
            )}
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={isDisconnecting}
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleConfirm}
            disabled={!isFormValid || isDisconnecting}
            className="min-w-[120px]"
          >
            {isDisconnecting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Disconnecting...
              </>
            ) : (
              <>
                <Trash2 className="h-4 w-4 mr-2" />
                Disconnect Account
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
