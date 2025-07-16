"use client"

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { CheckCircle, AlertCircle, Loader2, Bot, MessageSquare, Settings, Zap, Link, ExternalLink, ArrowRight, ArrowLeft, ChevronRight } from 'lucide-react'
import { toast } from 'sonner'
import { useValidateManyChatCredentials, ManyChatPageInfo, useGetManyChatFlows, ManyChatFlow, ManyChatFolder } from '@/src/features/manychat'

// ManyChat connection schema
const manychatSchema = z.object({
  apiKey: z.string().min(1, 'ManyChat API key is required')
})

// Form validation schema
const formSchema = z.object({
  businessType: z.enum(['Coach', 'Real Estate', 'Medical', 'SaaS', 'Other'], {
    required_error: 'Please select a business type'
  }),
  ctaKeyword: z.string().min(1, 'CTA keyword is required'),
  goalType: z.enum(['Book Call', 'Buy Now', 'Free Audit', 'Subscribe'], {
    required_error: 'Please select a goal type'
  }),
  assetLink: z.string().url('Please enter a valid URL').min(1, 'Asset link is required'),
  calendlyUrl: z.string().url('Please enter a valid URL').optional().or(z.literal('')),
  aiPromptCustomization: z.string().min(10, 'AI prompt must be at least 10 characters long')
})

type ManyChatData = z.infer<typeof manychatSchema>
type FormData = z.infer<typeof formSchema>

const businessTypes = [
  { value: 'Coach', label: 'Coach', description: 'Life coaches, business coaches, fitness coaches', icon: '👨‍💼' },
  { value: 'Real Estate', label: 'Real Estate', description: 'Real estate agents and brokers', icon: '🏠' },
  { value: 'Medical', label: 'Medical', description: 'Healthcare providers and medical practices', icon: '🏥' },
  { value: 'SaaS', label: 'SaaS', description: 'Software and technology companies', icon: '💻' },
  { value: 'Other', label: 'Other', description: 'Other business types', icon: '🏢' }
]

const goalTypes = [
  { value: 'Book Call', label: 'Book Call', description: 'Schedule a consultation or discovery call', icon: '📞' },
  { value: 'Buy Now', label: 'Buy Now', description: 'Direct purchase or sales conversion', icon: '💰' },
  { value: 'Free Audit', label: 'Free Audit', description: 'Free assessment or evaluation', icon: '🔍' },
  { value: 'Subscribe', label: 'Subscribe', description: 'Newsletter or service subscription', icon: '📧' }
]

const formSteps = [
  { id: 'businessType', title: 'What type of business are you?', description: 'This helps us customize your AI agent' },
  { id: 'ctaKeyword', title: 'What keyword should trigger your agent?', description: 'Users will DM this word to start a conversation' },
  { id: 'goalType', title: 'What\'s your main goal?', description: 'What do you want visitors to do?' },
  { id: 'assetLink', title: 'Where should we send qualified leads?', description: 'Link to your main offer or landing page' },
  { id: 'calendlyUrl', title: 'Do you have a booking link?', description: 'Optional: Calendly or checkout URL' },
  { id: 'aiPromptCustomization', title: 'Customize your AI personality', description: 'How should your agent behave and respond?' }
]

