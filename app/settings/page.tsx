"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Calendar, Mail, MessageSquare, User, Key, BellRing, Sparkles, Loader2, Upload, Trash2 } from "lucide-react"
import { useUserProfile, useUpdateProfile, useChangePassword } from "@/src/features/user-settings"
import { toast } from "sonner"
import { useWhiteLabelSettings, useUpdateWhiteLabelSettings, useUploadLogo } from '@/src/features/white-label';
import { ColorScheme } from '@/src/features/white-label/calls';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("account")
  
  // Profile form state
  const [profileForm, setProfileForm] = useState({
    name: "",
    email: ""
  })
  
  // Password form state
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  })
  
  // White Label state
  const [whiteLabelForm, setWhiteLabelForm] = useState({
    isActive: false,
    colorScheme: 'light' as 'light' | 'dark' | 'custom',
    customColors: {
      primary: '#3B82F6',
      secondary: '#6B7280',
      sidebarIcon: '#10B981',
      background: '#FFFFFF',
      text: '#1F2937'
    }
  })
  
  const [selectedLogoFile, setSelectedLogoFile] = useState<File | null>(null)
  
  // Loading states
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false)
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  
  // API hooks
  const { data: profileData, isLoading: isLoadingProfile, error: profileError } = useUserProfile()
  const updateProfileMutation = useUpdateProfile()
  const changePasswordMutation = useChangePassword()
  
  // White Label hooks
  const { data: whiteLabelData, isLoading: whiteLabelLoading } = useWhiteLabelSettings()
  const updateWhiteLabelMutation = useUpdateWhiteLabelSettings()
  const uploadLogoMutation = useUploadLogo()
  
  // Load profile data when it's available
  useEffect(() => {
    if (profileData?.data?.user) {
      const user = profileData.data.user
      setProfileForm({
        name: user.name || "",
        email: user.email || "",
      })
    }
  }, [profileData])

  // Load white label data when it's available
  useEffect(() => {
    if (whiteLabelData?.data) {
      const settings = whiteLabelData.data
      setWhiteLabelForm(prev => ({
        ...prev,
        isActive: settings.isActive,
        colorScheme: 'custom', // Since we're loading custom colors, set to custom
        customColors: {
          primary: settings.colorScheme.primary || '#3B82F6',
          secondary: settings.colorScheme.secondary || '#6B7280',
          sidebarIcon: settings.colorScheme.accent || '#10B981', // Map from backend accent to frontend sidebarIcon
          background: settings.colorScheme.background || '#FFFFFF',
          text: settings.colorScheme.text || '#1F2937'
        }
      }))
    }
  }, [whiteLabelData])
  
  // Handle profile form changes
  const handleProfileChange = (field: string, value: string) => {
    setProfileForm(prev => ({
      ...prev,
      [field]: value
    }))
  }
  
  // Handle password form changes
  const handlePasswordChange = (field: string, value: string) => {
    setPasswordForm(prev => ({
      ...prev,
      [field]: value
    }))
  }
  
  // Handle profile update
  const handleUpdateProfile = async () => {
    if (!profileForm.name.trim()) {
      toast.error("Please provide a name to update")
      return
    }
    
    setIsUpdatingProfile(true)
    
    try {
      const updateData = {
        name: profileForm.name.trim()
      }
      
      await updateProfileMutation.mutateAsync(updateData)
    } catch (error) {
      // Error is handled by the mutation hook
    } finally {
      setIsUpdatingProfile(false)
    }
  }
  
  // Handle password change
  const handleChangePassword = async () => {
    if (!passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
      toast.error("Please fill in all password fields")
      return
    }
    
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error("New passwords do not match")
      return
    }
    
    if (passwordForm.newPassword.length < 6) {
      toast.error("New password must be at least 6 characters long")
      return
    }
    
    setIsChangingPassword(true)
    
    try {
      await changePasswordMutation.mutateAsync({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      })
      
      // Clear password form on success
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      })
    } catch (error) {
      // Error is handled by the mutation hook
    } finally {
      setIsChangingPassword(false)
    }
  }

  // White Label handlers
  const handleWhiteLabelChange = (field: string, value: any) => {
    if (field === 'customColors') {
      setWhiteLabelForm(prev => ({
        ...prev,
        customColors: { ...prev.customColors, ...value }
      }))
    } else {
      setWhiteLabelForm(prev => ({ ...prev, [field]: value }))
    }
  }

  const handleLogoFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setSelectedLogoFile(file)
    }
  }

  const handleLogoUpload = async () => {
    if (!selectedLogoFile) {
      toast.error('Please select a logo file first')
      return
    }

    try {
      await uploadLogoMutation.mutateAsync(selectedLogoFile)
      toast.success('Logo uploaded successfully!')
      setSelectedLogoFile(null)
      // Reset file input
      const fileInput = document.getElementById('white-label-logo') as HTMLInputElement
      if (fileInput) fileInput.value = ''
    } catch (error) {
      toast.error('Failed to upload logo')
    }
  }

  const handleSaveWhiteLabel = async () => {
    try {
      const colorScheme = whiteLabelForm.colorScheme === 'custom' 
        ? JSON.stringify({
            primary: whiteLabelForm.customColors.primary,
            secondary: whiteLabelForm.customColors.secondary,
            accent: whiteLabelForm.customColors.sidebarIcon, // Map frontend sidebarIcon to backend accent
            background: whiteLabelForm.customColors.background,
            text: whiteLabelForm.customColors.text
          })
        : whiteLabelForm.colorScheme

      await updateWhiteLabelMutation.mutateAsync({
        isActive: whiteLabelForm.isActive,
        colorScheme
      })
      
      toast.success('White label settings saved successfully!')
    } catch (error) {
      toast.error('Failed to save white label settings')
    }
  }
  
  // Get initials for avatar
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  if (isLoadingProfile) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (profileError) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-red-500 mb-4">Failed to load profile</div>
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Tabs defaultValue="account" value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid grid-cols-2 w-full md:w-auto">
          <TabsTrigger value="account">Account</TabsTrigger>
          <TabsTrigger value="white-label">White Label</TabsTrigger>
        </TabsList>

        <TabsContent value="account" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>Update your account information and profile settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-col md:flex-row gap-6">
                <div className="flex flex-col items-center space-y-3">
                  <Avatar className="h-24 w-24">
                    <AvatarFallback>{getInitials(profileForm.name)}</AvatarFallback>
                  </Avatar>
                  <Button variant="outline" size="sm">
                    Change Avatar
                  </Button>
                </div>
                <div className="flex-1 space-y-4">
                    <div className="space-y-2">
                    <Label htmlFor="name">Name</Label>
                    <Input 
                      id="name" 
                      value={profileForm.name}
                      onChange={(e) => handleProfileChange("name", e.target.value)}
                      placeholder="Enter your name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input 
                      id="email" 
                      type="email" 
                      value={profileForm.email}
                      disabled
                      className="bg-gray-50"
                    />
                    <p className="text-xs text-gray-500">Email address cannot be changed</p>
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-end">
              <Button 
                onClick={handleUpdateProfile}
                disabled={isUpdatingProfile}
              >
                {isUpdatingProfile ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  'Save Changes'
                )}
              </Button>
            </CardFooter>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Password & Security</CardTitle>
              <CardDescription>Manage your password and security settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="current-password">Current Password</Label>
                <Input 
                  id="current-password" 
                  type="password" 
                  value={passwordForm.currentPassword}
                  onChange={(e) => handlePasswordChange("currentPassword", e.target.value)}
                  placeholder="Enter your current password"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="new-password">New Password</Label>
                  <Input 
                    id="new-password" 
                    type="password" 
                    value={passwordForm.newPassword}
                    onChange={(e) => handlePasswordChange("newPassword", e.target.value)}
                    placeholder="Enter new password"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm-password">Confirm New Password</Label>
                  <Input 
                    id="confirm-password" 
                    type="password" 
                    value={passwordForm.confirmPassword}
                    onChange={(e) => handlePasswordChange("confirmPassword", e.target.value)}
                    placeholder="Confirm new password"
                  />
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-end">
              <Button 
                onClick={handleChangePassword}
                disabled={isChangingPassword}
              >
                {isChangingPassword ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Changing Password...
                  </>
                ) : (
                  'Change Password'
                )}
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="white-label" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>White Label Settings</CardTitle>
              <CardDescription>Customize your application's branding and appearance</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* White Label Toggle */}
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="white-label-toggle">Enable White Label</Label>
                  <p className="text-sm text-gray-500">Replace Outspark branding with your own</p>
                </div>
                <Switch
                  id="white-label-toggle"
                  checked={whiteLabelForm.isActive}
                  onCheckedChange={(checked) => handleWhiteLabelChange('isActive', checked)}
                />
              </div>

              <Separator />

              {/* Logo Section */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Logo</Label>
                  
                  {/* Current Logo Display */}
                  {whiteLabelData?.data?.logoUrl && (
                    <div className="flex items-center space-x-4 p-4 border rounded-lg">
                      <img 
                        src={whiteLabelData.data.logoUrl} 
                        alt="Current Logo" 
                        className="h-16 w-auto object-contain"
                      />
                      <div className="flex-1">
                        <p className="text-sm font-medium">Current Logo</p>
                        <p className="text-xs text-gray-500">Your custom logo is currently active</p>
                      </div>
                    </div>
                  )}

                  {/* Logo Upload */}
                  <div className="flex items-center space-x-2">
                    <Input 
                      id="white-label-logo" 
                      type="file" 
                      accept="image/*"
                      onChange={handleLogoFileChange}
                      disabled={!whiteLabelForm.isActive}
                    />
                    <Button 
                      variant="outline" 
                      size="icon" 
                      onClick={handleLogoUpload} 
                      disabled={!selectedLogoFile || !whiteLabelForm.isActive || uploadLogoMutation.isPending}
                    >
                      {uploadLogoMutation.isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Upload className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                  <p className="text-xs text-gray-500">
                    Upload a new logo to replace the default one. Supported formats: JPEG, PNG, SVG (max 5MB)
                  </p>
                  </div>
                </div>

                <Separator />

              {/* Color Scheme Section */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="white-label-color-scheme">Color Scheme</Label>
                  <Select 
                    value={whiteLabelForm.colorScheme} 
                    onValueChange={(value) => handleWhiteLabelChange('colorScheme', value)}
                    disabled={!whiteLabelForm.isActive}
                  >
                    <SelectTrigger id="white-label-color-scheme">
                      <SelectValue placeholder="Select color scheme" />
                        </SelectTrigger>
                        <SelectContent>
                      <SelectItem value="light">Light</SelectItem>
                      <SelectItem value="dark">Dark</SelectItem>
                      <SelectItem value="custom">Custom</SelectItem>
                        </SelectContent>
                      </Select>
                  <p className="text-xs text-gray-500">Choose a default color scheme for your application.</p>
                </div>

                {/* Custom Colors */}
                {whiteLabelForm.colorScheme === 'custom' && (
                  <div className="space-y-4 p-4 border rounded-lg bg-gray-50">
                    <Label className="text-sm font-medium">Custom Colors</Label>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="primary-color" className="text-xs">Primary Color (Fixed)</Label>
                        <div className="flex items-center space-x-2">
                          <Input 
                            id="primary-color" 
                            type="color" 
                            value={whiteLabelForm.customColors.primary} 
                            onChange={(e) => handleWhiteLabelChange('customColors', { primary: e.target.value })}
                            className="w-12 h-8 p-1"
                            disabled
                          />
                          <Input 
                            value={whiteLabelForm.customColors.primary}
                            onChange={(e) => handleWhiteLabelChange('customColors', { primary: e.target.value })}
                            className="flex-1"
                            disabled
                          />
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="secondary-color" className="text-xs">Secondary Color (Fixed)</Label>
                        <div className="flex items-center space-x-2">
                          <Input 
                            id="secondary-color" 
                            type="color" 
                            value={whiteLabelForm.customColors.secondary} 
                            onChange={(e) => handleWhiteLabelChange('customColors', { secondary: e.target.value })}
                            className="w-12 h-8 p-1"
                            disabled
                          />
                          <Input 
                            value={whiteLabelForm.customColors.secondary}
                            onChange={(e) => handleWhiteLabelChange('customColors', { secondary: e.target.value })}
                            className="flex-1"
                            disabled
                          />
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="sidebar-icon-color" className="text-xs">Sidebar Icon Color</Label>
                        <div className="flex items-center space-x-2">
                          <Input 
                            id="sidebar-icon-color" 
                            type="color" 
                            value={whiteLabelForm.customColors.sidebarIcon} 
                            onChange={(e) => handleWhiteLabelChange('customColors', { sidebarIcon: e.target.value })}
                            className="w-12 h-8 p-1"
                          />
                          <Input 
                            value={whiteLabelForm.customColors.sidebarIcon}
                            onChange={(e) => handleWhiteLabelChange('customColors', { sidebarIcon: e.target.value })}
                            className="flex-1"
                          />
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="background-color" className="text-xs">Background Color (Fixed)</Label>
                        <div className="flex items-center space-x-2">
                          <Input 
                            id="background-color" 
                            type="color" 
                            value={whiteLabelForm.customColors.background} 
                            onChange={(e) => handleWhiteLabelChange('customColors', { background: e.target.value })}
                            className="w-12 h-8 p-1"
                            disabled
                          />
                          <Input 
                            value={whiteLabelForm.customColors.background}
                            onChange={(e) => handleWhiteLabelChange('customColors', { background: e.target.value })}
                            className="flex-1"
                            disabled
                          />
                        </div>
                      </div>
                </div>
                  </div>
                )}
              </div>
            </CardContent>
            <CardFooter className="flex justify-end">
              <Button 
                onClick={handleSaveWhiteLabel} 
                disabled={whiteLabelLoading || updateWhiteLabelMutation.isPending}
              >
                {updateWhiteLabelMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  'Save White Label Settings'
                )}
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
