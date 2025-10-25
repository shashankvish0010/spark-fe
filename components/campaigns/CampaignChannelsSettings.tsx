"use client"

import React, { useState, useEffect, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Save, Loader2, Mail, MessageSquare, Smartphone, CheckCircle, X } from "lucide-react"
import { useUpdateCampaignChannels } from "@/src/features/campaign-settings"
import { toast } from "sonner"
import { useCampaignChannels } from "@/src/features/campaigns"
import { LinkedInAccountCard } from "@/components/settings/LinkedInAccountCard"

interface CampaignChannelsSettingsProps {
  campaign: any
}

export function CampaignChannelsSettings({ campaign }: CampaignChannelsSettingsProps) {
  // Channel accounts state
  const [selectedChannelAccounts, setSelectedChannelAccounts] = useState<{
    email: string[]
    linkedin: string[]
    sms: string[]
  }>({
    email: [],
    linkedin: [],
    sms: []
  })
  
  // Track originally enabled channels
  const [originallyEnabledChannels, setOriginallyEnabledChannels] = useState<{
    email: boolean
    linkedin: boolean
    sms: boolean
  }>({
    email: false,
    linkedin: false,
    sms: false
  })

  // Track original channel accounts to detect changes
  const [originalChannelAccounts, setOriginalChannelAccounts] = useState<{
    email: string[]
    linkedin: string[]
    sms: string[]
  }>({
    email: [],
    linkedin: [],
    sms: []
  })

  // Track if any changes have been made
  const [hasChanges, setHasChanges] = useState(false)
  
  // Use the campaign channels hook
  const { data: campaignChannels, isLoading: isLoadingChannels } = useCampaignChannels(campaign?.id || '')
  console.log('campaignChannels', campaignChannels)
  const updateChannels = useUpdateCampaignChannels(campaign?.id || '')

  // Initialize selectedChannelAccounts from campaign channels data
  useEffect(() => {
    if (campaignChannels) {
      // Get campaign-specific channel accounts from campaign channels data
      const campaignEmails = campaignChannels.emails || []
      const campaignLinkedin = campaignChannels.linkedin || []
      const campaignSms = campaignChannels.sms || []
      
      // Check which channels are enabled based on whether they have accounts
      const hasEmail = campaignEmails.length > 0
      const hasLinkedin = campaignLinkedin.length > 0
      const hasSms = campaignSms.length > 0
      
      // Set originally enabled channels
      setOriginallyEnabledChannels({
        email: hasEmail,
        linkedin: hasLinkedin,
        sms: hasSms
      })
      
      // Initialize with campaign-specific accounts
      const initialChannelAccounts = {
        email: campaignEmails,
        linkedin: campaignLinkedin,
        sms: campaignSms
      }
      setSelectedChannelAccounts(initialChannelAccounts)
      setOriginalChannelAccounts(initialChannelAccounts)
      setHasChanges(false)
    }
  }, [campaignChannels])

  // Check for changes whenever selectedChannelAccounts changes
  useEffect(() => {
    const hasChannelChanges = Object.keys(selectedChannelAccounts).some(key => {
      const current = selectedChannelAccounts[key as keyof typeof selectedChannelAccounts]
      const original = originalChannelAccounts[key as keyof typeof originalChannelAccounts]
      return JSON.stringify(current.sort()) !== JSON.stringify(original.sort())
    })
    setHasChanges(hasChannelChanges)
  }, [selectedChannelAccounts, originalChannelAccounts])

  // Check if any channel is enabled but has no accounts connected
  const hasEnabledChannelWithoutAccounts = useMemo(() => {
    return Object.keys(originallyEnabledChannels).some(key => {
      const channelType = key as keyof typeof originallyEnabledChannels
      return originallyEnabledChannels[channelType] && selectedChannelAccounts[channelType].length === 0
    })
  }, [originallyEnabledChannels, selectedChannelAccounts])

  // Channel account management functions
  const handleChannelAccountToggle = (channelType: 'email' | 'linkedin' | 'sms', checked: boolean) => {
    const currentState = selectedChannelAccounts[channelType].length > 0 || originallyEnabledChannels[channelType]
    
    // Only proceed if the state is actually changing
    if (checked === currentState) {
      return
    }
    
    if (checked) {
      // Enable the channel - only if there are no accounts currently
      if (selectedChannelAccounts[channelType].length === 0) {
        toast.info(`${channelType} channel enabled. Connect accounts in account settings first.`)
      }
      // Don't change state if already enabled
    } else {
      // Disconnect all accounts for this channel and remove it from the campaign
      setSelectedChannelAccounts(prev => ({
        ...prev,
        [channelType]: []
      }))
      // Also update originallyEnabledChannels to reflect the disabled state
      setOriginallyEnabledChannels(prev => ({
        ...prev,
        [channelType]: false
      }))
      toast.success(`${channelType} channel removed from campaign`)
    }
  }

  const handleRemoveChannelAccount = async (channelType: 'email' | 'linkedin' | 'sms', account: string) => {
    // Calculate the updated accounts after removal
    const updatedAccounts = {
      ...selectedChannelAccounts,
      [channelType]: selectedChannelAccounts[channelType].filter(acc => acc !== account)
    }
    
    // Update the state
    setSelectedChannelAccounts(updatedAccounts)
  }

  const handleRemoveLinkedInAccount = (accountId: string) => {
    // For LinkedIn, we need to find the account by accountId and remove it
    const updatedLinkedInAccounts = selectedChannelAccounts.linkedin.filter(acc => acc !== accountId)
    setSelectedChannelAccounts(prev => ({
      ...prev,
      linkedin: updatedLinkedInAccounts
    }))
  }

  const handleSave = async () => {
    if (!campaign?.id) {
      console.error('Campaign ID is required')
      return
    }

    try {
      // Create channels object based on selected accounts
      const channels = {
        email: selectedChannelAccounts.email.length > 0 ? selectedChannelAccounts.email : undefined,
        sms: selectedChannelAccounts.sms.length > 0 ? selectedChannelAccounts.sms : undefined,
        linkedin: selectedChannelAccounts.linkedin.length > 0 ? selectedChannelAccounts.linkedin : undefined,
      }

      await updateChannels.mutateAsync(channels)
      
      // Update original data after successful save
      setOriginalChannelAccounts(selectedChannelAccounts)
      setHasChanges(false)
    } catch (error) {
      // Error handling is done in the hook
      console.error('Failed to update channel settings:', error)
    }
  }

  const renderChannelCard = (
    channelType: 'email' | 'linkedin' | 'sms',
    icon: React.ReactNode,
    title: string,
    description: string,
    bgColor: string,
    textColor: string
  ) => {
    const isChecked = useMemo(() => {
      return selectedChannelAccounts[channelType].length > 0 || originallyEnabledChannels[channelType]
    }, [selectedChannelAccounts[channelType].length, originallyEnabledChannels[channelType]])

    return (
    <Card className="border-2">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-full ${bgColor}`}>
              {icon}
            </div>
            <div>
              <div className="font-medium">{title}</div>
              <div className="text-sm text-gray-500">{description}</div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {selectedChannelAccounts[channelType].length > 0 ? (
              <div className="flex items-center space-x-2 text-green-600">
                <CheckCircle className="h-4 w-4" />
                <span className="text-sm font-medium">{selectedChannelAccounts[channelType].length} accounts</span>
              </div>
            ) : originallyEnabledChannels[channelType] ? (
              <div className="flex items-center space-x-2 text-green-600">
                <CheckCircle className="h-4 w-4" />
                <span className="text-sm font-medium">Enabled</span>
              </div>
            ) : (
              <div className="flex items-center space-x-2 text-gray-500">
                <span className="text-sm">No accounts</span>
              </div>
            )}
            <Checkbox 
              checked={isChecked} 
              onCheckedChange={(checked) => handleChannelAccountToggle(channelType, checked === true)}
              disabled={isLoadingChannels}
            />
          </div>
        </div>

        
        {/* Show campaign-specific connected accounts */}
        {selectedChannelAccounts[channelType].length > 0 && (
          <div className="mt-3 pt-3 border-t">
            <div className="space-y-2">
              <div className="text-sm font-medium text-green-700">Campaign accounts:</div>
              {channelType === 'linkedin' ? (
                <div className="space-y-2">
                  {selectedChannelAccounts[channelType].map((accountId) => {
                    // For LinkedIn, we need to find the full account object
                    // This is a simplified approach - in a real app you'd want to store full objects
                    const mockAccount = {
                      id: accountId,
                      userId: '',
                      profileUrl: accountId,
                      accountId: accountId,
                      firstName: 'LinkedIn',
                      lastName: 'User',
                      isActive: true,
                      premium: false,
                      createdAt: new Date(),
                      updatedAt: new Date()
                    }
                    return (
                      <LinkedInAccountCard
                        key={accountId}
                        account={mockAccount}
                        onDisconnect={() => {}} // No disconnect in campaign context
                        showDisconnectButton={false}
                        onRemove={handleRemoveLinkedInAccount}
                        showRemoveButton={true}
                      />
                    )
                  })}
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {selectedChannelAccounts[channelType].map((account) => (
                    <div key={account} className={`inline-flex items-center gap-1 px-2 py-1 rounded-full border text-xs font-medium shadow-sm transition-all duration-200 hover:shadow-md hover:scale-105 ${bgColor.replace('bg-', 'bg-').replace('-100', '-50')} ${textColor} border-${textColor.replace('text-', '')} border-opacity-30`}>
                      <span className="truncate max-w-[120px]">{account}</span>
                      <button
                        onClick={() => handleRemoveChannelAccount(channelType, account)}
                        className="flex-shrink-0 ml-1 p-0.5 rounded-full hover:bg-red-100 hover:text-red-700 transition-colors focus:outline-none focus:ring-1 focus:ring-red-300"
                        type="button"
                        aria-label="Remove"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
        
        {/* Show warning for enabled but no accounts */}
        {originallyEnabledChannels[channelType] && selectedChannelAccounts[channelType].length === 0 && (
          <div className="mt-3 pt-3 border-t">
            <div className="space-y-2">
              <div className="text-sm font-medium text-amber-700">Channel enabled but no accounts connected</div>
              <p className="text-xs text-amber-600">This channel was enabled in the campaign but no accounts are currently connected.</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Communication Channels</CardTitle>
          <CardDescription>Manage the channels and accounts used for this campaign</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {isLoadingChannels && (
            <div className="flex items-center justify-center py-4">
              <Loader2 className="h-6 w-6 animate-spin mr-2" />
              <span className="text-sm text-gray-600">Loading campaign channels...</span>
            </div>
          )}

          {/* Email Connection */}
          {renderChannelCard(
            'email',
            <Mail className="h-5 w-5 text-blue-600" />,
            'Email',
            'Connect your email accounts for outreach',
            'bg-blue-100',
            'text-blue-600'
          )}

          {/* LinkedIn Connection */}
          {renderChannelCard(
            'linkedin',
            <MessageSquare className="h-5 w-5 text-blue-700" />,
            'LinkedIn',
            'Automate LinkedIn outreach and connections',
            'bg-blue-100',
            'text-blue-700'
          )}

          {/* SMS Connection */}
          {renderChannelCard(
            'sms',
            <Smartphone className="h-5 w-5 text-green-600" />,
            'SMS',
            'Send text messages for direct outreach',
            'bg-green-100',
            'text-green-600'
          )}

          {/* Summary */}
          {Object.values(selectedChannelAccounts).some(channels => channels.length > 0) && (
            <div className="mt-6 p-4 bg-blue-50 rounded-2xl">
              <div className="flex items-center space-x-2 mb-3">
                <CheckCircle className="h-5 w-5 text-blue-600" />
                <span className="font-medium text-blue-900">Campaign Channel Summary</span>
              </div>
              <div className="space-y-2">
                {selectedChannelAccounts.email.length > 0 && (
                  <div className="flex items-center space-x-2">
                    <Mail className="h-4 w-4 text-blue-600" />
                    <span className="text-sm text-blue-800">
                      Email: {selectedChannelAccounts.email.length} account{selectedChannelAccounts.email.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                )}
                {selectedChannelAccounts.linkedin.length > 0 && (
                  <div className="flex items-center space-x-2">
                    <MessageSquare className="h-4 w-4 text-blue-600" />
                    <span className="text-sm text-blue-800">
                      LinkedIn: {selectedChannelAccounts.linkedin.length} account{selectedChannelAccounts.linkedin.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                )}
                {selectedChannelAccounts.sms.length > 0 && (
                  <div className="flex items-center space-x-2">
                    <Smartphone className="h-4 w-4 text-green-600" />
                    <span className="text-sm text-green-800">
                      SMS: {selectedChannelAccounts.sms.length} number{selectedChannelAccounts.sms.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </CardContent>
        <CardFooter className="flex flex-col items-end space-y-2">
          {hasEnabledChannelWithoutAccounts && (
            <div className="text-sm text-amber-600 bg-amber-50 px-3 py-2 rounded-lg border border-amber-200">
              <div className="flex items-center space-x-2">
                <X className="h-4 w-4" />
                <span>Cannot save: Some channels are enabled but have no accounts connected. Please connect accounts or disable the channels.</span>
              </div>
            </div>
          )}
          <Button 
            onClick={handleSave} 
            disabled={updateChannels.isPending || !hasChanges || hasEnabledChannelWithoutAccounts} 
            className="rounded-xl bg-yellow-500 hover:bg-yellow-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            {updateChannels.isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Save Changes
              </>
            )}
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
