"use client"

import React, { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2, Mail, CheckCircle, XCircle } from "lucide-react"
import { useCheckLinkedInRegistry } from "@/src/features/linkedin/hooks"

interface LinkedInEmailVerificationModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: (email: string) => void
}

export function LinkedInEmailVerificationModal({
  isOpen,
  onClose,
  onSuccess
}: LinkedInEmailVerificationModalProps) {
  const [email, setEmail] = useState("")
  const [emailError, setEmailError] = useState("")
  const [isValidating, setIsValidating] = useState(false)
  
  const checkRegistry = useCheckLinkedInRegistry()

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

  const handleVerify = async () => {
    // Validate email format
    if (!email.trim()) {
      setEmailError("Email is required")
      return
    }
    
    if (!validateEmail(email)) {
      setEmailError("Please enter a valid email address")
      return
    }

    setIsValidating(true)
    setEmailError("")

    try {
      const result = await checkRegistry.mutateAsync(email)
      
      if (result.success) {
        onSuccess(email)
        onClose()
      } else {
        setEmailError(result.message || "Email verification failed")
      }
    } catch (error) {
      // Error handling is done in the hook
      console.error("Email verification error:", error)
    } finally {
      setIsValidating(false)
    }
  }

  const handleClose = () => {
    if (!isValidating) {
      setEmail("")
      setEmailError("")
      onClose()
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !isValidating && email.trim() && validateEmail(email)) {
      handleVerify()
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5 text-blue-600" />
            Verify LinkedIn Email
          </DialogTitle>
          <DialogDescription>
            Please enter your LinkedIn email address to verify your account before connecting.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <div className="relative">
              <Input
                id="email"
                type="email"
                placeholder="Enter your LinkedIn email"
                value={email}
                onChange={handleEmailChange}
                onKeyPress={handleKeyPress}
                disabled={isValidating}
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
            disabled={isValidating}
          >
            Cancel
          </Button>
          <Button
            onClick={handleVerify}
            disabled={isValidating || !email.trim() || !validateEmail(email)}
            className="min-w-[100px]"
          >
            {isValidating ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Verifying...
              </>
            ) : (
              "Verify Email"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
