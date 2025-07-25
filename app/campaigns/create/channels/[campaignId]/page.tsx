"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { ArrowLeft, ArrowRight, Loader2, Mail, MessageSquare, Smartphone, CheckCircle, ExternalLink, AlertCircle } from "lucide-react"
import { useConnectedAccounts,  } from "@/features/user-accounts"
import { CampaignChannel, useSyncCampaignChannels } from "@/features/campaigns"
import { toast } from "sonner"
import Link from "next/link"
import { Pill } from "@/components/ui/pill"

export default function ChannelsPage() {
  const router = useRouter()
  const params = useParams()
  const [isMounted, setIsMounted] = useState(false)
  
  const campaignId = params.campaignId as string
  
  const [selectedChannels, setSelectedChannels] = useState<{
    email: string[]
    linkedin: string[]
    sms: string[]
  }>({
    email: [],
    linkedin: [],
    sms: []
  })
  
  const [isProcessing, setIsProcessing] = useState(false)
  
  const { data: connectedAccounts, isLoading: isLoadingAccounts, refetch: refetchConnectedAccounts } = useConnectedAccounts()

  // Auto-connect available accounts when data loads
  useEffect(() => {
    if (connectedAccounts) {
      setSelectedChannels({
        email: connectedAccounts.email || [],
        linkedin: connectedAccounts.linkedin || [],
        sms: connectedAccounts.sms || []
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
    const availableAccounts = connectedAccounts?.[channelType] || []
    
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

  const handleNextStep = async () => {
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
          linkedinAccounts: selectedChannels.linkedin,
        }
      })

      console.log('✅ Channel configuration saved successfully')
      
      toast.success('Channel configuration saved!')
      
      router.push(`/campaigns/create/icp/${campaignId}`)
    } catch (error) {
      console.error('❌ Error saving channel configuration:', error)
      toast.error('Failed to save channel configuration. Please try again.')
    } finally {
      setIsProcessing(false)
    }
  }

  if (!isMounted) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="w-full max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <Link href="/campaigns" className="flex items-center text-sm text-gray-600 hover:text-gray-900 mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Campaigns
        </Link>
        <h1 className="text-2xl font-bold">Connect Your Channels</h1>
        <p className="text-gray-600 mt-2">Step 1 of 4: Connect the channels you want to use for this campaign</p>
      </div>

      {/* Progress */}
      <div className="mb-8">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>Step 1 of 4</span>
          <span>25%</span>
        </div>
        <Progress value={25} className="h-2" />
        <div className="flex justify-between mt-2 text-xs text-gray-500">
          <span>Create</span>
          <span>Channels</span>
          <span>ICP</span>
          <span>Upload</span>
          <span>Config</span>
        </div>
      </div>

      {/* Content */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Label className="text-base font-medium">Connect Your Channels</Label>
            <p className="text-sm text-gray-600">
              Connect the channels you want to use for this campaign. You can use any combination.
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
              "Refresh"
            )}
          </Button>
        </div>

        {isLoadingAccounts && (
          <div className="flex items-center justify-center py-4">
            <Loader2 className="h-6 w-6 animate-spin mr-2" />
            <span className="text-sm text-gray-600">Loading connected accounts...</span>
          </div>
        )}

        {/* Email Connection */}
        <Card className="border-2">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-full bg-blue-100">
                  <Mail className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <div className="font-medium">Email</div>
                  <div className="text-sm text-gray-500">Connect your email accounts for outreach</div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {selectedChannels.email.length > 0 ? (
                  <div className="flex items-center space-x-2 text-green-600">
                    <CheckCircle className="h-4 w-4" />
                    <span className="text-sm font-medium">{selectedChannels.email.length} connected</span>
                  </div>
                ) : connectedAccounts?.email && connectedAccounts.email.length > 0 ? (
                  <div className="flex items-center space-x-2 text-blue-600">
                    <span className="text-sm font-medium">{connectedAccounts.email.length} available</span>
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
                      if (connectedAccounts?.email && connectedAccounts.email.length > 0) {
                        setSelectedChannels(prev => ({ ...prev, email: connectedAccounts.email }))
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
            {connectedAccounts?.email && connectedAccounts.email.length > 0 && selectedChannels.email.length === 0 && (
              <div className="mt-3 pt-3 border-t">
                <div className="space-y-2">
                  <div className="text-sm font-medium text-gray-700">Available accounts:</div>
                  <div className="flex flex-wrap gap-2">
                    {connectedAccounts.email.map((account) => (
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

        {/* LinkedIn Connection */}
        <Card className="border-2">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-full bg-blue-100">
                  <MessageSquare className="h-5 w-5 text-blue-700" />
                </div>
                <div>
                  <div className="font-medium">LinkedIn</div>
                  <div className="text-sm text-gray-500">Automate LinkedIn outreach and connections</div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {selectedChannels.linkedin.length > 0 ? (
                  <div className="flex items-center space-x-2 text-green-600">
                    <CheckCircle className="h-4 w-4" />
                    <span className="text-sm font-medium">{selectedChannels.linkedin.length} connected</span>
                  </div>
                ) : connectedAccounts?.linkedin && connectedAccounts.linkedin.length > 0 ? (
                  <div className="flex items-center space-x-2 text-blue-600">
                    <span className="text-sm font-medium">{connectedAccounts.linkedin.length} available</span>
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
                      if (connectedAccounts?.linkedin && connectedAccounts.linkedin.length > 0) {
                        setSelectedChannels(prev => ({ ...prev, linkedin: connectedAccounts.linkedin }))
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
            {connectedAccounts?.linkedin && connectedAccounts.linkedin.length > 0 && selectedChannels.linkedin.length === 0 && (
              <div className="mt-3 pt-3 border-t">
                <div className="space-y-2">
                  <div className="text-sm font-medium text-gray-700">Available accounts:</div>
                  <div className="flex flex-wrap gap-2">
                    {connectedAccounts.linkedin.map((account) => (
                      <Badge key={account} variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                        {account}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            )}
            
            {selectedChannels.linkedin.length > 0 && (
              <div className="mt-3 pt-3 border-t">
                <div className="space-y-2">
                  <div className="text-sm font-medium text-green-700">Connected accounts:</div>
                  <div className="flex flex-wrap gap-2">
                    {selectedChannels.linkedin.map((account) => (
                      <Pill
                        key={account}
                        variant="linkedin"
                        onRemove={() => handleRemoveChannelAccount('linkedin', account)}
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

        {/* SMS Connection */}
        <Card className="border-2">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-full bg-green-100">
                  <Smartphone className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <div className="font-medium">SMS</div>
                  <div className="text-sm text-gray-500">Send text messages for direct outreach</div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {selectedChannels.sms.length > 0 ? (
                  <div className="flex items-center space-x-2 text-green-600">
                    <CheckCircle className="h-4 w-4" />
                    <span className="text-sm font-medium">{selectedChannels.sms.length} connected</span>
                  </div>
                ) : connectedAccounts?.sms && connectedAccounts.sms.length > 0 ? (
                  <div className="flex items-center space-x-2 text-blue-600">
                    <span className="text-sm font-medium">{connectedAccounts.sms.length} available</span>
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
                      if (connectedAccounts?.sms && connectedAccounts.sms.length > 0) {
                        setSelectedChannels(prev => ({ ...prev, sms: connectedAccounts.sms }))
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
            {connectedAccounts?.sms && connectedAccounts.sms.length > 0 && selectedChannels.sms.length === 0 && (
              <div className="mt-3 pt-3 border-t">
                <div className="space-y-2">
                  <div className="text-sm font-medium text-gray-700">Available numbers:</div>
                  <div className="flex flex-wrap gap-2">
                    {connectedAccounts.sms.map((account) => (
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

        {(selectedChannels.email.length === 0 && selectedChannels.linkedin.length === 0 && selectedChannels.sms.length === 0) && (
          <div className="flex items-start space-x-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
            <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5" />
            <div className="text-sm text-amber-800">
              <strong>Note:</strong> You can connect additional channels later, but we recommend setting up
              all desired channels before launching your campaign for the best results.
            </div>
          </div>
        )}

        <div className="flex justify-between pt-6">
          <Link href="/campaigns/create">
            <Button variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Previous
            </Button>
          </Link>
          
          <Button 
            onClick={handleNextStep}
            disabled={isProcessing || (selectedChannels.email.length === 0 && selectedChannels.linkedin.length === 0 && selectedChannels.sms.length === 0)}
            className="min-w-[120px]"
          >
            {isProcessing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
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