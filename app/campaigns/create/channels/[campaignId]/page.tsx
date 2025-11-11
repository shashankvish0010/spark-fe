"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { ArrowLeft, ArrowRight, Loader2, Mail, MessageSquare, Smartphone, CheckCircle, ExternalLink, AlertCircle } from "lucide-react"
import { useUserAvailableAccounts } from "@/features/campaigns"
import { CampaignChannel, useSyncCampaignChannels } from "@/features/campaigns"
import { toast } from "sonner"
import Link from "next/link"
import { Pill } from "@/components/ui/pill"
import { useCampaignCreationStore } from "@/stores/campaign-creation-store"
import { useCampaignNavigation } from "@/hooks/use-campaign-navigation"
import { LinkedInAccount } from "@/src/features/campaigns/calls"
import { LinkedInAccountCard } from "@/components/settings/LinkedInAccountCard"

export default function ChannelsPage() {
  const router = useRouter()
  const params = useParams()
  const [isMounted, setIsMounted] = useState(false)
  
  const campaignId = params.campaignId as string
  
  // Campaign creation store and navigation
  const {
    setCurrentStep,
    markStepCompleted,
    isStepCompleted,
    getStepStatus,
    setFormData: setStepFormData,
    markStepChanged,
  } = useCampaignCreationStore()
  
  const { getProgressPercentage, navigateToNextStep, navigateToPreviousStep, shouldExecuteStepAction } = useCampaignNavigation()
  
  const [selectedChannels, setSelectedChannels] = useState<{
    email: string[]
    linkedin: LinkedInAccount[]
    sms: string[]
  }>({
    email: [],
    linkedin: [],
    sms: []
  })
  
  const [isProcessing, setIsProcessing] = useState(false)
  
  const { data: connectedAccounts, isLoading: isLoadingAccounts, refetch: refetchConnectedAccounts, error: accountsError } = useUserAvailableAccounts()

  // Initialize step in store
  useEffect(() => {
    setCurrentStep('channels')
  }, [setCurrentStep])

  // Load saved data if step is completed
  useEffect(() => {
    if (isStepCompleted('channels')) {
      // Load saved channel data from store if available
      // This will be implemented when we add form data persistence
    }
  }, [isStepCompleted])

  // Auto-connect available accounts when data loads
  useEffect(() => {
    if (connectedAccounts) {
      setSelectedChannels({
        email: connectedAccounts.connectedAccounts.email || [],
        linkedin: connectedAccounts.connectedAccounts.linkedin || [],
        sms: connectedAccounts.connectedAccounts.sms || []
      })
    }
  }, [connectedAccounts])

  // Debug connected accounts data
  useEffect(() => {
    console.log('🔗 Connected accounts data:', connectedAccounts)
  }, [connectedAccounts])
  const syncCampaignChannelsMutation = useSyncCampaignChannels()

  useEffect(() => {
    setIsMounted(true)
  }, [])

  if (!campaignId) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <div className="text-center">
          <h1 className="text-xl font-semibold text-red-600">Invalid Campaign</h1>
          <p className="text-gray-600 mt-2">No campaign ID found. Please start from the beginning.</p>
          <Link href="/campaigns/create" className="mt-4 inline-block">
            <Button>Start Over</Button>
          </Link>
        </div>
      </div>
    )
  }

  const handleConnectChannel = (channel: string) => {
    const channelType = channel as 'email' | 'linkedin' | 'sms'
    const availableAccounts = connectedAccounts?.connectedAccounts?.[channelType] || []
    
    console.log(`🔗 ${channel} available accounts:`, availableAccounts)
    
    if (availableAccounts.length > 0) {
      setSelectedChannels(prev => ({
        ...prev,
        [channelType]: [...new Set([...prev[channelType], ...availableAccounts])]
      }))
      toast.success(`${channel} accounts connected successfully!`)
    } else {
      toast.error(`No ${channel} accounts found. Please connect your ${channel} account first.`)
    }
  }

  const handleRemoveChannelAccount = (channelType: 'email' | 'linkedin' | 'sms', account: string) => {
    setSelectedChannels(prev => ({
      ...prev,
      [channelType]: prev[channelType].filter(acc => acc !== account)
    }))
  }

  const handleRemoveLinkedInAccount = (accountId: string) => {
    console.log('🗑️ Removing LinkedIn account:', accountId)
    console.log('📋 Current selectedChannels.linkedin:', selectedChannels.linkedin)
    setSelectedChannels(prev => ({
      ...prev,
      linkedin: prev.linkedin.filter(acc => {
        console.log('🔍 Comparing:', acc.id, 'with', accountId, 'match:', acc.id !== accountId)
        return acc.id !== accountId
      })
    }))
  }

  const handleNextStep = async () => {
    // If step is already completed and no changes, just navigate
    if (isStepCompleted('channels') && !hasChannelChanges()) {
      console.log('✅ Step completed, navigating to Upload Leads')
      navigateToNextStep()
      return
    }

    const hasSelectedChannels = 
      selectedChannels.email.length > 0 || 
      selectedChannels.linkedin.length > 0 || 
      selectedChannels.sms.length > 0

    if (!hasSelectedChannels) {
      toast.error('Please select at least one channel account')
      return
    }

    setIsProcessing(true)

    try {
      const channels: CampaignChannel[] = []
      if (selectedChannels.email.length > 0) channels.push(CampaignChannel.EMAIL)
      if (selectedChannels.linkedin.length > 0) channels.push(CampaignChannel.LINKEDIN)
      if (selectedChannels.sms.length > 0) channels.push(CampaignChannel.SMS)

      console.log('📤 Saving channel configuration...')

      // Use only syncCampaignChannels - the backend should handle setting connection flags
      await syncCampaignChannelsMutation.mutateAsync({
        id: campaignId,
        data: {
          emails: selectedChannels.email,
          sms: selectedChannels.sms,
          linkedinAccounts: selectedChannels.linkedin.map(acc => acc.accountId),
        }
      })

      console.log('✅ Channel configuration saved successfully')
      
      // Save to store and mark as completed
      setStepFormData('channels', selectedChannels)
      markStepCompleted('channels', { channels: selectedChannels })
      
      toast.success('Channel configuration saved!')
      
      // Navigate to next step
      navigateToNextStep()
    } catch (error) {
      console.error('❌ Error saving channel configuration:', error)
      toast.error('Failed to save channel configuration. Please try again.')
    } finally {
      setIsProcessing(false)
    }
  }

  // Check if channels have changed from saved state
  const hasChannelChanges = () => {
    // For now, always consider as changed if not completed
    // This can be enhanced to compare with saved state
    return !isStepCompleted('channels')
  }

  if (!isMounted) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="w-full max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="mb-6">
        <Link href="/campaigns" className="flex items-center text-sm text-gray-600 hover:text-gray-900 mb-3">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Campaigns
        </Link>
        <h1 className="text-xl font-bold">Connect Your Channels</h1>
        <p className="text-gray-600 text-sm mt-2">
          Step 1 of 4: Connect the channels you want to use for this campaign. 
          Only accounts that are currently available (not in use, not in cooldown, within daily limits) are shown.
        </p>
      </div>

      {/* Progress */}
      <div className="mb-6">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span className="font-medium">Step 2 of 4</span>
          <span className="font-medium">{Math.round(getProgressPercentage())}%</span>
        </div>
        <Progress value={getProgressPercentage()} className="h-2" />
        <div className="flex justify-between mt-3 text-xs text-gray-500">
          <span>Create</span>
          <span>Channels</span>
          <span>Upload</span>
          <span>Config</span>
        </div>
      </div>

      {/* Account Summary */}
      {connectedAccounts && (
        <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
          <h3 className="text-sm font-semibold text-gray-900 mb-3">Account Availability Summary</h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-base font-bold text-blue-600">{connectedAccounts.availableAccounts.email}</div>
              <div className="text-xs text-gray-500 mt-0.5">Email Available</div>
              <div className="text-xs text-gray-400 mt-0.5">Total: {connectedAccounts.totalAccounts.email}</div>
            </div>
            <div className="text-center">
              <div className="text-base font-bold text-blue-700">{connectedAccounts.availableAccounts.linkedin}</div>
              <div className="text-xs text-gray-500 mt-0.5">LinkedIn Available</div>
              <div className="text-xs text-gray-400 mt-0.5">Total: {connectedAccounts.totalAccounts.linkedin}</div>
            </div>
            <div className="text-center">
              <div className="text-base font-bold text-green-600">{connectedAccounts.availableAccounts.sms}</div>
              <div className="text-xs text-gray-500 mt-0.5">SMS Available</div>
              <div className="text-xs text-gray-400 mt-0.5">Total: {connectedAccounts.totalAccounts.sms}</div>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-gray-200">
            <div className="text-xs text-gray-600">
              <strong className="font-semibold">What makes an account "available"?</strong> An account is available when it's not in running campaigns, 
              hasn't exceeded daily limits, isn't in cooldown, and is marked as active.
            </div>
          </div>
        </div>
      )}

      {/* Content */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Label className="text-base font-medium">Connect Your Channels</Label>
            <p className="text-sm text-gray-600">
              Connect the channels you want to use for this campaign. You can use any combination. 
              The system automatically shows only accounts that are currently available for use.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetchConnectedAccounts()}
            disabled={isLoadingAccounts}
          >
            {isLoadingAccounts ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "Refresh Accounts"
            )}
          </Button>
        </div>

        {isLoadingAccounts && (
          <div className="flex items-center justify-center py-4">
            <Loader2 className="h-6 w-6 animate-spin mr-2" />
            <span className="text-sm text-gray-600">Loading connected accounts...</span>
          </div>
        )}

        {!isLoadingAccounts && connectedAccounts && (
          connectedAccounts.availableAccounts.email === 0 && 
          connectedAccounts.availableAccounts.linkedin === 0 && 
          connectedAccounts.availableAccounts.sms === 0
        ) && (
          <div className="flex items-start space-x-2 p-4 bg-red-50 border border-red-200 rounded-lg">
            <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
            <div className="text-sm text-red-800">
              <strong>No Available Accounts:</strong> All your connected accounts are currently in use, in cooldown, or have exceeded daily limits. 
              Please wait for accounts to become available or connect additional accounts.
            </div>
          </div>
        )}

        {accountsError && (
          <div className="flex items-start space-x-2 p-4 bg-red-50 border border-red-200 rounded-lg">
            <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
            <div className="text-sm text-red-800">
              <strong>Error loading accounts:</strong> Failed to load available accounts. Please try refreshing or contact support if the issue persists.
            </div>
          </div>
        )}

        {/* Email Connection */}
        <Card className="border shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-lg bg-blue-50">
                  <Mail className="h-4 w-4 text-blue-600" />
                </div>
                <div>
                  <div className="text-sm font-semibold">Email</div>
                  <div className="text-xs text-gray-500">Connect your email accounts for outreach</div>
                  {connectedAccounts && (
                    <div className="text-xs text-gray-400 mt-0.5">
                      {connectedAccounts.availableAccounts.email} of {connectedAccounts.totalAccounts.email} accounts available
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {selectedChannels.email.length > 0 ? (
                  <div className="flex items-center space-x-2 text-green-600">
                    <CheckCircle className="h-4 w-4" />
                    <span className="text-sm font-medium">{selectedChannels.email.length} connected</span>
                  </div>
                ) : connectedAccounts?.connectedAccounts?.email && connectedAccounts.connectedAccounts.email.length > 0 ? (
                  <div className="flex items-center space-x-2 text-blue-600">
                    <span className="text-sm font-medium">{connectedAccounts.connectedAccounts.email.length} available</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2 text-gray-500">
                    <span className="text-sm">No accounts</span>
                  </div>
                )}
                <Switch 
                  checked={selectedChannels.email.length > 0} 
                  onCheckedChange={(checked) => {
                    if (checked) {
                      // Reconnect all available accounts
                      if (connectedAccounts?.connectedAccounts?.email && connectedAccounts.connectedAccounts.email.length > 0) {
                        setSelectedChannels(prev => ({ ...prev, email: connectedAccounts.connectedAccounts.email }))
                      } else {
                        toast.error("No email accounts available to connect")
                      }
                    } else {
                      // Disconnect all accounts
                      setSelectedChannels(prev => ({ ...prev, email: [] }))
                    }
                  }}
                  disabled={false}
                />
              </div>
            </div>
            {/* Show available accounts */}
            {connectedAccounts?.connectedAccounts?.email && connectedAccounts.connectedAccounts.email.length > 0 && selectedChannels.email.length === 0 && (
              <div className="mt-3 pt-3 border-t">
                <div className="space-y-2">
                  <div className="text-sm font-medium text-gray-700">Available accounts:</div>
                  <div className="flex flex-wrap gap-2">
                    {connectedAccounts.connectedAccounts.email.map((account: string) => (
                      <Badge key={account} variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                        {account}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            )}
            
            {selectedChannels.email.length > 0 && (
              <div className="mt-3 pt-3 border-t">
                <div className="space-y-2">
                  <div className="text-sm font-medium text-green-700">Connected accounts:</div>
                  <div className="flex flex-wrap gap-2">
                    {selectedChannels.email.map((account) => (
                      <Pill
                        key={account}
                        variant="email"
                        onRemove={() => handleRemoveChannelAccount('email', account)}
                      >
                        {account}
                      </Pill>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {connectedAccounts && connectedAccounts.availableAccounts.email === 0 && (
          <div className="flex items-start space-x-2 p-3 bg-amber-50 border border-amber-200 rounded-lg -mt-2">
            <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5" />
            <div className="text-sm text-amber-800">
              <strong>Email accounts unavailable:</strong> All email accounts are currently in use, in cooldown, or have exceeded daily limits.
            </div>
          </div>
        )}

        {/* LinkedIn Connection */}
        <Card className="border shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-lg bg-blue-50">
                  <MessageSquare className="h-4 w-4 text-blue-700" />
                </div>
                <div>
                  <div className="text-sm font-semibold">LinkedIn</div>
                  <div className="text-xs text-gray-500">Automate LinkedIn outreach and connections</div>
                  {connectedAccounts && (
                    <div className="text-xs text-gray-400 mt-0.5">
                      {connectedAccounts.availableAccounts.linkedin} of {connectedAccounts.totalAccounts.linkedin} accounts available
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {selectedChannels.linkedin.length > 0 ? (
                  <div className="flex items-center space-x-2 text-green-600">
                    <CheckCircle className="h-4 w-4" />
                    <span className="text-sm font-medium">{selectedChannels.linkedin.length} connected</span>
                  </div>
                ) : connectedAccounts?.connectedAccounts?.linkedin && connectedAccounts.connectedAccounts.linkedin.length > 0 ? (
                  <div className="flex items-center space-x-2 text-blue-600">
                    <span className="text-sm font-medium">{connectedAccounts.connectedAccounts.linkedin.length} available</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2 text-gray-500">
                    <span className="text-sm">No accounts</span>
                  </div>
                )}
                <Switch 
                  checked={selectedChannels.linkedin.length > 0} 
                  onCheckedChange={(checked) => {
                    if (checked) {
                      // Reconnect all available accounts
                      if (connectedAccounts?.connectedAccounts?.linkedin && connectedAccounts.connectedAccounts.linkedin.length > 0) {
                        setSelectedChannels(prev => ({ ...prev, linkedin: connectedAccounts.connectedAccounts.linkedin }))
                      } else {
                        toast.error("No LinkedIn accounts available to connect")
                      }
                    } else {
                      // Disconnect all accounts
                      setSelectedChannels(prev => ({ ...prev, linkedin: [] }))
                    }
                  }}
                  disabled={false}
                />
              </div>
            </div>
            {/* Show available accounts */}
            {connectedAccounts?.connectedAccounts?.linkedin && connectedAccounts.connectedAccounts.linkedin.length > 0 && selectedChannels.linkedin.length === 0 && (
              <div className="mt-3 pt-3 border-t">
                <div className="space-y-2">
                  <div className="text-sm font-medium text-gray-700">Available accounts:</div>
                  <div className="space-y-2">
                    {connectedAccounts.connectedAccounts.linkedin.map((account) => (
                      <LinkedInAccountCard
                        key={account.id}
                        account={account}
                        onDisconnect={() => {}} // No disconnect in campaign creation
                        showDisconnectButton={false}
                        onRemove={handleRemoveLinkedInAccount}
                        showRemoveButton={false}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
            
            {selectedChannels.linkedin.length > 0 && (
              <div className="mt-3 pt-3 border-t">
                <div className="space-y-3">
                  <div className="text-sm font-medium text-green-700">Connected accounts:</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {selectedChannels.linkedin.map((account) => {
                      // Account is already the full LinkedInAccount object
                      if (!account) return null
                      
                      return (
                        <LinkedInAccountCard
                          key={account.id}
                          account={account}
                          onDisconnect={() => {
                            console.log('🔗 LinkedInAccountCard onDisconnect called with account:', account)
                            console.log('🔗 Account ID:', account.id, 'Account ID (alt):', account.accountId)
                            handleRemoveLinkedInAccount(account.id)
                          }}
                          showDisconnectButton={false}
                          onRemove={handleRemoveLinkedInAccount}
                          showRemoveButton={false}
                          simpleRemove={true}
                        />
                      )
                    })}
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {connectedAccounts && connectedAccounts.availableAccounts.linkedin === 0 && (
          <div className="flex items-start space-x-2 p-3 bg-amber-50 border border-amber-200 rounded-lg -mt-2">
            <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5" />
            <div className="text-sm text-amber-800">
              <strong>LinkedIn accounts unavailable:</strong> All LinkedIn accounts are currently in use, in cooldown, or have exceeded daily limits.
            </div>
          </div>
        )}

        {/* SMS Connection */}
        <Card className="border shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-lg bg-green-50">
                  <Smartphone className="h-4 w-4 text-green-600" />
                </div>
                <div>
                  <div className="text-sm font-semibold">SMS</div>
                  <div className="text-xs text-gray-500">Send text messages for direct outreach</div>
                  {connectedAccounts && (
                    <div className="text-xs text-gray-400 mt-0.5">
                      {connectedAccounts.availableAccounts.sms} of {connectedAccounts.totalAccounts.sms} accounts available
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {selectedChannels.sms.length > 0 ? (
                  <div className="flex items-center space-x-2 text-green-600">
                    <CheckCircle className="h-4 w-4" />
                    <span className="text-sm font-medium">{selectedChannels.sms.length} connected</span>
                  </div>
                ) : connectedAccounts?.connectedAccounts?.sms && connectedAccounts.connectedAccounts.sms.length > 0 ? (
                  <div className="flex items-center space-x-2 text-blue-600">
                    <span className="text-sm font-medium">{connectedAccounts.connectedAccounts.sms.length} available</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2 text-gray-500">
                    <span className="text-sm">No accounts</span>
                  </div>
                )}
                <Switch 
                  checked={selectedChannels.sms.length > 0} 
                  onCheckedChange={(checked) => {
                    if (checked) {
                      // Reconnect all available accounts
                      if (connectedAccounts?.connectedAccounts?.sms && connectedAccounts.connectedAccounts.sms.length > 0) {
                        setSelectedChannels(prev => ({ ...prev, sms: connectedAccounts.connectedAccounts.sms }))
                      } else {
                        toast.error("No SMS accounts available to connect")
                      }
                    } else {
                      // Disconnect all accounts
                      setSelectedChannels(prev => ({ ...prev, sms: [] }))
                    }
                  }}
                  disabled={false}
                />
              </div>
            </div>
            {/* Show available accounts */}
            {connectedAccounts?.connectedAccounts?.sms && connectedAccounts.connectedAccounts.sms.length > 0 && selectedChannels.sms.length === 0 && (
              <div className="mt-3 pt-3 border-t">
                <div className="space-y-2">
                  <div className="text-sm font-medium text-gray-700">Available numbers:</div>
                  <div className="flex flex-wrap gap-2">
                    {connectedAccounts.connectedAccounts.sms.map((account: string) => (
                      <Badge key={account} variant="outline" className="bg-green-50 text-green-700 border-green-200">
                        {account}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            )}
            
            {selectedChannels.sms.length > 0 && (
              <div className="mt-3 pt-3 border-t">
                <div className="space-y-2">
                  <div className="text-sm font-medium text-green-700">Connected numbers:</div>
                  <div className="flex flex-wrap gap-2">
                    {selectedChannels.sms.map((account) => (
                      <Pill
                        key={account}
                        variant="sms"
                        onRemove={() => handleRemoveChannelAccount('sms', account)}
                      >
                        {account}
                      </Pill>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {connectedAccounts && connectedAccounts.availableAccounts.sms === 0 && (
          <div className="flex items-start space-x-2 p-3 bg-amber-50 border border-amber-200 rounded-lg -mt-2">
            <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5" />
            <div className="text-sm text-amber-800">
              <strong>SMS accounts unavailable:</strong> All SMS accounts are currently in use, in cooldown, or have exceeded daily limits.
            </div>
          </div>
        )}

        {(selectedChannels.email.length === 0 && selectedChannels.linkedin.length === 0 && selectedChannels.sms.length === 0) && (
          <div className="flex items-start space-x-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
            <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5" />
            <div className="text-sm text-amber-800">
              <strong>Note:</strong> You can connect additional channels later, but we recommend setting up
              all desired channels before launching your campaign for the best results. Only available accounts 
              (not in use, not in cooldown, within daily limits) are shown for selection.
            </div>
          </div>
        )}

        <div className="flex justify-between pt-6">
          <Button 
            variant="outline"
            onClick={navigateToPreviousStep}
            className="h-10 font-medium"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Previous
          </Button>
          
          <Button 
            onClick={handleNextStep}
            disabled={isProcessing || (selectedChannels.email.length === 0 && selectedChannels.linkedin.length === 0 && selectedChannels.sms.length === 0)}
            className="min-w-[140px] h-10 font-medium shadow-sm"
          >
            {isProcessing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : isStepCompleted('channels') ? (
              <>
                Continue to Upload Leads
                <ArrowRight className="ml-2 h-4 w-4" />
              </>
            ) : (
              <>
                Next Step
                <ArrowRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  )
} 