export default function InboundAgentPage() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const [successCta, setSuccessCta] = useState('')
  const [isManyChatConnected, setIsManyChatConnected] = useState(false)
  const [manyChatData, setManyChatData] = useState<{ apiKey: string; pageId: string; pageInfo?: ManyChatPageInfo } | null>(null)
  const [showConnectPopover, setShowConnectPopover] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)
  const [formData, setFormData] = useState<Partial<FormData>>({})
  const [flows, setFlows] = useState<ManyChatFlow[]>([])
  const [folders, setFolders] = useState<ManyChatFolder[]>([])

  // ManyChat validation hook
  const validateManyChatMutation = useValidateManyChatCredentials()
  const getFlowsMutation = useGetManyChatFlows()

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
    trigger
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      businessType: undefined,
      ctaKeyword: '',
      goalType: undefined,
      assetLink: '',
      calendlyUrl: '',
      aiPromptCustomization: ''
    }
  })

  const watchedCtaKeyword = watch('ctaKeyword')

  const handleManyChatConnection = async (data: ManyChatData) => {
    try {
      const result = await validateManyChatMutation.mutateAsync({
        apiKey: data.apiKey
      })

      if (result.success && result.pageInfo) {
        setManyChatData({
          apiKey: data.apiKey,
          pageId: result.pageInfo.id,
          pageInfo: result.pageInfo
        })
        setIsManyChatConnected(true)
        setShowConnectPopover(false)
        
        // Fetch flows after successful connection
        try {
          const flowsResult = await getFlowsMutation.mutateAsync(data.apiKey)
          if (flowsResult.success && flowsResult.flows) {
            setFlows(flowsResult.flows)
            setFolders(flowsResult.folders || [])
            toast.success('Flows loaded successfully!', {
              description: `Found ${flowsResult.flows.length} flows and ${flowsResult.folders?.length || 0} folders`
            })
          }
        } catch (flowsError) {
          console.error('Error fetching flows:', flowsError)
          // Don't fail the connection if flows fail to load
        }
        
        toast.success('ManyChat connected successfully!', {
          description: `Connected to ${result.pageInfo.name} (${result.pageInfo.followers_count || 0} followers)`
        })
      } else {
        toast.error('Failed to connect ManyChat', {
          description: result.message || 'Please check your API key and try again.'
        })
      }
    } catch (error) {
      console.error('Error connecting ManyChat:', error)
      toast.error('Failed to connect ManyChat', {
        description: 'Please check your API key and try again.'
      })
    }
  }

  const handleStepChange = async (direction: 'next' | 'prev') => {
    if (direction === 'next') {
      const currentField = formSteps[currentStep].id as keyof FormData
      const isValid = await trigger(currentField)
      
      if (isValid) {
        setCurrentStep(prev => Math.min(prev + 1, formSteps.length - 1))
      }
    } else {
      setCurrentStep(prev => Math.max(prev - 1, 0))
    }
  }

  const handleFieldChange = (field: keyof FormData, value: any) => {
    setValue(field, value)
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true)
    
    try {
      // Simulate API call for agent deployment
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // Set success state
      setSuccessCta(data.ctaKeyword)
      setShowSuccessModal(true)
      
      // Show success toast
      toast.success('Agent deployed successfully!', {
        description: `Your Instagram AI DM agent is now live. DM "${data.ctaKeyword}" to test it.`
      })
      
      // Reset form after success
      reset()
      setCurrentStep(0)
      setFormData({})
    } catch (error) {
      console.error('Error deploying agent:', error)
      toast.error('Failed to deploy agent', {
        description: 'Please try again or contact support if the issue persists.'
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const renderStep = () => {
    const step = formSteps[currentStep]
    
    switch (step.id) {
      case 'businessType':
        return (
          <div className="space-y-6">
            <div className="grid gap-4">
              {businessTypes.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => handleFieldChange('businessType', type.value)}
                  className={`p-6 rounded-xl border-2 transition-all duration-200 hover:shadow-md ${
                    formData.businessType === type.value
                      ? 'border-blue-500 bg-blue-50 shadow-md'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center space-x-4">
                    <div className="text-3xl">{type.icon}</div>
                    <div className="flex-1 text-left">
                      <h3 className="font-semibold text-gray-900">{type.label}</h3>
                      <p className="text-sm text-gray-600">{type.description}</p>
                    </div>
                    {formData.businessType === type.value && (
                      <CheckCircle className="h-6 w-6 text-blue-500" />
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )

      case 'ctaKeyword':
        return (
          <div className="space-y-6">
            <div className="text-center space-y-4">
              <div className="text-4xl mb-4">💬</div>
              <div className="max-w-md mx-auto">
                <Label htmlFor="ctaKeyword" className="text-lg font-medium">
                  What word should trigger your AI agent?
                </Label>
                <Input
                  id="ctaKeyword"
                  placeholder="e.g., START, BEGIN, HELP, INFO"
                  className="text-center text-lg py-4 mt-4"
                  {...register('ctaKeyword')}
                />
                <p className="text-sm text-gray-500 mt-2">
                  Users will DM "{watchedCtaKeyword || 'START'}" to your Instagram page
                </p>
              </div>
            </div>
          </div>
        )

      case 'goalType':
        return (
          <div className="space-y-6">
            <div className="grid gap-4">
              {goalTypes.map((goal) => (
                <button
                  key={goal.value}
                  type="button"
                  onClick={() => handleFieldChange('goalType', goal.value)}
                  className={`p-6 rounded-xl border-2 transition-all duration-200 hover:shadow-md ${
                    formData.goalType === goal.value
                      ? 'border-green-500 bg-green-50 shadow-md'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center space-x-4">
                    <div className="text-3xl">{goal.icon}</div>
                    <div className="flex-1 text-left">
                      <h3 className="font-semibold text-gray-900">{goal.label}</h3>
                      <p className="text-sm text-gray-600">{goal.description}</p>
                    </div>
                    {formData.goalType === goal.value && (
                      <CheckCircle className="h-6 w-6 text-green-500" />
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )

      case 'assetLink':
        return (
          <div className="space-y-6">
            <div className="text-center space-y-4">
              <div className="text-4xl mb-4">🎯</div>
              <div className="max-w-md mx-auto">
                <Label htmlFor="assetLink" className="text-lg font-medium">
                  Where should we send qualified leads?
                </Label>
                <Input
                  id="assetLink"
                  type="url"
                  placeholder="https://your-landing-page.com"
                  className="text-center text-lg py-4 mt-4"
                  {...register('assetLink')}
                />
                <p className="text-sm text-gray-500 mt-2">
                  This is where your AI will direct interested prospects
                </p>
              </div>
            </div>
          </div>
        )

      case 'calendlyUrl':
        return (
          <div className="space-y-6">
            <div className="text-center space-y-4">
              <div className="text-4xl mb-4">📅</div>
              <div className="max-w-md mx-auto">
                <Label htmlFor="calendlyUrl" className="text-lg font-medium">
                  Do you have a booking link? (Optional)
                </Label>
                <Input
                  id="calendlyUrl"
                  type="url"
                  placeholder="https://calendly.com/your-link"
                  className="text-center text-lg py-4 mt-4"
                  {...register('calendlyUrl')}
                />
                <p className="text-sm text-gray-500 mt-2">
                  Leave empty if you don't have a booking system
                </p>
              </div>
            </div>
          </div>
        )

      case 'aiPromptCustomization':
        return (
          <div className="space-y-6">
            <div className="text-center space-y-4">
              <div className="text-4xl mb-4">🤖</div>
              <div className="max-w-2xl mx-auto">
                <Label htmlFor="aiPromptCustomization" className="text-lg font-medium">
                  Customize your AI personality
                </Label>
                <Textarea
                  id="aiPromptCustomization"
                  placeholder="Describe how your AI agent should behave. For example: 'You are a friendly and professional assistant. Always be helpful and concise. Ask qualifying questions to understand the customer's needs.'"
                  className="min-h-[120px] resize-none mt-4"
                  {...register('aiPromptCustomization')}
                />
                <p className="text-sm text-gray-500 mt-2">
                  This will define your AI's tone, personality, and behavior
                </p>
              </div>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center space-x-2">
            <Bot className="h-8 w-8 text-blue-600" />
            <h1 className="text-4xl font-bold text-gray-900">Inbound Agent</h1>
          </div>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Create your Instagram AI DM agent in just a few steps
          </p>
        </div>
      </div>

      {/* ManyChat Connection */}
      {!isManyChatConnected ? (
        <div className="max-w-2xl mx-auto px-6">
          <Card className="border-2 border-dashed border-purple-200 bg-white/80 backdrop-blur-sm">
            <CardContent className="p-8 text-center">
              <div className="space-y-6">
                <div className="text-6xl mb-4">🔗</div>
                <h2 className="text-2xl font-bold text-gray-900">Connect ManyChat First</h2>
                <p className="text-gray-600">
                  We need to connect your ManyChat account to enable Instagram AI DM functionality
                </p>
                <Button 
                  size="lg" 
                  className="bg-purple-600 hover:bg-purple-700" 
                  disabled={validateManyChatMutation.isPending}
                  onClick={() => setShowConnectPopover(true)}
                >
                  {validateManyChatMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Connecting...
                    </>
                  ) : (
                    <>
                      <Link className="mr-2 h-4 w-4" />
                      Connect ManyChat
                    </>
                  )}
                </Button>
                <Dialog open={showConnectPopover} onOpenChange={setShowConnectPopover}>
                  <DialogContent className="w-[500px] p-0 border-0 shadow-2xl bg-white/95 backdrop-blur-sm max-w-[90vw]">
                    <div className="relative overflow-hidden">
                      {/* Background Pattern */}
                      <div className="absolute inset-0 bg-gradient-to-br from-purple-50 via-white to-blue-50 opacity-50" />
                      <div className="absolute top-0 right-0 w-32 h-32 bg-purple-200 rounded-full -translate-y-16 translate-x-16 opacity-20" />
                      <div className="absolute bottom-0 left-0 w-24 h-24 bg-blue-200 rounded-full translate-y-12 -translate-x-12 opacity-20" />
                      
                      {/* Content */}
                      <div className="relative p-8">
                        {/* Header */}
                        <div className="text-center mb-8">
                          <div className="text-5xl mb-4">🔗</div>
                          <h3 className="text-2xl font-bold text-gray-900 mb-2">
                            Connect ManyChat
                          </h3>
                          <p className="text-gray-600 text-lg">
                            Enter your ManyChat API key to enable Instagram AI DM functionality
                          </p>
                        </div>

                        {/* Form */}
                        <form onSubmit={(e) => {
                          e.preventDefault()
                          const formData = new FormData(e.currentTarget)
                          const apiKey = formData.get('apiKey') as string
                          
                          const result = manychatSchema.safeParse({ apiKey })
                          if (result.success) {
                            handleManyChatConnection(result.data)
                          } else {
                            toast.error('Invalid input', {
                              description: result.error.errors[0].message
                            })
                          }
                        }} className="space-y-6">
                          
                          {/* API Key Input */}
                          <div className="space-y-3">
                            <Label htmlFor="apiKey" className="text-sm font-medium text-gray-700">
                              ManyChat API Key
                            </Label>
                            <div className="relative">
                              <Input
                                id="apiKey"
                                name="apiKey"
                                type="password"
                                placeholder="Enter your ManyChat API key"
                                className="text-center text-lg py-4 font-mono bg-white/80 border-2 border-gray-200 focus:border-purple-500 focus:ring-purple-500/20 transition-all duration-200"
                                required
                              />
                              <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                                <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse" />
                              </div>
                            </div>
                            <p className="text-xs text-gray-500 text-center">
                              Get your API key from the ManyChat dashboard
                            </p>
                          </div>

                          {/* Info Box */}
                          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                            <div className="flex items-start space-x-3">
                              <div className="text-blue-600 mt-0.5">
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                                </svg>
                              </div>
                              <div className="text-sm text-blue-800">
                                <p className="font-medium mb-1">How to get your API key:</p>
                                <ol className="list-decimal list-inside space-y-1 text-xs">
                                  <li>Log into your ManyChat account</li>
                                  <li>Go to Settings → API</li>
                                  <li>Copy your API key</li>
                                </ol>
                              </div>
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="flex items-center justify-between pt-4">
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => setShowConnectPopover(false)}
                              disabled={validateManyChatMutation.isPending}
                              className="flex items-center space-x-2 border-gray-300 hover:bg-gray-50"
                            >
                              <ArrowLeft className="h-4 w-4" />
                              Cancel
                            </Button>
                            
                            <Button
                              type="submit"
                              disabled={validateManyChatMutation.isPending}
                              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-8 py-2"
                            >
                              {validateManyChatMutation.isPending ? (
                                <>
                                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                  Connecting...
                                </>
                              ) : (
                                <>
                                  <Link className="mr-2 h-4 w-4" />
                                  Connect Account
                                </>
                              )}
                            </Button>
                          </div>
                        </form>

                        {/* Footer */}
                        <div className="mt-6 pt-4 border-t border-gray-200">
                          <div className="flex items-center justify-center space-x-4 text-xs text-gray-500">
                            <div className="flex items-center space-x-1">
                              <CheckCircle className="h-3 w-3 text-green-500" />
                              <span>Secure connection</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <CheckCircle className="h-3 w-3 text-green-500" />
                              <span>Instant setup</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <CheckCircle className="h-3 w-3 text-green-500" />
                              <span>Free integration</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        /* Connected Status */
        <div className="max-w-4xl mx-auto px-6 mb-8">
          <Card className="border-green-200 bg-green-50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <div>
                    <p className="font-medium text-green-800">
                      ManyChat Connected - {manyChatData?.pageInfo?.name}
                    </p>
                    <p className="text-sm text-green-600">
                      Page ID: {manyChatData?.pageId}
                    </p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setIsManyChatConnected(false)
                    setManyChatData(null)
                    toast.info('ManyChat disconnected')
                  }}
                >
                  Disconnect
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Flows Display Section */}
      {isManyChatConnected && flows.length > 0 && (
        <div className="max-w-4xl mx-auto px-6 mb-8">
          <Card>
            <CardHeader>
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <MessageSquare className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <CardTitle className="text-xl">ManyChat Flows</CardTitle>
                  <CardDescription>
                    Your existing ManyChat flows with folders
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Flows with Folders ({flows.filter(flow => flow.folder_id > 0).length})
                </h3>
                <div className="space-y-2">
                  {flows
                    .filter(flow => flow.folder_id > 0)
                    .map((flow) => (
                      <div key={flow.ns} className="p-3 bg-gray-50 rounded-lg border">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-gray-900">{flow.name}</p>
                            <p className="text-sm text-gray-500">ID: {flow.ns}</p>
                          </div>
                          <Badge variant="secondary" className="text-xs">
                            Folder: {flow.folder_id}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  {flows.filter(flow => flow.folder_id > 0).length === 0 && (
                    <p className="text-sm text-gray-500 italic">No flows with folders found</p>
                  )}
                </div>
              </div>

              {/* Refresh Button */}
              <div className="mt-6 pt-4 border-t">
                <Button
                  variant="outline"
                  onClick={async () => {
                    if (manyChatData?.apiKey) {
                      try {
                        const flowsResult = await getFlowsMutation.mutateAsync(manyChatData.apiKey)
                        if (flowsResult.success && flowsResult.flows) {
                          setFlows(flowsResult.flows)
                          setFolders(flowsResult.folders || [])
                          toast.success('Flows refreshed!', {
                            description: `Updated ${flowsResult.flows.filter(f => f.folder_id > 0).length} flows with folders`
                          })
                        }
                      } catch (error) {
                        toast.error('Failed to refresh flows', {
                          description: 'Please try again later.'
                        })
                      }
                    }
                  }}
                  disabled={getFlowsMutation.isPending}
                  className="flex items-center space-x-2"
                >
                  {getFlowsMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Refreshing...
                    </>
                  ) : (
                    <>
                      <MessageSquare className="h-4 w-4" />
                      Refresh Flows
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Typeform-style Form */}
      {isManyChatConnected && (
        <div className="max-w-4xl mx-auto px-6">
          <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl">
            <CardContent className="p-8">
              {/* Progress Bar */}
              <div className="mb-8">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">
                    Step {currentStep + 1} of {formSteps.length}
                  </span>
                  <span className="text-sm text-gray-500">
                    {Math.round(((currentStep + 1) / formSteps.length) * 100)}% complete
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${((currentStep + 1) / formSteps.length) * 100}%` }}
                  />
                </div>
              </div>

              {/* Step Content */}
              <div className="min-h-[400px] flex flex-col">
                <div className="flex-1">
                  <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold text-gray-900 mb-2">
                      {formSteps[currentStep].title}
                    </h2>
                    <p className="text-gray-600 text-lg">
                      {formSteps[currentStep].description}
                    </p>
                  </div>
                  
                  {renderStep()}
                  
                  {/* Error Display */}
                  {errors[formSteps[currentStep].id as keyof FormData] && (
                    <Alert variant="destructive" className="mt-4">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        {errors[formSteps[currentStep].id as keyof FormData]?.message}
                      </AlertDescription>
                    </Alert>
                  )}
                </div>

                {/* Navigation */}
                <div className="flex items-center justify-between pt-8 border-t">
                  <Button
                    variant="outline"
                    onClick={() => handleStepChange('prev')}
                    disabled={currentStep === 0}
                    className="flex items-center space-x-2"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Previous
                  </Button>
                  
                  <div className="flex items-center space-x-2">
                    {currentStep < formSteps.length - 1 ? (
                      <Button
                        onClick={() => handleStepChange('next')}
                        className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                      >
                        Next
                        <ChevronRight className="ml-2 h-4 w-4" />
                      </Button>
                    ) : (
                      <Button
                        onClick={handleSubmit(onSubmit)}
                        disabled={isSubmitting}
                        className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700"
                        size="lg"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Deploying Agent...
                          </>
                        ) : (
                          <>
                            <Zap className="mr-2 h-4 w-4" />
                            Deploy Agent
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Success Modal */}
      <Dialog open={showSuccessModal} onOpenChange={setShowSuccessModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <span>Agent Deployed Successfully</span>
            </DialogTitle>
            <DialogDescription>
              Your Instagram AI DM agent has been deployed successfully. 
              DM <span className="font-mono bg-gray-100 px-2 py-1 rounded">{successCta}</span> to your IG page to test it.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end space-x-2">
            <Button
              variant="outline"
              onClick={() => setShowSuccessModal(false)}
            >
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
} 