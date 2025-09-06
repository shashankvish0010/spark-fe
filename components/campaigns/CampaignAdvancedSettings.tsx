"use client"

import React, { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Save, Loader2, Sparkles, Target, GitBranch, Edit, AlertCircle, Globe } from "lucide-react"
import { useUpdateCampaignAdvanced, useCampaignEditStatus } from "@/src/features/campaign-settings"
import { useRouter } from "next/navigation"
import { useIcpSubmissions } from "@/features/icp"
import { CustomForm } from "@/components/CustomForm"
import { toast } from "sonner"

export enum SupportedLanguage {
  ENGLISH = 'English',
  ALBANIAN = 'Albanian',
  AMHARIC = 'Amharic',
  ARABIC = 'Arabic',
  ARMENIAN = 'Armenian',
  BENGALI = 'Bengali',
  BOSNIAN = 'Bosnian',
  BULGARIAN = 'Bulgarian',
  BURMESE = 'Burmese',
  CATALAN = 'Catalan',
  CHINESE = 'Chinese',
  CROATIAN = 'Croatian',
  CZECH = 'Czech',
  DANISH = 'Danish',
  DUTCH = 'Dutch',
  ESTONIAN = 'Estonian',
  FINNISH = 'Finnish',
  FRENCH = 'French',
  GEORGIAN = 'Georgian',
  GERMAN = 'German',
  GREEK = 'Greek',
  GUJARATI = 'Gujarati',
  HINDI = 'Hindi',
  HUNGARIAN = 'Hungarian',
  ICELANDIC = 'Icelandic',
  INDONESIAN = 'Indonesian',
  ITALIAN = 'Italian',
  JAPANESE = 'Japanese',
  KANNADA = 'Kannada',
  KAZAKH = 'Kazakh',
  KOREAN = 'Korean',
  LATVIAN = 'Latvian',
  LITHUANIAN = 'Lithuanian',
  MACEDONIAN = 'Macedonian',
  MALAY = 'Malay',
  MALAYALAM = 'Malayalam',
  MARATHI = 'Marathi',
  MONGOLIAN = 'Mongolian',
  NORWEGIAN = 'Norwegian',
  PERSIAN = 'Persian',
  POLISH = 'Polish',
  PORTUGUESE = 'Portuguese',
  PUNJABI = 'Punjabi',
  ROMANIAN = 'Romanian',
  RUSSIAN = 'Russian',
  SERBIAN = 'Serbian',
  SLOVAK = 'Slovak',
  SLOVENIAN = 'Slovenian',
  SOMALI = 'Somali',
  SPANISH = 'Spanish',
  SWAHILI = 'Swahili',
  SWEDISH = 'Swedish',
  TAGALOG = 'Tagalog',
  TAMIL = 'Tamil',
  TELUGU = 'Telugu',
  THAI = 'Thai',
  TURKISH = 'Turkish',
  UKRAINIAN = 'Ukrainian',
  URDU = 'Urdu',
  VIETNAMESE = 'Vietnamese'
}

interface CampaignAdvancedSettingsProps {
  campaign: any
}

