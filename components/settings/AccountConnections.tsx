"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { useUserConnectedAccounts, useDeleteConnectedAccounts } from "@/src/features/campaigns/hooks"
import { useLinkedInConnect, useDisconnectLinkedIn, useCheckLinkedInRegistry, useFetchLinkedInProfile } from "@/src/features/linkedin"
import { useConnectedAccountsByUserId } from "@/src/features/user-accounts"
import { LinkedInAccountCard } from "./LinkedInAccountCard"
import { LinkedInEmailVerificationModal } from "./LinkedInEmailVerificationModal"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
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
import { LinkedInAccount } from "@/src/features/campaigns/calls"
import { FaLinkedinIn } from "react-icons/fa"
import { LinkedInLogo } from "../logos/LinkedInLogo"

// Mock data for connected accounts
const mockConnectedAccounts = {
  email: ["john@company.com", "sales@company.com"],
  linkedin: ["john-doe-company"]
}

export function AccountConnections() {
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false)
  const [isEmailVerificationOpen, setIsEmailVerificationOpen] = useState(false)
  const [verifiedEmail, setVerifiedEmail] = useState<string | null>(null)
  const [deletingAccount, setDeletingAccount] = useState<string | null>(null)
  const [accountToDelete, setAccountToDelete] = useState<{type: 'email' | 'sms' | 'linkedin', account: string} | null>(null)
  const router = useRouter()

  // Get user ID from localStorage or context (you may need to adjust this based on your auth setup)
  const [userId, setUserId] = useState<string | null>(null)
  
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const user = localStorage.getItem('user')
      if (user) {
        try {
          const userData = JSON.parse(user)
          setUserId(userData.id || userData.userId)
        } catch (error) {
          console.error('Error parsing user data:', error)
        }
      }
    }
  }, [])

  const { data: connectedAccounts, isLoading: isLoadingAccounts, refetch: refetchConnectedAccounts, error: accountsError } = useUserConnectedAccounts()
  const deleteConnectedAccounts = useDeleteConnectedAccounts()
  const { triggerConnect, isConnecting } = useLinkedInConnect()
  const disconnectLinkedIn = useDisconnectLinkedIn()
  const fetchLinkedInProfile = useFetchLinkedInProfile()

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

  const handleLinkedInConnect = () => {
    setIsEmailVerificationOpen(true)
  }

  const handleEmailVerificationSuccess = (email: string) => {
    setVerifiedEmail(email)
    setIsEmailVerificationOpen(false)
    // Proceed with LinkedIn connection after email verification
    triggerConnect()
  }

  const handleLinkedInDisconnect = async (accountId: string, email: string) => {
    try {
      await disconnectLinkedIn.mutateAsync({ accountId, email })
      refetchConnectedAccounts()
    } catch (error) {
      // Error handling is done in the hook
      console.error('Failed to disconnect LinkedIn account:', error)
    }
  }

  const handleRefreshLinkedInProfile = async (accountId: string) => {
    try {
      await fetchLinkedInProfile.mutateAsync(accountId)
      // Refetch connected accounts to update the account data
      // The hook automatically invalidates queries, but we also refetch to ensure immediate update
      refetchConnectedAccounts()
      // The refresh icon will automatically disappear if names are no longer "Linkedin" and "User"
    } catch (error) {
      // Error handling is done in the hook
      console.error('Failed to refresh LinkedIn profile:', error)
    }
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
      {/* <Card>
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
 */}


      {/* LinkedIn Accounts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <LinkedInLogo variant="icon" className="h-5 w-5 text-blue-700" />
              LinkedIn Accounts
            </div>
            <Button 
            onClick={handleLinkedInConnect}
            className="w-full sm:w-auto"
            disabled={isConnecting}
          >
            {isConnecting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Connecting...
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                Connect Account
              </>
            )}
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
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {connectedAccounts?.data?.connectedAccounts.linkedin.map((account: LinkedInAccount) => (
                  <LinkedInAccountCard
                    key={account.id}
                    account={account}
                    onDisconnect={(accountId, email?: string) => handleLinkedInDisconnect(accountId, email || '')}
                    isDisconnecting={disconnectLinkedIn.isPending}
                    showDisconnectButton={true}
                    onRefreshProfile={handleRefreshLinkedInProfile}
                    isRefreshingProfile={fetchLinkedInProfile.isPending}
                  />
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

      {/* LinkedIn Email Verification Modal */}
      <LinkedInEmailVerificationModal
        isOpen={isEmailVerificationOpen}
        onClose={() => setIsEmailVerificationOpen(false)}
        onSuccess={handleEmailVerificationSuccess}
      />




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