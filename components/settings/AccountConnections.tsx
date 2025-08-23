"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useUserConnectedAccounts } from "@/src/features/campaigns/hooks"

import { 
  Mail, 
  MessageSquare, 
  Smartphone, 
  Plus, 
  Loader2
} from "lucide-react"
import { toast } from "sonner"
import { Pill } from "@/components/ui/pill"
import EmailAccounts from "../modals/emailAccounts"

// Mock data for connected accounts
const mockConnectedAccounts = {
  email: ["john@company.com", "sales@company.com"],
  sms: ["+1-555-0123"],
  linkedin: ["john-doe-company"]
}

export function AccountConnections() {
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false)
  const [isSmsModalOpen, setIsSmsModalOpen] = useState(false)
  const [isLinkedinModalOpen, setIsLinkedinModalOpen] = useState(false)

  const { data: connectedAccounts, isLoading: isLoadingAccounts, refetch: refetchConnectedAccounts, error: accountsError } = useUserConnectedAccounts()

  const handleRemoveAccount = (type: 'email' | 'sms' | 'linkedin', account: string) => {
    toast.success(`${account} removed successfully`)
  }

  return (
    <div className="space-y-6">
      {/* Email Accounts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 justify-between">
            <div className="flex items-center gap-2">
              <Mail className="h-5 w-5 text-blue-600" />
              Email Accounts
            </div>
            <Button 
            onClick={() => setIsEmailModalOpen(true)}
            className="w-full sm:w-auto"
          >
            <Plus className="h-4 w-4" />
            Connect Accounts
          </Button>
          </CardTitle>
          <CardDescription>
            Connect your email accounts for automated outreach campaigns
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          { connectedAccounts && connectedAccounts?.data?.connectedAccounts.email.length > 0 && (
            <div className="space-y-3">
              <div className="text-sm font-medium text-gray-700">Connected Accounts:</div>
              <div className="flex flex-wrap gap-2">
                {connectedAccounts?.data?.connectedAccounts.email.map((account) => (
                  <Pill
                    key={account}
                    variant="email"
                    onRemove={() => handleRemoveAccount('email', account)}
                  >
                    {account}
                  </Pill>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* SMS Accounts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Smartphone className="h-5 w-5 text-green-600" />
              SMS Accounts
            </div>
            <Button 
            onClick={() => setIsSmsModalOpen(true)}
            className="w-full sm:w-auto"
          >
            <Plus className="h-4 w-4" />
            Connect (Coming Soon)
          </Button>
          </CardTitle>
          <CardDescription>
            Connect your SMS accounts for text message campaigns
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {connectedAccounts && connectedAccounts?.data?.connectedAccounts.sms.length > 0 && (
            <div className="space-y-3">
              <div className="text-sm font-medium text-gray-700">Connected Accounts:</div>
              <div className="flex flex-wrap gap-2">
                {connectedAccounts?.data?.connectedAccounts.sms.map((account) => (
                  <Pill
                    key={account}
                    variant="sms"
                    onRemove={() => handleRemoveAccount('sms', account)}
                  >
                    {account}
                  </Pill>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* LinkedIn Accounts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-blue-700" />
              LinkedIn Accounts
            </div>
            <Button 
            onClick={() => setIsLinkedinModalOpen(true)}
            className="w-full sm:w-auto"
          >
            <Plus className="h-4 w-4" />
            Connect (Coming Soon)
          </Button>
          </CardTitle>
          <CardDescription>
            Connect your LinkedIn accounts for social media outreach
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {connectedAccounts && connectedAccounts?.data?.connectedAccounts.linkedin.length > 0 && (
            <div className="space-y-3">
              <div className="text-sm font-medium text-gray-700">Connected Accounts:</div>
              <div className="flex flex-wrap gap-2">
                {connectedAccounts?.data?.connectedAccounts.linkedin.map((account) => (
                  <Pill
                    key={account}
                    variant="linkedin"
                    onRemove={() => handleRemoveAccount('linkedin', account)}
                  >
                    {account}
                  </Pill>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Email CSV Upload Modal */}
      <EmailAccounts
        isEmailModalOpen={isEmailModalOpen}
        setIsEmailModalOpen={setIsEmailModalOpen}
      />

      {/* SMS Modal (Placeholder) */}
      <Dialog open={isSmsModalOpen} onOpenChange={setIsSmsModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>SMS Account Connection</DialogTitle>
          </DialogHeader>
          <div className="text-center py-8">
            <Smartphone className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">SMS account connection will be available soon!</p>
          </div>
        </DialogContent>
      </Dialog>

      {/* LinkedIn Modal (Placeholder) */}
      <Dialog open={isLinkedinModalOpen} onOpenChange={setIsLinkedinModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>LinkedIn Account Connection</DialogTitle>
          </DialogHeader>
          <div className="text-center py-8">
            <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">LinkedIn account connection will be available soon!</p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
