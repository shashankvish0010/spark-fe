"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Loader2, Upload } from "lucide-react"
import { useWhiteLabelSettings, useUpdateWhiteLabelSettings, useUploadLogo } from '@/src/features/white-label'
import { toast } from "sonner"

export function WhiteLabelSettings() {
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
  
  const { data: whiteLabelData, isLoading: whiteLabelLoading } = useWhiteLabelSettings()
  const updateWhiteLabelMutation = useUpdateWhiteLabelSettings()
  const uploadLogoMutation = useUploadLogo()

  useEffect(() => {
    if (whiteLabelData?.data) {
      const settings = whiteLabelData.data
      setWhiteLabelForm(prev => ({
        ...prev,
        isActive: settings.isActive,
        colorScheme: 'custom',
        customColors: {
          primary: settings.colorScheme.primary || '#3B82F6',
          secondary: settings.colorScheme.secondary || '#6B7280',
          sidebarIcon: settings.colorScheme.accent || '#10B981',
          background: settings.colorScheme.background || '#FFFFFF',
          text: settings.colorScheme.text || '#1F2937'
        }
      }))
    }
  }, [whiteLabelData])
  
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
            accent: whiteLabelForm.customColors.sidebarIcon,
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

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>White Label Settings</CardTitle>
          <CardDescription>Customize your application's branding and appearance</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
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

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Logo</Label>
              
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

            {whiteLabelForm.colorScheme === 'custom' && (
              <div className="space-y-4 p-4 border rounded-lg bg-gray-50">
                <Label className="text-sm font-medium">Custom Colors</Label>
                <div className="grid grid-cols-2 gap-4">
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
    </div>
  )
}
