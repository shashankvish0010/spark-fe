"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { useUserConnectedAccounts, useDeleteConnectedAccounts } from "@/src/features/campaigns/hooks"
import { useRouter } from "next/navigation"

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
  linkedin: ["john-doe-company"]
}

export function AccountConnections() {
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false)
  const [isLinkedinModalOpen, setIsLinkedinModalOpen] = useState(false)
  const [deletingAccount, setDeletingAccount] = useState<string | null>(null)
  const [accountToDelete, setAccountToDelete] = useState<{type: 'email' | 'sms' | 'linkedin', account: string} | null>(null)
  const router = useRouter()

  const { data: connectedAccounts, isLoading: isLoadingAccounts, refetch: refetchConnectedAccounts, error: accountsError } = useUserConnectedAccounts()
  const deleteConnectedAccounts = useDeleteConnectedAccounts()

  const handleRemoveAccountClick = (type: 'email' | 'sms' | 'linkedin', account: string) => {
    setAccountToDelete({ type, account })
  }

  const handleConfirmDelete = async () => {
    if (!accountToDelete) return
    
    const { type, account } = accountToDelete
    setDeletingAccount(account)
    
    try {
      // Prepare the delete request with only the specific account
      const deleteRequest = {
        email: type === 'email' ? [account] : [],
        sms: type === 'sms' ? [account] : [],
        linkedin: type === 'linkedin' ? [account] : []
      }
      
      await deleteConnectedAccounts.mutateAsync(deleteRequest)
      toast.success(`${ deleteConnectedAccounts.data.success ? deleteConnectedAccounts.data.message : deleteConnectedAccounts.data}`)
      refetchConnectedAccounts()
    } catch (error) {
      // Error handling is done in the hook
      console.error('Failed to delete account:', error)
    } finally {
      setDeletingAccount(null)
      setAccountToDelete(null)
    }
  }

  const handleCancelDelete = () => {
    setAccountToDelete(null)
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
          {isLoadingAccounts ? (
            <div className="flex items-center justify-center py-4">
              <Loader2 className="h-6 w-6 animate-spin" />
              <span className="ml-2 text-sm text-gray-600">Loading accounts...</span>
            </div>
          ) : connectedAccounts && connectedAccounts?.data?.connectedAccounts.email.length > 0 ? (
            <div className="space-y-3">
              <div className="text-sm font-medium text-gray-700">Connected Accounts:</div>
              <div className="flex flex-wrap gap-2">
                {connectedAccounts?.data?.connectedAccounts.email.map((account) => (
                  <Pill
                    key={account}
                    variant="email"
                    onRemove={() => handleRemoveAccountClick('email', account)}
                    disabled={deletingAccount === account || deleteConnectedAccounts.isPending}
                  >
                    {account}
                    {deletingAccount === account && <Loader2 className="h-3 w-3 ml-1 animate-spin" />}
                  </Pill>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-4 text-gray-500 text-sm">
              No email accounts connected yet
            </div>
          )}
        </CardContent>
      </Card>

      {/* SMS Accounts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 justify-between">
            <div className="flex items-center gap-2">
              <Smartphone className="h-5 w-5 text-green-600" />
              SMS Accounts
            </div>
            <Button 
            onClick={() => router.push('/settings/sms-leasing')}
            className="w-full sm:w-auto"
          >
            <Plus className="h-4 w-4" />
            Connect Accounts
          </Button>
          </CardTitle>
          <CardDescription>
            Connect your SMS accounts for text message campaigns
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isLoadingAccounts ? (
            <div className="flex items-center justify-center py-4">
              <Loader2 className="h-6 w-6 animate-spin" />
              <span className="ml-2 text-sm text-gray-600">Loading accounts...</span>
            </div>
          ) : connectedAccounts && connectedAccounts?.data?.connectedAccounts.sms && connectedAccounts?.data?.connectedAccounts.sms.length > 0 ? (
            <div className="space-y-3">
              <div className="text-sm font-medium text-gray-700">Connected Accounts:</div>
              <div className="flex flex-wrap gap-2">
                {connectedAccounts?.data?.connectedAccounts.sms.map((account) => (
                  <Pill
                    key={account}
                    variant="sms"
                    onRemove={() => handleRemoveAccountClick('sms', account)}
                    disabled={deletingAccount === account || deleteConnectedAccounts.isPending}
                  >
                    {account}
                    {deletingAccount === account && <Loader2 className="h-3 w-3 ml-1 animate-spin" />}
                  </Pill>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-4 text-gray-500 text-sm">
              No SMS accounts connected yet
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
            Connect Accounts
          </Button>
          </CardTitle>
          <CardDescription>
            Connect your LinkedIn accounts for social media outreach
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isLoadingAccounts ? (
            <div className="flex items-center justify-center py-4">
              <Loader2 className="h-6 w-6 animate-spin" />
              <span className="ml-2 text-sm text-gray-600">Loading accounts...</span>
            </div>
          ) : connectedAccounts && connectedAccounts?.data?.connectedAccounts.linkedin.length > 0 ? (
            <div className="space-y-3">
              <div className="text-sm font-medium text-gray-700">Connected Accounts:</div>
              <div className="flex flex-wrap gap-2">
                {connectedAccounts?.data?.connectedAccounts.linkedin.map((account) => (
                  <Pill
                    key={account}
                    variant="linkedin"
                    onRemove={() => handleRemoveAccountClick('linkedin', account)}
                    disabled={deletingAccount === account || deleteConnectedAccounts.isPending}
                  >
                    {account}
                    {deletingAccount === account && <Loader2 className="h-3 w-3 ml-1 animate-spin" />}
                  </Pill>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-4 text-gray-500 text-sm">
              No LinkedIn accounts connected yet
            </div>
          )}
        </CardContent>
      </Card>

      {/* Email CSV Upload Modal */}
      <EmailAccounts
        isEmailModalOpen={isEmailModalOpen}
        setIsEmailModalOpen={setIsEmailModalOpen}
      />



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

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!accountToDelete} onOpenChange={handleCancelDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Connected Account</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>{accountToDelete?.account}</strong>? 
              This action cannot be undone. If this account is currently being used by running campaigns, 
              the deletion will be prevented.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleCancelDelete} disabled={!!deletingAccount}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleConfirmDelete} 
              disabled={!!deletingAccount}
              className="bg-red-600 hover:bg-red-700"
            >
              {deletingAccount ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                'Delete Account'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
