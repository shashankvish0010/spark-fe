"use client"

import React, { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Save, Loader2, Mail, MessageSquare, Smartphone, CheckCircle, X } from "lucide-react"
import { useConnectedAccounts } from "@/src/features/user-accounts"
import { CampaignChannel } from "@/src/features/campaigns"
import { useUpdateCampaignChannels } from "@/src/features/campaign-settings"
import { toast } from "sonner"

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
  
  // Connected accounts hook
  const { data: connectedAccounts, isLoading: isLoadingAccounts } = useConnectedAccounts()

  // Use the new hook
  const updateChannels = useUpdateCampaignChannels(campaign?.id || '')

  // Initialize selectedChannelAccounts from campaign data
  useEffect(() => {
    if (campaign && connectedAccounts) {
      // Check which channels are enabled in the campaign using connectedChannels
      const connectedChannels = campaign.config?.connectedChannels || { email: false, linkedin: false, sms: false }
      const hasEmail = connectedChannels.email === true
      const hasLinkedin = connectedChannels.linkedin === true
      const hasSms = connectedChannels.sms === true
      
      // Set originally enabled channels
      setOriginallyEnabledChannels({
        email: hasEmail,
        linkedin: hasLinkedin,
        sms: hasSms
      })
      
      // Initialize with all available accounts for the channels that are enabled
      const initialChannelAccounts = {
        email: hasEmail ? (connectedAccounts.email || []) : [],
        linkedin: hasLinkedin ? (connectedAccounts.linkedin || []) : [],
        sms: hasSms ? (connectedAccounts.sms || []) : []
      }
      setSelectedChannelAccounts(initialChannelAccounts)
    }
  }, [campaign, connectedAccounts])

  // Channel account management functions
  const handleChannelAccountToggle = (channelType: 'email' | 'linkedin' | 'sms', checked: boolean) => {
    if (checked) {
      // Connect all available accounts for this channel
      const availableAccounts = connectedAccounts?.[channelType] || []
      if (availableAccounts.length > 0) {
        setSelectedChannelAccounts(prev => ({
          ...prev,
          [channelType]: availableAccounts
        }))
        toast.success(`${channelType} accounts connected successfully!`)
      } else {
        // If no accounts are available but we want to enable the channel,
        // we can still enable it with an empty array to show it as connected
        setSelectedChannelAccounts(prev => ({
          ...prev,
          [channelType]: []
        }))
        toast.info(`No ${channelType} accounts available, but channel is enabled`)
      }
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

  const handleRemoveChannelAccount = (channelType: 'email' | 'linkedin' | 'sms', account: string) => {
    setSelectedChannelAccounts(prev => ({
      ...prev,
      [channelType]: prev[channelType].filter(acc => acc !== account)
    }))
    toast.success(`${account} removed from ${channelType} channel`)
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
  ) => (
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
                <span className="text-sm font-medium">{selectedChannelAccounts[channelType].length} connected</span>
              </div>
            ) : originallyEnabledChannels[channelType] ? (
              <div className="flex items-center space-x-2 text-green-600">
                <CheckCircle className="h-4 w-4" />
                <span className="text-sm font-medium">Enabled</span>
              </div>
            ) : connectedAccounts?.[channelType] && connectedAccounts[channelType].length > 0 ? (
              <div className="flex items-center space-x-2 text-blue-600">
                <span className="text-sm font-medium">{connectedAccounts[channelType].length} available</span>
              </div>
            ) : (
              <div className="flex items-center space-x-2 text-gray-500">
                <span className="text-sm">No accounts</span>
              </div>
            )}
            <Checkbox 
              checked={Boolean(selectedChannelAccounts[channelType].length > 0 || originallyEnabledChannels[channelType])} 
              onCheckedChange={(checked) => handleChannelAccountToggle(channelType, Boolean(checked))}
              disabled={isLoadingAccounts}
            />
          </div>
        </div>

        {/* Show available accounts */}
        {connectedAccounts?.[channelType] && connectedAccounts[channelType].length > 0 && selectedChannelAccounts[channelType].length === 0 && !originallyEnabledChannels[channelType] && (
          <div className="mt-3 pt-3 border-t">
            <div className="space-y-2">
              <div className="text-sm font-medium text-gray-700">Available accounts:</div>
              <div className="flex flex-wrap gap-2">
                {connectedAccounts[channelType].map((account) => (
                  <Badge key={account} variant="outline" className={`${bgColor.replace('bg-', 'bg-').replace('-100', '-50')} ${textColor} border-${textColor.replace('text-', '')} border-opacity-30`}>
                    {account}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        )}
        
        {/* Show connected accounts */}
        {selectedChannelAccounts[channelType].length > 0 && (
          <div className="mt-3 pt-3 border-t">
            <div className="space-y-2">
              <div className="text-sm font-medium text-green-700">Connected accounts:</div>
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

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Communication Channels</CardTitle>
          <CardDescription>Manage the channels and accounts used for this campaign</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {isLoadingAccounts && (
            <div className="flex items-center justify-center py-4">
              <Loader2 className="h-6 w-6 animate-spin mr-2" />
              <span className="text-sm text-gray-600">Loading connected accounts...</span>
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
          {(Object.values(selectedChannelAccounts).some(channels => channels.length > 0) || 
            Object.values(originallyEnabledChannels).some(enabled => enabled)) && (
            <div className="mt-6 p-4 bg-blue-50 rounded-2xl">
              <div className="flex items-center space-x-2 mb-3">
                <CheckCircle className="h-5 w-5 text-blue-600" />
                <span className="font-medium text-blue-900">Connected Channels Summary</span>
              </div>
              <div className="space-y-2">
                {(selectedChannelAccounts.email.length > 0 || originallyEnabledChannels.email) && (
                  <div className="flex items-center space-x-2">
                    <Mail className="h-4 w-4 text-blue-600" />
                    <span className="text-sm text-blue-800">
                      Email: {selectedChannelAccounts.email.length > 0 
                        ? `${selectedChannelAccounts.email.length} account${selectedChannelAccounts.email.length !== 1 ? 's' : ''}`
                        : 'Enabled (no accounts connected)'
                      }
                    </span>
                  </div>
                )}
                {(selectedChannelAccounts.linkedin.length > 0 || originallyEnabledChannels.linkedin) && (
                  <div className="flex items-center space-x-2">
                    <MessageSquare className="h-4 w-4 text-blue-600" />
                    <span className="text-sm text-blue-800">
                      LinkedIn: {selectedChannelAccounts.linkedin.length > 0 
                        ? `${selectedChannelAccounts.linkedin.length} account${selectedChannelAccounts.linkedin.length !== 1 ? 's' : ''}`
                        : 'Enabled (no accounts connected)'
                      }
                    </span>
                  </div>
                )}
                {(selectedChannelAccounts.sms.length > 0 || originallyEnabledChannels.sms) && (
                  <div className="flex items-center space-x-2">
                    <Smartphone className="h-4 w-4 text-green-600" />
                    <span className="text-sm text-green-800">
                      SMS: {selectedChannelAccounts.sms.length > 0 
                        ? `${selectedChannelAccounts.sms.length} number${selectedChannelAccounts.sms.length !== 1 ? 's' : ''}`
                        : 'Enabled (no accounts connected)'
                      }
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </CardContent>
        <CardFooter className="flex justify-end">
          <Button 
            onClick={handleSave} 
            disabled={updateChannels.isPending} 
            className="rounded-xl bg-yellow-500 hover:bg-yellow-600"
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
