"use client"

import { useState, useCallback, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useAvailableNumbers, useUserLeasedNumbers } from "@/src/features/lease-model/hooks"
import { useLeaseNumber, useRenewLease, useReleaseNumber } from "@/src/features/lease-model/hooks"
import { useAddOwnTwilioNumber, useUserTwilioNumbers, useRemoveTwilioNumber, useTestCredentials } from "@/src/features/twilio-integration/hooks"
import { toast } from "sonner"
import { 
  Mail, 
  MessageSquare, 
  Phone, 
  Globe, 
  Zap, 
  Clock, 
  DollarSign, 
  Users, 
  Loader2,
  Plus,
  Trash2,
  TestTube,
  CheckCircle,
  XCircle,
  AlertCircle,
  RefreshCw,
  Shield,
  PhoneCall,
  Calendar,
  Eye,
  Settings
} from 'lucide-react'
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

export default function SMSLeasingPage() {
  const [selectedTab, setSelectedTab] = useState('available')
  const [filters, setFilters] = useState<{ country: string | undefined }>({ country: 'all' })
  const [isAddTwilioModalOpen, setIsAddTwilioModalOpen] = useState(false)
  const [isLeaseModalOpen, setIsLeaseModalOpen] = useState(false)
  const [selectedNumberForLease, setSelectedNumberForLease] = useState<string>('')
  const [leaseFormData, setLeaseFormData] = useState({
    phoneNumber: '',
    leaseDuration: 30,
    sid: '',
    authToken: '',
    useCustomCredentials: false
  })
  const [twilioFormData, setTwilioFormData] = useState({
    phoneNumber: '',
    accountSid: '',
    authToken: '',
    accountName: ''
  })

  // Lease model hooks
  const { data: availableNumbers, isLoading: loadingAvailable, refetch: refetchAvailable } = useAvailableNumbers(filters)
  const { data: userLeasedNumbers, isLoading: loadingLeased, refetch: refetchLeased } = useUserLeasedNumbers()
  
  // Lease model mutations
  const leaseNumberMutation = useLeaseNumber()
  const renewLeaseMutation = useRenewLease()
  const releaseNumberMutation = useReleaseNumber()

  // Twilio integration hooks
  const { data: userTwilioNumbers, isLoading: loadingTwilio, refetch: refetchTwilio } = useUserTwilioNumbers()
  const addOwnTwilioNumberMutation = useAddOwnTwilioNumber()
  const removeTwilioNumberMutation = useRemoveTwilioNumber()
  const testCredentialsMutation = useTestCredentials()

  // Filter available numbers
  const filteredNumbers = availableNumbers?.filter(number => {
    if (filters.country && filters.country !== 'all') {
      return number.country === filters.country
    }
    return true
  }) || []

  // Statistics
  const statistics = {
    availableNumbers: filteredNumbers.length,
    leasedNumbers: userLeasedNumbers?.length || 0,
    twilioNumbers: userTwilioNumbers?.data?.length || 0,
    totalNumbers: (filteredNumbers.length) + (userLeasedNumbers?.length || 0) + (userTwilioNumbers?.data?.length || 0),
    totalRevenue: (userLeasedNumbers?.reduce((sum, num) => sum + (num.monthlyPrice || 0), 0) || 0)
  }

  // Lease model handlers
  const handleLeaseNumber = async (phoneNumber: string) => {
    setSelectedNumberForLease(phoneNumber)
    setLeaseFormData({
      phoneNumber,
      leaseDuration: 30,
      sid: '',
      authToken: '',
      useCustomCredentials: false
    })
    setIsLeaseModalOpen(true)
  }

  const handleConfirmLease = async () => {
    try {
      const leaseData: any = {
        phoneNumber: leaseFormData.phoneNumber,
        leaseDuration: leaseFormData.leaseDuration
      }

      await leaseNumberMutation.mutateAsync(leaseData)
      setIsLeaseModalOpen(false)
      setLeaseFormData({
        phoneNumber: '',
        leaseDuration: 30,
        sid: '',
        authToken: '',
        useCustomCredentials: false
      })
      refetchAvailable()
      refetchLeased()
    } catch (error) {
      console.error('Error leasing number:', error)
    }
  }

  const handleRenewLease = async (phoneNumber: string) => {
    try {
      await renewLeaseMutation.mutateAsync({ phoneNumber, additionalDays: 30 })
      refetchLeased()
    } catch (error) {
      console.error('Error renewing lease:', error)
    }
  }

  const handleReleaseNumber = async (phoneNumber: string) => {
    try {
      await releaseNumberMutation.mutateAsync({ phoneNumber })
      refetchAvailable()
      refetchLeased()
    } catch (error) {
      console.error('Error releasing number:', error)
    }
  }

  // Twilio integration handlers
  const handleAddTwilioNumber = async () => {
    if (!twilioFormData.phoneNumber || !twilioFormData.accountSid || !twilioFormData.authToken) {
      toast.error('Please fill in all required fields')
      return
    }

    try {
      await addOwnTwilioNumberMutation.mutateAsync({
        phoneNumber: twilioFormData.phoneNumber,
        accountSid: twilioFormData.accountSid,
        authToken: twilioFormData.authToken,
        accountName: twilioFormData.accountName || undefined
      })
      
      setIsAddTwilioModalOpen(false)
      setTwilioFormData({ phoneNumber: '', accountSid: '', authToken: '', accountName: '' })
      refetchTwilio()
    } catch (error) {
      console.error('Error adding Twilio number:', error)
    }
  }

  const handleRemoveTwilioNumber = async (smsAccountId: string) => {
    try {
      await removeTwilioNumberMutation.mutateAsync(smsAccountId)
      refetchTwilio()
    } catch (error) {
      console.error('Error removing Twilio number:', error)
    }
  }

  const handleTestCredentials = async () => {
    if (!twilioFormData.accountSid || !twilioFormData.authToken) {
      toast.error('Please enter Account SID and Auth Token to test')
      return
    }

    try {
      await testCredentialsMutation.mutateAsync({
        accountSid: twilioFormData.accountSid,
        authToken: twilioFormData.authToken
      })
    } catch (error) {
      console.error('Error testing credentials:', error)
    }
  }

  // Simple Filter Section - Only Country
  const FilterSection = () => (
    <Card className="mb-6 border-2 border-white bg-white shadow-md hover:shadow-lg hover:scale-[1.02] transition-all duration-200">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Globe className="h-5 w-5 text-yellow-600" />
          <CardTitle className="text-lg text-black">Filter by Country</CardTitle>
        </div>
        <CardDescription className="text-gray-600">Select a country to filter available numbers</CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="w-64">
          <Select
            value={filters.country || 'all'}
            onValueChange={(value) => setFilters(prev => ({ ...prev, country: value === 'all' ? undefined : value }))}
          >
            <SelectTrigger className="border-2 focus:border-yellow-500">
              <SelectValue placeholder="Select country" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">🌍 All Countries</SelectItem>
              <SelectItem value="US">🇺🇸 United States</SelectItem>
              <SelectItem value="CA">🇨🇦 Canada</SelectItem>
              <SelectItem value="UK">🇬🇧 United Kingdom</SelectItem>
              <SelectItem value="AU">🇦🇺 Australia</SelectItem>
              <SelectItem value="DE">🇩🇪 Germany</SelectItem>
              <SelectItem value="FR">🇫🇷 France</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setFilters({ country: 'all' })}
            className="text-yellow-600 border-yellow-300 hover:bg-yellow-50"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Clear Filter
          </Button>
          
          <Button
            onClick={() => {
              refetchAvailable();
              refetchLeased();
            }}
            className="bg-yellow-600 hover:bg-yellow-700"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh Data
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  // Available Numbers Component
  const AvailableNumbers = () => (
    <div className="space-y-4">
      {loadingAvailable ? (
        <div className="text-center py-12">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-yellow-600" />
          <p className="text-gray-600">Loading available numbers...</p>
        </div>
      ) : filteredNumbers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredNumbers.map((number, index) => (
            <Card 
              key={number.id} 
              className="group relative overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-xl border-2 border-white bg-white shadow-md"
              style={{
                animationDelay: `${index * 50}ms`,
                animation: 'fadeInUp 0.6s ease-out forwards'
              }}
            >
              {/* Phone Number Header */}
              <div className="text-center mb-4 pt-6">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Phone className="h-5 w-5 text-yellow-600" />
                  <h3 className="font-bold text-xl text-black font-mono">
                    {number.phoneNumber}
                  </h3>
                </div>
                <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
                  <Globe className="h-4 w-4" />
                  <span>{number.country}</span>
                  {number.city && (
                    <>
                      <span>•</span>
                      <span>{number.city}</span>
                    </>
                  )}
                </div>
              </div>

              {/* Status Badge */}
              <div className="flex justify-center mb-4">
                <Badge variant="secondary" className="px-3 py-1 text-sm font-medium">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Available
                </Badge>
              </div>

              {/* Pricing Information */}
              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600 flex items-center gap-1">
                    <DollarSign className="h-4 w-4" />
                    Monthly
                  </span>
                  <span className="font-bold text-lg text-black">
                    ${number.monthlyPrice}
                  </span>
                </div>
                {number.setupFee && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Setup Fee</span>
                    <span className="font-semibold text-black">${number.setupFee}</span>
                  </div>
                )}
              </div>

              {/* Features */}
              <div className="flex flex-wrap gap-2 mb-6 justify-center">
                {number.isTollFree && (
                  <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                    <Shield className="h-3 w-3 mr-1" />
                    Toll Free
                  </Badge>
                )}
                {number.supportsSMS && (
                  <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                    <MessageSquare className="h-3 w-3 mr-1" />
                    SMS
                  </Badge>
                )}
                {number.supportsVoice && (
                  <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
                    <PhoneCall className="h-3 w-3 mr-1" />
                    Voice
                  </Badge>
                )}
              </div>

              {/* Action Button */}
              <Button
                onClick={() => handleLeaseNumber(number.phoneNumber)}
                disabled={leaseNumberMutation.isPending}
                className="w-full bg-gradient-to-r from-yellow-600 to-amber-600 hover:from-yellow-700 hover:to-amber-700 text-white font-semibold py-3 transition-all duration-200 transform hover:scale-105"
              >
                {leaseNumberMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Leasing...
                  </>
                ) : (
                  <>
                    <Zap className="h-4 w-4 mr-2" />
                    Lease Number
                  </>
                )}
              </Button>

              {/* Hover Effects */}
              <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/5 to-amber-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <div className="max-w-md mx-auto">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Phone className="h-12 w-12 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-black mb-2">No numbers found</h3>
            <p className="text-gray-600 mb-4">
              Try adjusting your country filter to find available numbers.
            </p>
            <Button
              variant="outline"
              onClick={() => setFilters({ country: 'all' })}
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Clear Filter
            </Button>
          </div>
        </div>
      )}
    </div>
  );

  // User's Leased Numbers Component
  const UserLeasedNumbers = () => (
    <div className="space-y-4">
      {loadingLeased ? (
        <div className="text-center py-12">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-yellow-600" />
          <p className="text-gray-600">Loading your leased numbers...</p>
        </div>
      ) : userLeasedNumbers && userLeasedNumbers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {userLeasedNumbers.map((number, index) => (
            <Card 
              key={number.id} 
              className="group relative overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-xl border-2 border-white bg-white shadow-md"
              style={{
                animationDelay: `${index * 50}ms`,
                animation: 'fadeInUp 0.6s ease-out forwards'
              }}
            >
              {/* Status Badge - Fixed padding */}
              <div className="absolute top-3 right-3 z-10">
                <Badge variant="default" className="bg-yellow-600 text-white px-2 py-1 text-xs">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Leased
                </Badge>
              </div>

              {/* Phone Number Header */}
              <div className="text-center mb-4 pt-12">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Phone className="h-5 w-5 text-yellow-600" />
                  <h3 className="font-bold text-xl text-black font-mono">
                    {number.phoneNumber}
                  </h3>
                </div>
                <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
                  <Globe className="h-4 w-4" />
                  <span>{number.country}</span>
                  {number.city && (
                    <>
                      <span>•</span>
                      <span>{number.city}</span>
                    </>
                  )}
                </div>
              </div>

              {/* Lease Information */}
              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 flex items-center gap-1">
                      <DollarSign className="h-4 w-4" />
                      Monthly
                    </span>
                    <span className="font-bold text-lg text-black">
                      ${number.monthlyPrice}
                    </span>
                  </div>
                  
                  {number.expiresAt && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600 flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        Expires
                      </span>
                      <span className="font-semibold text-black">
                        {new Date(number.expiresAt).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Features */}
              <div className="flex flex-wrap gap-2 mb-6 justify-center">
                {number.isTollFree && (
                  <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                    <Shield className="h-3 w-3 mr-1" />
                    Toll Free
                  </Badge>
                )}
                {number.supportsSMS && (
                  <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                    <MessageSquare className="h-3 w-3 mr-1" />
                    SMS
                  </Badge>
                )}
                {number.supportsVoice && (
                  <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
                    <PhoneCall className="h-3 w-3 mr-1" />
                    Voice
                  </Badge>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 mb-4">
                <Button
                  variant="outline"
                  onClick={() => handleRenewLease(number.phoneNumber)}
                  disabled={renewLeaseMutation.isPending}
                  className="flex-1 bg-white border-white text-yellow-700 hover:bg-yellow-50 hover:scale-105 transition-all duration-200 shadow-md hover:shadow-lg py-2"
                >
                  {renewLeaseMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Renewing...
                    </>
                  ) : (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Renew
                    </>
                  )}
                </Button>
                
                <Button
                  variant="outline"
                  onClick={() => handleReleaseNumber(number.phoneNumber)}
                  disabled={releaseNumberMutation.isPending}
                  className="flex-1 bg-white border-white text-red-700 hover:bg-red-50 hover:scale-105 transition-all duration-200 shadow-md hover:shadow-lg py-2"
                >
                  {releaseNumberMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Releasing...
                    </>
                  ) : (
                    <>
                      <AlertCircle className="h-4 w-4 mr-2" />
                      Release
                    </>
                  )}
                </Button>
              </div>

              {/* Hover Effects */}
              <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/5 to-amber-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <div className="max-w-md mx-auto">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Phone className="h-12 w-12 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-black mb-2">No leased numbers yet</h3>
            <p className="text-gray-600 mb-4">
              Start by leasing a number from the available numbers tab to get started with SMS campaigns.
            </p>
            <Button
              onClick={() => setSelectedTab('available')}
              className="bg-yellow-600 hover:bg-yellow-700"
            >
              <Eye className="h-4 w-4 mr-2" />
              Browse Available Numbers
            </Button>
          </div>
        </div>
      )}
    </div>
  );

  // User's Twilio Numbers Component
  const UserTwilioNumbers = () => (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-lg font-semibold text-black">Your Twilio Numbers</h3>
          <p className="text-gray-600">Manage your own Twilio phone numbers with custom credentials</p>
        </div>
        <Button 
          onClick={() => setIsAddTwilioModalOpen(true)}
          className="bg-yellow-600 hover:bg-yellow-700"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Twilio Number
        </Button>
      </div>

      {loadingTwilio ? (
        <div className="text-center py-12">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-yellow-600" />
          <p className="text-gray-600">Loading your Twilio numbers...</p>
        </div>
      ) : userTwilioNumbers?.data && userTwilioNumbers.data.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {userTwilioNumbers.data.map((number: any, index: number) => (
            <Card 
              key={number.id} 
              className="group relative overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-xl border-2 border-white bg-white shadow-md"
              style={{
                animationDelay: `${index * 50}ms`,
                animation: 'fadeInUp 0.6s ease-out forwards'
              }}
            >
              {/* Status Badge */}
              <div className="absolute top-3 right-3 z-10">
                <Badge variant="default" className="bg-blue-600 text-white px-2 py-1 text-xs">
                  <Settings className="h-3 w-3 mr-1" />
                  Twilio
                </Badge>
              </div>

              {/* Phone Number Header */}
              <div className="text-center mb-4 pt-12">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Phone className="h-5 w-5 text-blue-600" />
                  <h3 className="font-bold text-xl text-black font-mono">
                    {number.phoneNumber}
                  </h3>
                </div>
                <div className="text-sm text-gray-600">
                  {number.accountName || 'My Twilio Number'}
                </div>
              </div>

              {/* Account Information */}
              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <div className="space-y-2">
                  <div className="text-sm">
                    <span className="text-gray-600">Account SID: </span>
                    <span className="font-mono text-black text-xs">{number.twilioAccountSid?.substring(0, 8)}...</span>
                  </div>
                  <div className="text-sm">
                    <span className="text-gray-600">Type: </span>
                    <span className="text-black">Custom Credentials</span>
                  </div>
                  {number.lastUsedAt && (
                    <div className="text-sm">
                      <span className="text-gray-600">Last Used: </span>
                      <span className="text-black">{new Date(number.lastUsedAt).toLocaleDateString()}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Features */}
              <div className="flex flex-wrap gap-2 mb-6 justify-center">
                {number.supportsSMS && (
                  <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                    <MessageSquare className="h-3 w-3 mr-1" />
                    SMS
                  </Badge>
                )}
                {number.supportsVoice && (
                  <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
                    <PhoneCall className="h-3 w-3 mr-1" />
                    Voice
                  </Badge>
                )}
              </div>

              {/* Action Button */}
              <Button
                variant="outline"
                onClick={() => handleRemoveTwilioNumber(number.id)}
                disabled={removeTwilioNumberMutation.isPending}
                className="w-full bg-white border-white text-red-700 hover:bg-red-50 hover:scale-105 transition-all duration-200 shadow-md hover:shadow-lg py-2"
              >
                {removeTwilioNumberMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Removing...
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4 mr-2" />
                    Remove Number
                  </>
                )}
              </Button>

              {/* Hover Effects */}
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <div className="max-w-md mx-auto">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Settings className="h-12 w-12 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-black mb-2">No Twilio numbers yet</h3>
            <p className="text-gray-600 mb-4">
              Add your own Twilio phone numbers with custom credentials to use them for SMS campaigns.
            </p>
            <Button
              onClick={() => setIsAddTwilioModalOpen(true)}
              className="bg-yellow-600 hover:bg-yellow-700"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Your First Number
            </Button>
          </div>
        </div>
      )}
    </div>
  );

  // Statistics Component
  const Statistics = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <Card className="bg-white border-2 border-white shadow-md hover:shadow-lg hover:scale-[1.02] transition-all duration-200">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Available Numbers</p>
              <p className="text-3xl font-bold text-black">{statistics?.availableNumbers || 0}</p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
              <Phone className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card className="bg-white border-2 border-white shadow-md hover:shadow-lg hover:scale-[1.02] transition-all duration-200">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Your Leased Numbers</p>
              <p className="text-3xl font-bold text-black">{statistics?.leasedNumbers || 0}</p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
              <Phone className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card className="bg-white border-2 border-white shadow-md hover:shadow-lg hover:scale-[1.02] transition-all duration-200">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Your Twilio Numbers</p>
              <p className="text-3xl font-bold text-black">{statistics?.twilioNumbers || 0}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <Settings className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card className="bg-white border-2 border-white shadow-md hover:shadow-lg hover:scale-[1.02] transition-all duration-200">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Total Numbers</p>
              <p className="text-3xl font-bold text-black">{statistics?.totalNumbers || 0}</p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
              <Phone className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="min-h-screen bg-white p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-yellow-500 to-amber-600 rounded-full mb-4">
            <Phone className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-black">
            SMS Number Leasing
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Browse and lease premium SMS phone numbers for your marketing campaigns, or add your own Twilio numbers with custom credentials.
          </p>
        </div>

        {/* Statistics */}
        <Statistics />

        {/* Main Content */}
        <Card className="border-2 border-white shadow-xl bg-white hover:shadow-2xl hover:scale-[1.01] transition-all duration-300">
          <CardContent className="p-8">
            <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
              <TabsList className="grid w-full grid-cols-3 mb-8 bg-gray-100 p-1 rounded-lg">
                <TabsTrigger 
                  value="available" 
                  className="data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-yellow-600 rounded-md py-3"
                >
                  <Phone className="h-4 w-4 mr-2" />
                  Available Numbers
                  <Badge variant="secondary" className="ml-2">
                    {filteredNumbers.length}
                  </Badge>
                </TabsTrigger>
                <TabsTrigger 
                  value="leased" 
                  className="data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-yellow-600 rounded-md py-3"
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Your Leased Numbers
                  <Badge variant="secondary" className="ml-2">
                    {userLeasedNumbers?.length || 0}
                  </Badge>
                </TabsTrigger>
                <TabsTrigger 
                  value="twilio" 
                  className="data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-blue-600 rounded-md py-3"
                >
                  <Settings className="h-4 w-4 mr-2" />
                  Your Twilio Numbers
                  <Badge variant="secondary" className="ml-2">
                    {userTwilioNumbers?.data?.length || 0}
                  </Badge>
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="available" className="space-y-6">
                <FilterSection />
                <AvailableNumbers />
              </TabsContent>
              
              <TabsContent value="leased" className="space-y-6">
                <UserLeasedNumbers />
              </TabsContent>

              <TabsContent value="twilio" className="space-y-6">
                <UserTwilioNumbers />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      {/* Twilio Modal - Moved outside to prevent flickering */}
      <Dialog open={isAddTwilioModalOpen} onOpenChange={setIsAddTwilioModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Your Twilio Number</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="phoneNumber">Phone Number</Label>
              <Input
                id="phoneNumber"
                placeholder="+1234567890"
                value={twilioFormData.phoneNumber}
                onChange={(e) => setTwilioFormData(prev => ({ ...prev, phoneNumber: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="accountSid">Account SID</Label>
              <Input
                id="accountSid"
                placeholder="AC..."
                value={twilioFormData.accountSid}
                onChange={(e) => setTwilioFormData(prev => ({ ...prev, accountSid: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="authToken">Auth Token</Label>
              <Input
                id="authToken"
                type="password"
                placeholder="..."
                value={twilioFormData.authToken}
                onChange={(e) => setTwilioFormData(prev => ({ ...prev, authToken: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="accountName">Account Name (Optional)</Label>
              <Input
                id="accountName"
                placeholder="My Business Account"
                value={twilioFormData.accountName}
                onChange={(e) => setTwilioFormData(prev => ({ ...prev, accountName: e.target.value }))}
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={handleTestCredentials}
                disabled={testCredentialsMutation.isPending}
                className="flex-1"
              >
                <TestTube className="h-4 w-4 mr-2" />
                Test Credentials
              </Button>
              <Button
                onClick={handleAddTwilioNumber}
                disabled={addOwnTwilioNumberMutation.isPending}
                className="flex-1 bg-yellow-600 hover:bg-yellow-700"
              >
                {addOwnTwilioNumberMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Adding...
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Number
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Lease Confirmation Modal */}
      <Dialog open={isLeaseModalOpen} onOpenChange={setIsLeaseModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Lease</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-gray-600">
              You are about to lease the number <span className="font-semibold text-black">{selectedNumberForLease}</span>.
            </p>
            <div>
              <Label htmlFor="leaseDuration">Lease Duration (Days)</Label>
              <Select
                value={leaseFormData.leaseDuration.toString()}
                onValueChange={(value) => setLeaseFormData(prev => ({ ...prev, leaseDuration: parseInt(value, 10) }))}
              >
                <SelectTrigger className="border-2 focus:border-yellow-500">
                  <SelectValue placeholder="Select duration" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="30">30 Days</SelectItem>
                  <SelectItem value="60">60 Days</SelectItem>
                  <SelectItem value="90">90 Days</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {/* Removed custom Twilio credentials inputs; credentials are sourced from lease model */}
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsLeaseModalOpen(false)}>Cancel</Button>
              <Button onClick={handleConfirmLease} disabled={leaseNumberMutation.isPending}>
                {leaseNumberMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Leasing...
                  </>
                ) : (
                  <>
                    <Zap className="h-4 w-4 mr-2" />
                    Confirm Lease
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Custom CSS for animations */}
      <style jsx>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