export function CampaignAdvancedSettings({ campaign }: CampaignAdvancedSettingsProps) {
  const [formData, setFormData] = useState({
    aiResponses: campaign?.config?.aiResponses ?? true,
    trackEngagement: campaign?.config?.trackEngagement ?? true,
    language: campaign?.config?.language ?? SupportedLanguage.ENGLISH,
  })

  // Track original values to detect changes
  const [originalData, setOriginalData] = useState({
    aiResponses: campaign?.config?.aiResponses ?? true,
    trackEngagement: campaign?.config?.trackEngagement ?? true,
    language: campaign?.config?.language ?? SupportedLanguage.ENGLISH,
  })

  // Track if any changes have been made
  const [hasChanges, setHasChanges] = useState(false)

  // Add ICP form state
  const [showIcpForm, setShowIcpForm] = useState(false)
  const [icpFormCompleted, setIcpFormCompleted] = useState(false)

  const router = useRouter()

  // Use the new hook
  const updateAdvanced = useUpdateCampaignAdvanced(campaign?.id || '')
  
  // Check campaign edit status
  const { data: editStatus, isLoading: isLoadingEditStatus } = useCampaignEditStatus(campaign?.id || '')
  
  // Check ICP submission status
  const { data: icpSubmissions } = useIcpSubmissions(campaign?.id)

  // Populate form when campaign data loads
  useEffect(() => {
    if (campaign) {
      const initialData = {
        aiResponses: campaign.config?.aiResponses ?? true,
        trackEngagement: campaign.config?.trackEngagement ?? true,
        language: campaign.config?.language ?? SupportedLanguage.ENGLISH,
      }
      setFormData(initialData)
      setOriginalData(initialData)
      setHasChanges(false)
    }
  }, [campaign])
  
  // Check if ICP form is completed for this campaign
  useEffect(() => {
    if (icpSubmissions && icpSubmissions.length > 0) {
      setIcpFormCompleted(true)
    } else {
      setIcpFormCompleted(false)
    }
  }, [icpSubmissions])

  // Check for changes whenever formData changes
  useEffect(() => {
    const hasFormChanges = 
      formData.aiResponses !== originalData.aiResponses ||
      formData.trackEngagement !== originalData.trackEngagement ||
      formData.language !== originalData.language
    
    setHasChanges(hasFormChanges)
  }, [formData, originalData])

  const handleAdvancedSettingChange = (setting: string, value: boolean) => {
    if (setting === "aiResponses" && value && !icpFormCompleted) {
      // Show ICP form first
      setShowIcpForm(true)
      return
    }
    
    setFormData(prev => ({
      ...prev,
      [setting]: value
    }))
  }
  
  // Handle ICP form completion
  const handleIcpFormComplete = () => {
    setShowIcpForm(false)
    setIcpFormCompleted(true)
    // Enable AI responses after ICP completion
    setFormData(prev => ({
      ...prev,
      aiResponses: true
    }))
    toast.success('ICP form completed! AI responses are now enabled.')
  }

  const handleSave = async () => {
    if (!campaign?.id) {
      console.error('Campaign ID is required')
      return
    }

    try {
      await updateAdvanced.mutateAsync({
        aiResponses: formData.aiResponses,
        trackEngagement: formData.trackEngagement,
        language: formData.language,
      })
      
      // Update original data after successful save
      setOriginalData(formData)
      setHasChanges(false)
    } catch (error) {
      // Error handling is done in the hook
      console.error('Failed to update advanced settings:', error)
    }
  }

  const handleEditSequence = () => {
    if (!campaign?.id) return
    
    // Check if editing is allowed before navigating
    if (!canEditSequence) {
      toast.error(editStatus?.message || "Campaign is running, cannot edit sequence")
      return
    }
    
    // Navigate to sequencer with edit mode
    router.push(`/sequencer?campaignId=${campaign.id}&mode=edit`)
  }

  // Determine campaign execution status based on API response
  const getCampaignExecutionStatus = () => {
    if (!campaign) return 'unknown'
    
    // If we have edit status from API, use that
    if (editStatus !== undefined) {
      return editStatus.canEdit ? 'fresh' : 'executed'
    }
    
    // Fallback to local logic if API is still loading
    const hasExecution = campaign.lastExecution || campaign.nextExecution
    const isRunning = campaign.status === 'running'
    const isCompleted = campaign.status === 'completed'
    
    if (isRunning || isCompleted || hasExecution) {
      return 'executed' // Campaign has been executed, limited editing
    }
    
    return 'fresh' // Fresh campaign, full editing allowed
  }

  const executionStatus = getCampaignExecutionStatus()
  const isFreshCampaign = executionStatus === 'fresh'
  const canEditSequence = editStatus?.canEdit ?? (executionStatus === 'fresh')

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Advanced Settings</CardTitle>
          <CardDescription>Fine-tune your campaign behavior</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            {/* Campaign Language Setting */}
            <div className="p-4 rounded-xl bg-gray-50">
              <div className="flex items-center space-x-3 mb-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Globe className="h-5 w-5 text-blue-600" />
                </div>
                <div className="space-y-0.5">
                  <div className="text-sm font-medium text-gray-900">Campaign Language</div>
                  <p className="text-sm text-gray-500">
                    Select the language for your campaign messages
                  </p>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="language">Language</Label>
                <Select 
                  value={formData.language} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, language: value as SupportedLanguage }))}
                >
                  <SelectTrigger id="language">
                    <SelectValue placeholder="Select language" />
                  </SelectTrigger>
                  <SelectContent className="max-h-60">
                    {Object.values(SupportedLanguage).map((language) => (
                      <SelectItem key={language} value={language}>
                        {language}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* AI Response Setting */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Sparkles className="h-5 w-5 text-purple-600" />
                </div>
                <div className="space-y-0.5">
                  <div className="text-sm font-medium text-gray-900">AI Response (Coming Soon)</div>
                  <p className="text-sm text-gray-500">
                    Enable AI-powered response generation
                    {!icpFormCompleted && (
                      <span className="text-amber-600 block mt-1">
                        ICP form completion required
                      </span>
                    )}
                  </p>
                </div>
              </div>
              <Checkbox
                checked={Boolean(formData.aiResponses)}
                onCheckedChange={(checked) => handleAdvancedSettingChange("aiResponses", Boolean(checked))}
                // disabled={!icpFormCompleted && formData.aiResponses}
                disabled
              />
            </div>

            {/* Track Engagement Setting */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <Target className="h-5 w-5 text-orange-600" />
                </div>
                <div className="space-y-0.5">
                  <div className="text-sm font-medium text-gray-900">Track Engagement</div>
                  <p className="text-sm text-gray-500">
                    Monitor opens, clicks, and other engagement metrics
                  </p>
                </div>
              </div>
              <Checkbox
                checked={Boolean(formData.trackEngagement)}
                onCheckedChange={(checked) => handleAdvancedSettingChange("trackEngagement", Boolean(checked))}
              />
            </div>

            {/* Note about other settings */}
            <div className="p-4 bg-blue-50 rounded-xl">
              <div className="text-sm text-blue-800">
                <p>Note: Some advanced settings like Auto-stop on Reply and Channel Spacing are automatically enabled for optimal campaign performance and cannot be modified.</p>
              </div>
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex justify-end">
          <Button 
            onClick={handleSave} 
            disabled={updateAdvanced.isPending || !hasChanges} 
            className="rounded-xl bg-yellow-500 hover:bg-yellow-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            {updateAdvanced.isPending ? (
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

      {/* Campaign Sequence Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GitBranch className="h-5 w-5 text-green-600" />
            Campaign Sequence
          </CardTitle>
          <CardDescription>Configure the sequence of messages in your campaign</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Execution Status Badge */}
          <div className="flex items-center gap-2">
            <Badge 
              variant={canEditSequence ? "default" : "secondary"}
              className={canEditSequence ? "bg-green-100 text-green-800" : "bg-orange-100 text-orange-800"}
            >
              {canEditSequence ? "Editable Campaign" : "Running Campaign"}
            </Badge>
            {!canEditSequence && (
              <div className="flex items-center gap-1 text-xs text-orange-600">
                <AlertCircle className="h-3 w-3" />
                {isLoadingEditStatus ? "Checking status..." : "Sequence editing disabled"}
              </div>
            )}
          </div>

          {/* Sequence Info */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-green-200 rounded-lg">
                <GitBranch className="h-5 w-5 text-lime-500" />
              </div>
              <div className="space-y-0.5">
                <div className="text-sm font-medium text-gray-900">Campaign Sequence</div>
                <p className="text-sm text-gray-500">
                  {canEditSequence 
                    ? "Create or edit the complete sequence of messages for your campaign"
                    : "Sequence editing is disabled while campaign is running"
                  }
                </p>
                {campaign?.sequence && (
                  <div className="text-xs text-blue-600 mt-1">
                    Sequence has {campaign.sequence.nodes?.length || 0} nodes configured
                  </div>
                )}
              </div>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              className="rounded-xl"
              onClick={handleEditSequence}
              disabled={!canEditSequence || isLoadingEditStatus}
              title={!canEditSequence ? editStatus?.message || "Campaign is running, cannot edit sequence" : "Edit campaign sequence"}
            >
              <Edit className="h-4 w-4 mr-2" />
              {isLoadingEditStatus ? "Checking..." : "Edit Sequence"}
            </Button>
          </div>

          {/* Editing Permissions Info */}
          {!canEditSequence && (
            <div className="p-4 bg-orange-50 rounded-xl border border-orange-200">
              <div className="flex items-start gap-2">
                <AlertCircle className="h-5 w-5 text-orange-600 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-orange-800">
                  <p className="font-medium mb-1">Sequence Editing Disabled</p>
                  <p className="text-xs">
                    {editStatus?.message || "Campaign is running, cannot edit sequence. Sequence structure, timing, and flow cannot be modified to maintain campaign integrity."}
                  </p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* ICP Form Modal */}
      {showIcpForm && (
        <CustomForm
          campaignId={campaign?.id || ''}
          isOpen={showIcpForm}
          onOpenChange={setShowIcpForm}
          onFormComplete={handleIcpFormComplete}
          onFormClose={() => setShowIcpForm(false)}
        />
      )}
    </div>
  )
}
