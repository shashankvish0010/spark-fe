"use client"

import { useState, useEffect, useRef } from 'react'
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { CheckCircle, AlertCircle, Loader2, Bot, MessageSquare, Settings, Zap, Link, ExternalLink, ArrowRight, ArrowLeft, ChevronRight } from 'lucide-react'
import { toast } from 'sonner'
import { useValidateManyChatCredentials, ManyChatPageInfo, useGetManyChatFlows, ManyChatFlow, ManyChatFolder, useSubmitManyChatTypeform, useCheckManyChatStatus, useDisconnectManyChat } from '@/src/features/manychat';
import { getStoredUser } from '@/features/auth/hooks';

// ManyChat connection schema
const manychatSchema = z.object({
  apiKey: z.string().min(1, 'ManyChat API key is required'),
  pageId: z.string().optional()
})

// Form validation schema
const formSchema = z.object({
  businessType: z.string().min(1, 'Please select or enter a business type'),
  goalType: z.string().min(1, 'Please select or enter a goal type'),
  assetLink: z.string().url('Please enter a valid URL').min(1, 'Asset link is required'),
  calendlyUrl: z.string().url('Please enter a valid URL').optional().or(z.literal('')),
  aiPromptCustomization: z.string().optional().or(z.literal('')),
  useDefaultPrompt: z.boolean().default(true),
  caseStudies: z.string().optional().or(z.literal('')),
  customBusinessType: z.string().optional(),
  customGoalType: z.string().optional()
})

type ManyChatData = z.infer<typeof manychatSchema>
type FormData = z.infer<typeof formSchema>

const businessTypes = [
  { value: 'Coach- Life coaches, business coaches, fitness coaches', label: 'Coach', description: 'Life coaches, business coaches, fitness coaches', icon: '👨‍💼' },
  { value: 'Real Estate- Real estate agents and brokers', label: 'Real Estate', description: 'Real estate agents and brokers', icon: '🏠' },
  { value: 'Medical- Healthcare providers and medical practices', label: 'Medical', description: 'Healthcare providers and medical practices', icon: '🏥' },
  { value: 'SaaS- Software and technology companies', label: 'SaaS', description: 'Software and technology companies', icon: '💻' },
  { value: 'Other', label: 'Other', description: 'Other business types', icon: '🏢', isCustom: true }
]

const goalTypes = [
  { value: 'Book Call- Schedule a consultation or discovery call', label: 'Book Call', description: 'Schedule a consultation or discovery call', icon: '📞' },
  { value: 'Buy Now- Direct purchase or sales conversion', label: 'Buy Now', description: 'Direct purchase or sales conversion', icon: '💰' },
  { value: 'Free Audit- Free assessment or evaluation', label: 'Free Audit', description: 'Free assessment or evaluation', icon: '🔍' },
  { value: 'Subscribe- Newsletter or service subscription', label: 'Subscribe', description: 'Newsletter or service subscription', icon: '📧' },
  { value: 'Other', label: 'Other', description: 'Other goal types', icon: '🎯', isCustom: true }
]

const formSteps = [
  { id: 'businessType', title: 'What type of business are you?', description: 'This helps us customize your AI agent' },
  { id: 'goalType', title: 'What\'s your main goal?', description: 'What do you want visitors to do?' },
  { id: 'assetLink', title: 'Where should we send qualified leads?', description: 'Link to your main offer or landing page' },
  { id: 'calendlyUrl', title: 'Do you have a booking link?', description: 'Optional: Calendly or checkout URL' },
  { id: 'caseStudies', title: 'Add your case studies', description: 'Share success stories for social proof' },
  { id: 'aiPromptCustomization', title: 'Customize your AI personality', description: 'How should your agent behave and respond?' }
]

export default function InboundAgentPage() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const [isLoadingStatus, setIsLoadingStatus] = useState(true)
  const [deployedAgentData, setDeployedAgentData] = useState<{
    agentId: string;
    webhookUrl: string;
    status: string;
  } | null>(null)
  const [isManyChatConnected, setIsManyChatConnected] = useState(false)
  const [manyChatData, setManyChatData] = useState<{ 
    apiKey: string; 
    pageId: string; 
    pageName: string;
    flows: ManyChatFlow[];
    pageInfo?: ManyChatPageInfo 
  } | null>(null)
  const [showConnectPopover, setShowConnectPopover] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)
  const [formData, setFormData] = useState<Partial<FormData>>({
    useDefaultPrompt: true
  })
  const [flows, setFlows] = useState<ManyChatFlow[]>([])
  const [folders, setFolders] = useState<ManyChatFolder[]>([])
  const [customBusinessType, setCustomBusinessType] = useState('')
  const [customGoalType, setCustomGoalType] = useState('')
  const formInitializedRef = useRef(false)

  // ManyChat validation hook
  const validateManyChatCredentialsMutation = useValidateManyChatCredentials()
  const getManyChatFlowsMutation = useGetManyChatFlows()
  const submitTypeformMutation = useSubmitManyChatTypeform()
  const checkManyChatStatusMutation = useCheckManyChatStatus()
  const disconnectManyChatMutation = useDisconnectManyChat()

  // Check user status on page load
  useEffect(() => {
    const checkUserStatus = async () => {
      const user = getStoredUser();
      if (!user?.id) return;

      try {
        setIsLoadingStatus(true);
        const response = await checkManyChatStatusMutation.mutateAsync(user.id);
        
        if (response.success) {
          if (response.hasManyChatConnection) {
            setIsManyChatConnected(true);
            
            // Set ManyChat data if available
            if (response.userData) {
              setManyChatData({
                apiKey: '', // We don't store API keys in the response for security
                pageId: response.userData.pageId,
                pageName: '', // We'll get this from the API if needed
                flows: []
              });
            }

            if (response.hasFormData) {
              // User has complete form data, show webhook setup
              setDeployedAgentData({
                agentId: `agent_${Date.now()}_${Math.random().toString(36).substring(7)}`,
                webhookUrl: `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/v1/manychat/webhook`,
                status: 'active'
              });
            } else {
              // User has ManyChat connection but incomplete form data, start from typeform
              setCurrentStep(0);
              
              // Pre-fill form data if available
              if (response.userData) {
                console.log('🔄 [STATUS] Raw userData from API:', response.userData);
                
                const prefillData: Partial<FormData> = {};
                if (response.userData.businessType) prefillData.businessType = response.userData.businessType as any;
                if (response.userData.goal) prefillData.goalType = response.userData.goal as any;
                if (response.userData.offerPageUrl) prefillData.assetLink = response.userData.offerPageUrl;
                if (response.userData.calendlyUrl) prefillData.calendlyUrl = response.userData.calendlyUrl;
                if (response.userData.caseStudies) prefillData.caseStudies = response.userData.caseStudies;
                if (response.userData.prompt) {
                  prefillData.aiPromptCustomization = response.userData.prompt;
                  prefillData.useDefaultPrompt = false;
                }
                
                console.log('🔄 [STATUS] Processed prefillData:', prefillData);
                setFormData(prefillData);
                
                // Set form values
                Object.entries(prefillData).forEach(([key, value]) => {
                  setValue(key as keyof FormData, value);
                });
                
                // Handle custom types if they exist
                if (response.userData.businessType && response.userData.businessType.startsWith('Other-')) {
                  const customType = response.userData.businessType.replace('Other-', '');
                  setCustomBusinessType(customType);
                  console.log('🔄 [STATUS] Set custom business type:', customType);
                }
                if (response.userData.goal && response.userData.goal.startsWith('Other-')) {
                  const customType = response.userData.goal.replace('Other-', '');
                  setCustomGoalType(customType);
                  console.log('🔄 [STATUS] Set custom goal type:', customType);
                }
                
                console.log('🔄 [STATUS] Form data setup completed');
              } else {
                console.log('🔄 [STATUS] No userData available in response');
              }
            }
          } else {
            // No ManyChat connection, show connection step
            setIsManyChatConnected(false);
            setCurrentStep(0);
            setDeployedAgentData(null);
            setManyChatData(null);
            setFormData({
              useDefaultPrompt: true
            });
            setFlows([]);
            setFolders([]);
            setCustomBusinessType('');
            setCustomGoalType('');
            reset();
            
            // Show the ManyChat connection popover
            setShowConnectPopover(true);
          }
        }
      } catch (error) {
        console.error('Error checking user status:', error);
        // Default to showing connection step on error
        setIsManyChatConnected(false);
        setCurrentStep(0);
        setDeployedAgentData(null);
        setManyChatData(null);
        setFormData({
          useDefaultPrompt: true
        });
        setFlows([]);
        setFolders([]);
        setCustomBusinessType('');
        setCustomGoalType('');
        reset();
        
        // Show the ManyChat connection popover
        setShowConnectPopover(true);
      } finally {
        setIsLoadingStatus(false);
      }
    };

    checkUserStatus();
  }, []);

  // Separate function to refresh user status
  const refreshUserStatus = async () => {
    const user = getStoredUser();
    if (!user?.id) return;

    try {
      const response = await checkManyChatStatusMutation.mutateAsync(user.id);
      
      if (response.success && !response.hasManyChatConnection) {
        // User has been disconnected, reset states
        setIsManyChatConnected(false);
        setDeployedAgentData(null);
        setManyChatData(null);
        setFormData({
          useDefaultPrompt: true
        });
        setFlows([]);
        setFolders([]);
        setCustomBusinessType('');
        setCustomGoalType('');
        reset();
        setShowConnectPopover(true);
      }
    } catch (error) {
      console.error('Error refreshing user status:', error);
    }
  };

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
      goalType: undefined,
      assetLink: '',
      calendlyUrl: '',
      aiPromptCustomization: '',
      useDefaultPrompt: true,
      caseStudies: '',
      customBusinessType: '',
      customGoalType: ''
    }
  })

  // Set default prompt only once when component initializes
  useEffect(() => {
    if (!formData.aiPromptCustomization && formData.useDefaultPrompt) {
      const defaultPrompt = `You are a friendly Instagram DM assistant for a ${formData.businessType || '{{BusinessType}}'} business.

Your main goal is to help prospects ${formData.goalType ? formData.goalType.toLowerCase() : '{{GoalType}}'}.

When someone reaches out, respond warmly and professionally. You can share this case study: ${formData.caseStudies || '{{CaseStudies}}'}

Always provide value and direct them to: ${formData.assetLink || '{{AssetURL}}'}

If they need more help, offer a call: ${formData.calendlyUrl || '{{CalendlyURL}}'}

Remember to be conversational and helpful!`;

      setFormData(prev => ({ ...prev, aiPromptCustomization: defaultPrompt }));
      // Only call setValue if it's available (after useForm is initialized)
      if (typeof setValue === 'function') {
        setValue('aiPromptCustomization', defaultPrompt);
      }
    }
  }, [formData.businessType, formData.goalType, formData.caseStudies, formData.assetLink, formData.calendlyUrl, formData.useDefaultPrompt, formData.aiPromptCustomization]);

  // Initialize form values after useForm is ready and formData is loaded
  useEffect(() => {
    if (typeof setValue === 'function' && formData && Object.keys(formData).length > 0 && !formInitializedRef.current) {
      console.log('🔄 [INIT] Setting form values from formData:', formData);
      
      // Set all form values
      Object.entries(formData).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          console.log(`🔄 [INIT] Setting ${key} to:`, value);
          setValue(key as keyof FormData, value);
        }
      });
      
      // Set custom type values if they exist
      if (formData.customBusinessType) {
        setCustomBusinessType(formData.customBusinessType);
      }
      if (formData.customGoalType) {
        setCustomGoalType(formData.customGoalType);
      }
      
      // Mark as initialized to prevent re-running
      formInitializedRef.current = true;
      
      console.log('🔄 [INIT] Form initialization completed');
    }
  }, [setValue, formData]);

  // Update default prompt when form fields change (only when using default prompt)
  // useEffect(() => {
  //   if (formData.useDefaultPrompt) {
  //     const textarea = document.getElementById('aiPromptCustomization') as HTMLTextAreaElement;
  //     if (textarea) {
  //       const updatedPrompt = `You are a friendly Instagram DM assistant for a ${formData.businessType || '{{BusinessType}}'} business.

  // Your main goal is to help prospects ${formData.goalType ? formData.goalType.toLowerCase() : '{{GoalType}}'}.

  // When someone reaches out, respond warmly and professionally. You can share this case study: ${formData.caseStudies || '{{CaseStudies}}'}

  // Always provide value and direct them to: ${formData.assetLink || '{{AssetURL}}'}

  // If they need more help, offer a call: ${formData.calendlyUrl || '{{CalendlyURL}}'}

  // Remember to be conversational and helpful!`;
        
  //       textarea.value = updatedPrompt;
  //       // Update form state to keep it in sync
  //       setFormData(prev => ({ ...prev, aiPromptCustomization: updatedPrompt }));
  //       setValue('aiPromptCustomization', updatedPrompt);
  //     }
  //   }
  // }, [formData.businessType, formData.goalType, formData.caseStudies, formData.assetLink, formData.calendlyUrl, formData.useDefaultPrompt, setValue]);

  const handleManyChatConnection = async (data: ManyChatData) => {
    try {
      setIsSubmitting(true);

      // Get user ID
      const user = getStoredUser();
      const userId = user?.id || '';

      // Validate ManyChat credentials
      const response = await validateManyChatCredentialsMutation.mutateAsync({
        apiKey: data.apiKey,
        pageId: data.pageId,
        userId: userId
      });

      if (response.success) {
        setManyChatData({
          apiKey: data.apiKey,
          pageId: response.pageInfo?.id || data.pageId || '',
          pageName: response.pageInfo?.name || '',
          flows: []
        });

        // Get flows
        try {
          const flowsResponse = await getManyChatFlowsMutation.mutateAsync(data.apiKey);

          if (flowsResponse.success && flowsResponse.flows) {
            setManyChatData(prev => ({
              ...prev!,
              flows: flowsResponse.flows || []
            }));
          }
        } catch (flowsError) {
          console.error('Error fetching flows:', flowsError);
          // Don't fail the connection if flows fail
        }

        // Close the connection popover and set connection state
        setShowConnectPopover(false);
        setIsManyChatConnected(true);
        setCurrentStep(0); // Start from the first step (business type)

        toast.success('ManyChat connected successfully!');
      } else {
        toast.error(response.message || 'Failed to connect ManyChat');
      }
    } catch (error) {
      console.error('Error connecting ManyChat:', error);
      toast.error('Failed to connect ManyChat. Please check your credentials.');
    } finally {
      setIsSubmitting(false);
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

  const handleDisconnect = async () => {
    const user = getStoredUser();
    if (!user?.id) {
      toast.error('User not found');
      return;
    }

    try {
      const response = await disconnectManyChatMutation.mutateAsync(user.id);
      
      if (response.success) {
        toast.success('ManyChat disconnected successfully!');
        
        // Reset all states immediately
        setIsManyChatConnected(false);
        setManyChatData(null);
        setDeployedAgentData(null);
        setCurrentStep(0);
        setFormData({
          useDefaultPrompt: true
        });
        setFlows([]);
        setFolders([]);
        setCustomBusinessType('');
        setCustomGoalType('');
        reset();
        
        // Show the ManyChat connection popover
        setShowConnectPopover(true);
        
        // Refresh user status after a short delay to ensure database is updated
        setTimeout(() => {
          refreshUserStatus();
        }, 1000);
      } else {
        toast.error(response.message || 'Failed to disconnect ManyChat');
      }
    } catch (error) {
      console.error('Error disconnecting ManyChat:', error);
      toast.error('Failed to disconnect ManyChat. Please try again.');
    }
  }

  const handleFieldChange = (field: keyof FormData, value: any) => {
    setValue(field, value)
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const onSubmit = async (data: FormData) => {
    console.log('🚀 [FORM] Deploy Agent button clicked with data:', data);
    console.log('🚀 [FORM] manyChatData:', manyChatData);
    console.log('🚀 [FORM] useDefaultPrompt:', data.useDefaultPrompt);
    
    if (!manyChatData) {
      console.log('❌ [FORM] No ManyChat data available');
      toast.error('Please connect ManyChat first');
      return;
    }

    try {
      setIsSubmitting(true);
      console.log('🚀 [FORM] Starting form submission...');

      // Get user ID
      const user = getStoredUser();
      const userId = user?.id || '';
      console.log('🚀 [FORM] User ID:', userId);

      // Handle custom business type and goal type
      const finalBusinessType = data.businessType === 'Other' ? customBusinessType : data.businessType;
      const finalGoalType = data.goalType === 'Other' ? customGoalType : data.goalType;
      console.log('🚀 [FORM] Final business type:', finalBusinessType);
      console.log('🚀 [FORM] Final goal type:', finalGoalType);

      // Get custom prompt from textarea directly and update form state
      let customPrompt = '';
      if (!data.useDefaultPrompt) {
        const textarea = document.getElementById('aiPromptCustomization') as HTMLTextAreaElement;
        if (textarea) {
          customPrompt = textarea.value;
          console.log('🚀 [FORM] Custom prompt from textarea:', customPrompt);
          // Update form state to ensure it's synced
          setValue('aiPromptCustomization', customPrompt);
        } else {
          console.log('🚀 [FORM] Textarea not found, using form data:', data.aiPromptCustomization);
          customPrompt = data.aiPromptCustomization || '';
        }
      }

      console.log('🚀 [FORM] Final custom prompt to send:', customPrompt);

      // Submit typeform data using the new API
      const response = await submitTypeformMutation.mutateAsync({
        businessType: finalBusinessType,
        goalType: finalGoalType,
        assetLink: data.assetLink,
        calendlyUrl: data.calendlyUrl || '',
        aiPromptCustomization: customPrompt,
        caseStudies: data.caseStudies || '',
        pageId: manyChatData.pageId,
        userId: userId,
        useDefaultPrompt: data.useDefaultPrompt
      });

      console.log('🚀 [FORM] API response:', response);

      if (response.success) {
        // Save the final processed form data for future refills
        const finalFormData = {
          businessType: finalBusinessType,
          goalType: finalGoalType,
          assetLink: data.assetLink,
          calendlyUrl: data.calendlyUrl || '',
          aiPromptCustomization: customPrompt,
          caseStudies: data.caseStudies || '',
          useDefaultPrompt: data.useDefaultPrompt,
          customBusinessType: customBusinessType,
          customGoalType: customGoalType
        };
        
        // Update the formData state with the final processed values
        setFormData(finalFormData);
        
        // Set success state with deployed agent data
        setDeployedAgentData(response.data || null);
        setShowSuccessModal(true);
        
        // Show success toast
        toast.success('Agent deployed successfully!', {
          description: 'Your Instagram AI DM agent is now live and ready to receive messages.'
        });
      } else {
        console.log('❌ [FORM] API returned error:', response.message);
        toast.error(response.message || 'Failed to deploy agent');
      }
    } catch (error) {
      console.error('❌ [FORM] Error submitting typeform:', error);
      toast.error('Failed to deploy agent. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  const handleRefillTypeform = async () => {
    console.log('🔄 [REFILL] Refill button clicked');
    
    setDeployedAgentData(null);
    setShowSuccessModal(false);
    setCurrentStep(0);
    
    // Reset the form initialization flag to allow re-initialization
    formInitializedRef.current = false;
    
    try {
      // Get fresh data from the status API
      const user = getStoredUser();
      if (!user?.id) {
        toast.error('User not found');
        return;
      }
      
      console.log('🔄 [REFILL] Calling status API to get fresh data...');
      const response = await checkManyChatStatusMutation.mutateAsync(user.id);
      
      if (response.success && response.userData) {
        console.log('🔄 [REFILL] Fresh userData from API:', response.userData);
        
        // Process the fresh data
        const freshFormData: Partial<FormData> = {};
        if (response.userData.businessType) freshFormData.businessType = response.userData.businessType as any;
        if (response.userData.goal) freshFormData.goalType = response.userData.goal as any;
        if (response.userData.offerPageUrl) freshFormData.assetLink = response.userData.offerPageUrl;
        if (response.userData.calendlyUrl) freshFormData.calendlyUrl = response.userData.calendlyUrl;
        if (response.userData.caseStudies) freshFormData.caseStudies = response.userData.caseStudies;
        if (response.userData.prompt) {
          freshFormData.aiPromptCustomization = response.userData.prompt;
          freshFormData.useDefaultPrompt = false;
        }
        
        console.log('🔄 [REFILL] Processed fresh form data:', freshFormData);
        
        // Update the formData state with fresh data
        setFormData(freshFormData);
        
        // Reset the form to clear any existing values
        reset();
        
        // Set form values using setValue to ensure react-hook-form is updated
        Object.entries(freshFormData).forEach(([key, value]) => {
          if (value !== undefined && value !== null && value !== '') {
            console.log(`🔄 [REFILL] Setting ${key} to:`, value);
            setValue(key as keyof FormData, value);
          } else {
            console.log(`🔄 [REFILL] Skipping ${key} - value is:`, value);
          }
        });
        
        // Handle custom types if they exist
        if (response.userData.businessType && response.userData.businessType.startsWith('Other-')) {
          const customType = response.userData.businessType.replace('Other-', '');
          setCustomBusinessType(customType);
          console.log('🔄 [REFILL] Set custom business type:', customType);
        } else {
          setCustomBusinessType('');
        }
        
        if (response.userData.goal && response.userData.goal.startsWith('Other-')) {
          const customType = response.userData.goal.replace('Other-', '');
          setCustomGoalType(customType);
          console.log('🔄 [REFILL] Set custom goal type:', customType);
        } else {
          setCustomGoalType('');
        }
        
        console.log('🔄 [REFILL] Form restoration completed with fresh data');
        
        toast.success('Typeform ready for editing!', {
          description: 'Your previous details have been restored from the database and are ready for editing.'
        });
      } else {
        console.log('❌ [REFILL] No userData available in fresh API response');
        toast.error('Failed to get your previous details. Please try again.');
      }
    } catch (error) {
      console.error('❌ [REFILL] Error getting fresh data:', error);
      toast.error('Failed to get your previous details. Please try again.');
    }
  };

  const renderStep = () => {
    const step = formSteps[currentStep]
    
    switch (step.id) {
      case 'businessType':
        return (
          <div className="w-full max-w-2xl mx-auto">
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
              
              {/* Custom Business Type Input */}
              {formData.businessType === 'Other' && (
                <div className="mt-4 p-4 border-2 border-blue-200 bg-blue-50 rounded-lg">
                  <Label htmlFor="customBusinessType" className="text-sm font-medium text-gray-700 mb-2 block">
                    Please specify your business type:
                  </Label>
                  <Input
                    id="customBusinessType"
                    type="text"
                    placeholder="e.g., Consulting, E-commerce, Education..."
                    value={customBusinessType}
                    onChange={(e) => setCustomBusinessType(e.target.value)}
                    className="w-full"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Describe your business type in detail
                  </p>
                </div>
              )}
            </div>
          </div>
        )

      case 'goalType':
        return (
          <div className="w-full max-w-2xl mx-auto">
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
              
              {/* Custom Goal Type Input */}
              {formData.goalType === 'Other' && (
                <div className="mt-4 p-4 border-2 border-green-200 bg-green-50 rounded-lg">
                  <Label htmlFor="customGoalType" className="text-sm font-medium text-gray-700 mb-2 block">
                    Please specify your goal:
                  </Label>
                  <Input
                    id="customGoalType"
                    type="text"
                    placeholder="e.g., Lead Generation, Customer Support, Product Demo..."
                    value={customGoalType}
                    onChange={(e) => setCustomGoalType(e.target.value)}
                    className="w-full"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Describe what you want visitors to do
                  </p>
                  </div>
              )}
            </div>
          </div>
        )

      case 'assetLink':
        return (
          <div className="w-full max-w-md mx-auto">
            <div className="space-y-6">
              <div className="text-center space-y-4">
                <div className="text-4xl mb-4">🎯</div>
                <div>
                  <Label htmlFor="assetLink" className="text-lg font-medium">
                    Where should we send qualified leads?
                  </Label>
                  <Input
                    id="assetLink"
                    type="url"
                    placeholder="https://your-landing-page.com"
                    className="text-center text-lg py-4 mt-4"
                    value={watch('assetLink') || ''}
                    onChange={(e) => {
                      setValue('assetLink', e.target.value);
                      setFormData(prev => ({ ...prev, assetLink: e.target.value }));
                    }}
                  />
                  <p className="text-sm text-gray-500 mt-2">
                    This is where your AI will direct interested prospects
                  </p>
                </div>
              </div>
            </div>
          </div>
        )

      case 'calendlyUrl':
        return (
          <div className="w-full max-w-md mx-auto">
            <div className="space-y-6">
              <div className="text-center space-y-4">
                <div className="text-4xl mb-4">📅</div>
                <div>
                  <Label htmlFor="calendlyUrl" className="text-lg font-medium">
                    Do you have a booking link? (Optional)
                  </Label>
                  <Input
                    id="calendlyUrl"
                    type="url"
                    placeholder="https://calendly.com/your-link"
                    className="text-center text-lg py-4 mt-4"
                    value={watch('calendlyUrl') || ''}
                    onChange={(e) => {
                      setValue('calendlyUrl', e.target.value);
                      setFormData(prev => ({ ...prev, calendlyUrl: e.target.value }));
                    }}
                  />
                  <p className="text-sm text-gray-500 mt-2">
                    Leave empty if you don't have a booking system
                  </p>
                </div>
              </div>
            </div>
          </div>
        )

      case 'caseStudies':
        return (
          <div className="w-full max-w-2xl mx-auto">
            <div className="space-y-6">
              <div className="text-center space-y-4">
                <div className="text-4xl mb-4">📚</div>
                <div>
                  <Label htmlFor="caseStudies" className="text-lg font-medium">
                    Add your case studies
                  </Label>
                  <p className="text-sm text-gray-500 mt-2 mb-6">
                    Share success stories for social proof and build trust with your audience.
                  </p>
                  <Textarea
                    id="caseStudies"
                    placeholder="Share your success stories, testimonials, or key achievements. This helps potential clients understand your expertise and results."
                    className="min-h-[150px] resize-none"
                    value={watch('caseStudies') || ''}
                    onChange={(e) => {
                      setValue('caseStudies', e.target.value);
                      setFormData(prev => ({ ...prev, caseStudies: e.target.value }));
                    }}
                  />
                  <p className="text-sm text-gray-500 mt-2">
                    These will be used by your AI agent when prospects show interest in results
                  </p>
                </div>
              </div>
            </div>
          </div>
        )

      case 'aiPromptCustomization':
        return (
          <div className="w-full max-w-2xl mx-auto">
            <div className="space-y-6">
              <div className="text-center space-y-4">
                <div className="text-4xl mb-4">🤖</div>
                <div>
                  <Label className="text-lg font-medium">
                    Customize your AI personality
                  </Label>
                  <p className="text-sm text-gray-500 mt-2 mb-6">
                    Choose between default AI behavior or customize your own
                  </p>
                  
                  {/* Toggle for Default vs Custom Prompt */}
                  <div className="mb-6">
                    <Label className="text-sm font-medium">
                      AI Prompt Type
                    </Label>
                    <Select 
                      onValueChange={(value) => handleFieldChange('useDefaultPrompt', value === 'true')} 
                      value={formData.useDefaultPrompt !== false ? 'true' : 'false'}
                      defaultValue="true"
                    >
                      <SelectTrigger className="w-full mt-2">
                        <SelectValue placeholder="Select prompt type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="true">Use Default Prompt</SelectItem>
                        <SelectItem value="false">Use Custom Prompt</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Custom Prompt Textarea - Only show if not using default */}
                  {!formData.useDefaultPrompt && (
                    <div className="space-y-4">
                      <Label htmlFor="aiPromptCustomization" className="text-sm font-medium">
                        Custom AI Instructions
                      </Label>
                      <Textarea
                        id="aiPromptCustomization"
                        placeholder="Describe how your AI agent should behave. Click on variables below to insert them into your prompt."
                        className="min-h-[120px] resize-none"
                        value={formData.aiPromptCustomization || ''}
                        onChange={(e) => {
                          setValue('aiPromptCustomization', e.target.value);
                          setFormData(prev => ({ ...prev, aiPromptCustomization: e.target.value }));
                        }}
                      />
                      <p className="text-sm text-gray-500">
                        This will define your AI's tone, personality, and behavior. Available fields are pre-filled, dynamic fields (like {'{{firstName}}'}) will be populated during conversations.
                      </p>
                      
                      {/* Clickable Variables */}
                      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                        <h4 className="text-sm font-medium text-gray-900 mb-3">Click to Insert Variables</h4>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const textarea = document.getElementById('aiPromptCustomization') as HTMLTextAreaElement;
                              if (textarea) {
                                const start = textarea.selectionStart;
                                const end = textarea.selectionEnd;
                                const text = textarea.value;
                                const before = text.substring(0, start);
                                const after = text.substring(end);
                                const firstNameValue = before + '{{firstName}}' + after;
                                textarea.value = firstNameValue;
                                textarea.focus();
                                textarea.setSelectionRange(start + 11, start + 11);
                                // Update form state
                                setValue('aiPromptCustomization', firstNameValue);
                                setFormData(prev => ({ ...prev, aiPromptCustomization: firstNameValue }));
                              }
                            }}
                            className="px-2 py-1 text-xs bg-blue-100 hover:bg-blue-200 text-blue-800 rounded border border-blue-300 transition-colors"
                          >
                            {'{{firstName}}'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const textarea = document.getElementById('aiPromptCustomization') as HTMLTextAreaElement;
                              if (textarea) {
                                const start = textarea.selectionStart;
                                const end = textarea.selectionEnd;
                                const text = textarea.value;
                                const before = text.substring(0, start);
                                const after = text.substring(end);
                                const businessTypeInsert = before + '{{BusinessType}}' + after;
                                textarea.value = businessTypeInsert;
                                textarea.focus();
                                textarea.setSelectionRange(start + 15, start + 15);
                                // Update form state
                                setValue('aiPromptCustomization', businessTypeInsert);
                                setFormData(prev => ({ ...prev, aiPromptCustomization: businessTypeInsert }));
                              }
                            }}
                            className="px-2 py-1 text-xs bg-green-100 hover:bg-green-200 text-green-800 rounded border border-green-300 transition-colors"
                          >
                            {'{{BusinessType}}'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const textarea = document.getElementById('aiPromptCustomization') as HTMLTextAreaElement;
                              if (textarea) {
                                const start = textarea.selectionStart;
                                const end = textarea.selectionEnd;
                                const text = textarea.value;
                                const before = text.substring(0, start);
                                const after = text.substring(end);
                                const goalTypeInsert = before + '{{GoalType}}' + after;
                                textarea.value = goalTypeInsert;
                                textarea.focus();
                                textarea.setSelectionRange(start + 12, start + 12);
                                // Update form state
                                setValue('aiPromptCustomization', goalTypeInsert);
                                setFormData(prev => ({ ...prev, aiPromptCustomization: goalTypeInsert }));
                              }
                            }}
                            className="px-2 py-1 text-xs bg-purple-100 hover:bg-purple-200 text-purple-800 rounded border border-purple-300 transition-colors"
                          >
                            {'{{GoalType}}'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const textarea = document.getElementById('aiPromptCustomization') as HTMLTextAreaElement;
                              if (textarea) {
                                const start = textarea.selectionStart;
                                const end = textarea.selectionEnd;
                                const text = textarea.value;
                                const before = text.substring(0, start);
                                const after = text.substring(end);
                                const caseStudiesInsert = before + '{{CaseStudies}}' + after;
                                textarea.value = caseStudiesInsert;
                                textarea.focus();
                                textarea.setSelectionRange(start + 15, start + 15);
                                // Update form state
                                setValue('aiPromptCustomization', caseStudiesInsert);
                                setFormData(prev => ({ ...prev, aiPromptCustomization: caseStudiesInsert }));
                              }
                            }}
                            className="px-2 py-1 text-xs bg-yellow-100 hover:bg-yellow-200 text-yellow-800 rounded border border-yellow-300 transition-colors"
                          >
                            {'{{CaseStudies}}'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const textarea = document.getElementById('aiPromptCustomization') as HTMLTextAreaElement;
                              if (textarea) {
                                const start = textarea.selectionStart;
                                const end = textarea.selectionEnd;
                                const text = textarea.value;
                                const before = text.substring(0, start);
                                const after = text.substring(end);
                                const assetURLInsert = before + '{{AssetURL}}' + after;
                                textarea.value = assetURLInsert;
                                textarea.focus();
                                textarea.setSelectionRange(start + 12, start + 12);
                                // Update form state
                                setValue('aiPromptCustomization', assetURLInsert);
                                setFormData(prev => ({ ...prev, aiPromptCustomization: assetURLInsert }));
                              }
                            }}
                            className="px-2 py-1 text-xs bg-orange-100 hover:bg-orange-200 text-orange-800 rounded border border-orange-300 transition-colors"
                          >
                            {'{{AssetURL}}'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const textarea = document.getElementById('aiPromptCustomization') as HTMLTextAreaElement;
                              if (textarea) {
                                const start = textarea.selectionStart;
                                const end = textarea.selectionEnd;
                                const text = textarea.value;
                                const before = text.substring(0, start);
                                const after = text.substring(end);
                                const calendlyURLInsert = before + '{{CalendlyURL}}' + after;
                                textarea.value = calendlyURLInsert;
                                textarea.focus();
                                textarea.setSelectionRange(start + 15, start + 15);
                                // Update form state
                                setValue('aiPromptCustomization', calendlyURLInsert);
                                setFormData(prev => ({ ...prev, aiPromptCustomization: calendlyURLInsert }));
                              }
                            }}
                            className="px-2 py-1 text-xs bg-red-100 hover:bg-red-200 text-red-800 rounded border border-red-300 transition-colors"
                          >
                            {'{{CalendlyURL}}'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const textarea = document.getElementById('aiPromptCustomization') as HTMLTextAreaElement;
                              if (textarea) {
                                const start = textarea.selectionStart;
                                const end = textarea.selectionEnd;
                                const text = textarea.value;
                                const before = text.substring(0, start);
                                const after = text.substring(end);
                                const lastMessageInsert = before + '{{LastMessage}}' + after;
                                textarea.value = lastMessageInsert;
                                textarea.focus();
                                textarea.setSelectionRange(start + 14, start + 14);
                                // Update form state
                                setValue('aiPromptCustomization', lastMessageInsert);
                                setFormData(prev => ({ ...prev, aiPromptCustomization: lastMessageInsert }));
                              }
                            }}
                            className="px-2 py-1 text-xs bg-indigo-100 hover:bg-indigo-200 text-indigo-800 rounded border border-indigo-300 transition-colors"
                          >
                            {'{{LastMessage}}'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const textarea = document.getElementById('aiPromptCustomization') as HTMLTextAreaElement;
                              if (textarea) {
                                const start = textarea.selectionStart;
                                const end = textarea.selectionEnd;
                                const text = textarea.value;
                                const before = text.substring(0, start);
                                const after = text.substring(end);
                                const lastConversationInsert = before + '{{LastConversation}}' + after;
                                textarea.value = lastConversationInsert;
                                textarea.focus();
                                textarea.setSelectionRange(start + 19, start + 19);
                                // Update form state
                                setValue('aiPromptCustomization', lastConversationInsert);
                                setFormData(prev => ({ ...prev, aiPromptCustomization: lastConversationInsert }));
                              }
                            }}
                            className="px-2 py-1 text-xs bg-pink-100 hover:bg-pink-200 text-pink-800 rounded border border-pink-300 transition-colors"
                          >
                            {'{{LastConversation}}'}
                          </button>
                        </div>
                        <div className="mt-3 p-2 bg-blue-50 border border-blue-200 rounded">
                          <p className="text-xs text-blue-800">
                            <strong>Tip:</strong> Click any variable above to insert it at your cursor position in the textarea
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Default Prompt Info - Show if using default */}
                  {formData.useDefaultPrompt && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <div className="flex items-start space-x-3">
                        <div className="text-blue-600 mt-0.5">
                          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <div className="text-sm text-blue-800">
                          <p className="font-medium mb-1">Using Default AI Prompt</p>
                          <p className="text-xs">The AI will use optimized prompts based on your business type and goal. This provides the best results for most users.</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Loading State */}
      {isLoadingStatus && (
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center space-y-4">
            <Loader2 className="h-8 w-8 animate-spin mx-auto text-blue-500" />
            <p className="text-gray-600">Checking your setup...</p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="w-full px-6 py-8">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-600 text-lg">
              {deployedAgentData ? 'Your Instagram AI agent is ready!' : 'Create your Instagram AI DM agent in just a few steps'}
            </p>
          </div>
          
          {/* Disconnect Button */}
          {isManyChatConnected && !isLoadingStatus && (
            <Button
              variant="outline"
              onClick={handleDisconnect}
              disabled={disconnectManyChatMutation.isPending}
              className="flex items-center space-x-2 border-red-300 hover:bg-red-50 text-red-700"
            >
              {disconnectManyChatMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Disconnecting...
                </>
              ) : (
                <>
                  <Link className="h-4 w-4" />
                  Disconnect ManyChat
                </>
              )}
            </Button>
          )}
        </div>
      </div>

      {!isLoadingStatus && (
        <>
      {/* Show Webhook Details if Agent is Deployed */}
      {deployedAgentData ? (
        <div className="w-full px-6">
          <div className="space-y-6">
            {/* Success Card */}
            <Card className="border-green-200 bg-green-50">
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <CardTitle className="text-xl text-green-800">Agent Deployed Successfully!</CardTitle>
                    <CardDescription className="text-green-700">
                      Your Instagram AI DM agent is now live and ready to receive messages.
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
            </Card>

            {/* ManyChat Flow Player */}
            <Card>
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <MessageSquare className="h-5 w-5 text-purple-600" />
                  </div>
                  <div>
                    <CardTitle className="text-xl">ManyChat Flow Builder</CardTitle>
                    <CardDescription>
                      Use this flow builder to set up your Instagram DM automation with AI responses.
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex justify-center">
                  <iframe 
                    width="620" 
                    height="385" 
                    src="https://app.manychat.com/flowPlayerEmbed?share_hash=286280367891556_f94aaa86913c9285cd73bb8567c03ff31c3cc325" 
                    allowFullScreen
                    className="border border-gray-200 rounded-lg shadow-sm"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Webhook Setup with Tabs */}
            <Card>
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Link className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <CardTitle className="text-xl">Webhook Configuration</CardTitle>
                    <CardDescription>
                      Configure this webhook in your ManyChat flow to enable AI responses.
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="url" className="w-full">
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="url">Webhook URL</TabsTrigger>
                    <TabsTrigger value="body">Request Body</TabsTrigger>
                    <TabsTrigger value="response">Response Mapping</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="url" className="space-y-4">
                <div className="space-y-3">
                  <Label className="text-sm font-medium">Webhook URL</Label>
                  <div className="flex items-center space-x-2">
                    <Input
                      value={deployedAgentData.webhookUrl}
                      readOnly
                      className="font-mono text-sm"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        navigator.clipboard.writeText(deployedAgentData.webhookUrl);
                        toast.success('Webhook URL copied to clipboard!');
                      }}
                    >
                      Copy
                    </Button>
                  </div>
                      <p className="text-sm text-gray-600">
                        Copy this URL and paste it into your ManyChat webhook action.
                      </p>
                </div>
                  </TabsContent>
                  
                  <TabsContent value="body" className="space-y-4">
                    <div className="space-y-3">
                      <Label className="text-sm font-medium">Request Body JSON</Label>
                      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                        <pre className="text-sm text-gray-800 overflow-x-auto">
{`{
  "userInput": "{{last_input_text}}",
  "contactID": "{{user_id}}",
  "firstName": "{{first_name}}",
  "pageID": "{{gaf_4744264}}"
}`}
                    </pre>
                  </div>
                      <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const body = `{
  "userInput": "{{last_input_text}}",
  "contactID": "{{user_id}}",
  "firstName": "{{first_name}}",
  "pageID": "{{gaf_4744264}}"
}`;
                        navigator.clipboard.writeText(body);
                        toast.success('Request body copied to clipboard!');
                      }}
                    >
                          Copy JSON
                    </Button>
                  </div>
                      <p className="text-sm text-gray-600">
                        Add this JSON to your webhook request body in ManyChat.
                      </p>
                </div>
                  </TabsContent>

                  <TabsContent value="response" className="space-y-4">
                    <div className="space-y-3">
                      <Label className="text-sm font-medium">Response Variables</Label>
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-medium text-green-800">AI Response:</span>
                            <code className="bg-green-100 px-2 py-1 rounded text-sm text-green-800">response.next_message</code>
                    </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-medium text-green-800">Success Status:</span>
                            <code className="bg-green-100 px-2 py-1 rounded text-sm text-green-800">response.success</code>
                    </div>
                  </div>
                </div>
                      <p className="text-sm text-gray-600">
                        Use these variables in your ManyChat flow to send AI responses to users.
                      </p>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            {/* Quick Setup Guide */}
            <Card>
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-orange-100 rounded-lg">
                    <Settings className="h-5 w-5 text-orange-600" />
                  </div>
                  <div>
                    <CardTitle className="text-xl">Quick Setup Guide</CardTitle>
                    <CardDescription>
                      Follow these steps to complete your AI agent setup.
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 border border-gray-200 rounded-lg">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-sm font-medium mx-auto mb-3">1</div>
                    <h4 className="font-medium text-gray-900 mb-2">Add Webhook</h4>
                    <p className="text-sm text-gray-600">In your ManyChat flow, add a "Custom Action" or "Webhook" node</p>
                  </div>
                  
                  <div className="text-center p-4 border border-gray-200 rounded-lg">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-sm font-medium mx-auto mb-3">2</div>
                    <h4 className="font-medium text-gray-900 mb-2">Configure Request</h4>
                    <p className="text-sm text-gray-600">Set action type to "POST" and add the request body JSON</p>
                  </div>
                  
                  <div className="text-center p-4 border border-gray-200 rounded-lg">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-sm font-medium mx-auto mb-3">3</div>
                    <h4 className="font-medium text-gray-900 mb-2">Map Response</h4>
                    <p className="text-sm text-gray-600">Use response variables to send AI messages to users</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex items-center justify-end pt-4">
              <div className="flex items-center space-x-3">
              <Button
                variant="outline"
                  onClick={handleRefillTypeform}
                  className="flex items-center space-x-2"
                >
                  <Settings className="h-4 w-4" />
                  Refill Typeform
              </Button>
              
              <Button
                onClick={() => {
                  const setupInfo = `Webhook URL: ${deployedAgentData.webhookUrl}

Request Body:
{
  "userInput": "{{last_input_text}}",
  "contactID": "{{user_id}}",
  "firstName": "{{first_name}}",
  "pageID": "{{gaf_4744264}}"
}

Response Variables:
- AI Response: response.next_message
- Success Status: response.success`;
                  
                  navigator.clipboard.writeText(setupInfo);
                  toast.success('Setup information copied to clipboard!');
                }}
              >
                Copy All Info
              </Button>
            </div>
          </div>
          </div>
        </div>
          ) : !isManyChatConnected ? (
            // Show ManyChat Connection Step if not connected
            <div className="w-full px-6">
              <Card className="border-2 border-dashed border-blue-200 bg-white/80 backdrop-blur-sm">
                <CardContent className="p-8">
                  <div className="text-center space-y-6">
                    <div className="text-6xl mb-4">🔗</div>
                    <h2 className="text-3xl font-bold text-gray-900">
                      Connect ManyChat First
                    </h2>
                    <p className="text-gray-600 text-lg max-w-2xl mx-auto">
                      To create your Instagram AI DM agent, you need to connect your ManyChat account first. 
                      This allows us to set up the webhook and configure your AI agent.
                    </p>
                    
                    <div className="flex justify-center">
                      <Button
                        onClick={() => setShowConnectPopover(true)}
                        className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white px-8 py-3 text-lg"
                      >
                        <Link className="mr-2 h-5 w-5" />
                        Connect ManyChat Account
                      </Button>
                    </div>
                    
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 max-w-md mx-auto">
                      <div className="flex items-start space-x-3">
                        <div className="text-blue-600 mt-0.5">
                          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <div className="text-sm text-blue-800">
                          <p className="font-medium mb-1">Why connect ManyChat?</p>
                          <p className="text-xs">ManyChat integration enables AI-powered responses to your Instagram DM messages automatically.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
        </div>
      ) : (
        <>
              {/* Show ManyChat Connection Step if not connected */}
          {!isManyChatConnected ? (
            <div className="w-full px-6">
                  <Card className="border-2 border-dashed border-blue-200 bg-white/80 backdrop-blur-sm">
                    <CardContent className="p-8">
                      <div className="text-center space-y-6">
                    <div className="text-6xl mb-4">🔗</div>
                        <h2 className="text-3xl font-bold text-gray-900">
                          Connect ManyChat First
                        </h2>
                        <p className="text-gray-600 text-lg max-w-2xl mx-auto">
                          To create your Instagram AI DM agent, you need to connect your ManyChat account first. 
                          This allows us to set up the webhook and configure your AI agent.
                        </p>
                        
                        <div className="flex justify-center">
                    <Button 
                      onClick={() => setShowConnectPopover(true)}
                            className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white px-8 py-3 text-lg"
                          >
                            <Link className="mr-2 h-5 w-5" />
                            Connect ManyChat Account
                    </Button>
                        </div>
                        
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 max-w-md mx-auto">
                          <div className="flex items-start space-x-3">
                            <div className="text-blue-600 mt-0.5">
                              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                              </svg>
                            </div>
                            <div className="text-sm text-blue-800">
                              <p className="font-medium mb-1">Why connect ManyChat?</p>
                              <p className="text-xs">ManyChat integration enables AI-powered responses to your Instagram DM messages automatically.</p>
                            </div>
                          </div>
                        </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <>
              {/* Flows Display Section */}
              {flows.length > 0 && (
                <div className="w-full px-6 mb-8">
                  <Card>
                    <CardHeader>
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-blue-100 rounded-lg">
                          <MessageSquare className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <CardTitle className="text-xl">ManyChat Flows</CardTitle>
                          <CardDescription>
                            Available flows in your ManyChat account
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {flows
                            .filter(flow => flow.folder_id > 0)
                            .map((flow) => (
                              <div key={flow.ns} className="p-4 border border-gray-200 rounded-lg bg-gray-50">
                                <div className="flex items-start justify-between">
                                  <div className="flex-1 min-w-0">
                                    <h4 className="font-medium text-gray-900 truncate">{flow.name}</h4>
                                    <p className="text-sm text-gray-500 truncate">Folder: {flow.folder_id}</p>
                                  </div>
                                  <Badge variant="secondary" className="text-xs flex-shrink-0 ml-2">
                                    {flow.ns}
                                  </Badge>
                                </div>
                              </div>
                            ))}
                        </div>
                        
                        <div className="flex items-center justify-between pt-4 border-t">
                          <div className="text-sm text-gray-500">
                            <p>Found {flows.filter(flow => flow.folder_id > 0).length} flows with folders</p>
                          </div>
                          
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={async () => {
                              if (manyChatData?.apiKey) {
                                try {
                                  const flowsResult = await getManyChatFlowsMutation.mutateAsync(manyChatData.apiKey)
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
                            disabled={getManyChatFlowsMutation.isPending}
                          >
                            {getManyChatFlowsMutation.isPending ? (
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
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Form Steps - Only show after ManyChat is connected */}
              <div className="w-full px-6">
                <Card className="border-2 border-dashed border-green-200 bg-white/80 backdrop-blur-sm">
                  <CardContent className="p-8">
                    <div className="space-y-8">
                      {/* Progress Steps */}
                      <div className="flex items-center justify-center space-x-4">
                        {formSteps.map((step, index) => (
                          <div key={step.id} className="flex items-center">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-200 ${
                              index <= currentStep
                                ? 'bg-green-500 text-white shadow-lg'
                                : 'bg-gray-200 text-gray-500'
                            }`}>
                              {index + 1}
                            </div>
                            {index < formSteps.length - 1 && (
                              <div className={`w-12 h-1 mx-2 transition-all duration-200 ${
                                index < currentStep ? 'bg-green-500' : 'bg-gray-200'
                              }`} />
                            )}
                          </div>
                        ))}
                      </div>

                      {/* Step Title and Description */}
                      <div className="text-center space-y-2">
                        <h2 className="text-2xl font-bold text-gray-900">
                          {formSteps[currentStep].title}
                        </h2>
                        <p className="text-gray-600 text-lg">
                          {formSteps[currentStep].description}
                        </p>
                      </div>

                      {/* Step Content */}
                      <div className="min-h-[400px] flex items-center justify-center">
                        {renderStep()}
                      </div>

                      {/* Error Display */}
                      {errors[formSteps[currentStep].id as keyof FormData] && (
                        <Alert variant="destructive" className="mt-4">
                          <AlertCircle className="h-4 w-4" />
                          <AlertDescription>
                            {String(errors[formSteps[currentStep].id as keyof FormData]?.message)}
                          </AlertDescription>
                        </Alert>
                      )}

                      {/* Navigation */}
                      <div className="flex items-center justify-between pt-6 border-t">
                        {currentStep > 0 && (
                          <Button
                            variant="outline"
                            onClick={() => handleStepChange('prev')}
                            className="flex items-center space-x-2"
                          >
                            <ArrowLeft className="h-4 w-4" />
                            Previous
                          </Button>
                        )}
                        
                        <div className="flex-1" />
                        
                        {currentStep < formSteps.length - 1 ? (
                          <Button
                            onClick={() => handleStepChange('next')}
                            disabled={
                              (formSteps[currentStep].id === 'businessType' && (!formData.businessType || (formData.businessType === 'Other' && !customBusinessType))) ||
                              (formSteps[currentStep].id === 'goalType' && (!formData.goalType || (formData.goalType === 'Other' && !customGoalType))) ||
                              (formSteps[currentStep].id === 'assetLink' && !watch('assetLink')) ||
                              (formSteps[currentStep].id === 'calendlyUrl' && false) || // calendlyUrl is optional
                              (formSteps[currentStep].id === 'caseStudies' && !watch('caseStudies')) || // caseStudies is optional
                              (formSteps[currentStep].id === 'aiPromptCustomization' && false) // aiPromptCustomization is optional
                            }
                            className="flex items-center space-x-2 bg-yellow-500 hover:bg-yellow-600"
                          >
                            Next
                            <ArrowRight className="h-4 w-4" />
                          </Button>
                        ) : (
                          <div className="flex items-center space-x-4">
                            {/* Debug button */}
                            <Button
                              variant="outline"
                              onClick={() => {
                                console.log('🔍 [DEBUG] Form state:', {
                                  formData,
                                  manyChatData,
                                  isSubmitting,
                                  currentStep,
                                  formSteps: formSteps.length,
                                  errors: Object.keys(errors),
                                  customBusinessType,
                                  customGoalType
                                });
                                console.log('🔍 [DEBUG] Form values:', watch());
                                console.log('🔍 [DEBUG] Form initialized:', formInitializedRef.current);
                                
                                // Manual form initialization trigger
                                if (typeof setValue === 'function' && formData) {
                                  console.log('🔍 [DEBUG] Manually triggering form initialization...');
                                  Object.entries(formData).forEach(([key, value]) => {
                                    if (value !== undefined && value !== null && value !== '') {
                                      console.log(`🔍 [DEBUG] Setting ${key} to:`, value);
                                      setValue(key as keyof FormData, value);
                                    }
                                  });
                                }
                              }}
                              className="text-xs"
                            >
                              Debug
                            </Button>
                            
                          <Button
                            onClick={handleSubmit(onSubmit)}
                              disabled={isSubmitting || !manyChatData || !formData.businessType || !formData.goalType || !watch('assetLink')}
                            className="bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white px-8"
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
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </>
              )}
            </>
          )}

          {/* ManyChat Connection Popover */}
          <Dialog open={showConnectPopover} onOpenChange={setShowConnectPopover}>
            <DialogContent className="w-[500px] p-0 border-0 shadow-2xl bg-white/95 backdrop-blur-sm max-w-[90vw]">
              <DialogHeader className="sr-only">
                <DialogTitle>Connect ManyChat</DialogTitle>
              </DialogHeader>
              <div className="relative overflow-hidden">
                {/* Background Pattern */}
                <div className="absolute inset-0 bg-gradient-to-br from-yellow-50 via-white to-orange-50 opacity-50" />
                <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-200 rounded-full -translate-y-16 translate-x-16 opacity-20" />
                <div className="absolute bottom-0 left-0 w-24 h-24 bg-orange-200 rounded-full translate-y-12 -translate-x-12 opacity-20" />
                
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
                          className="text-center text-lg py-4 font-mono bg-white/80 border-2 border-gray-200 focus:border-yellow-500 focus:ring-yellow-500/20 transition-all duration-200"
                          required
                        />
                        <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                          <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse" />
                        </div>
                      </div>
                      <p className="text-xs text-gray-500 text-center">
                        Get your API key from the ManyChat dashboard
                      </p>
                    </div>

                    {/* Info Box */}
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                      <div className="flex items-start space-x-3">
                        <div className="text-yellow-600 mt-0.5">
                          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <div className="text-sm text-yellow-800">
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
                        disabled={validateManyChatCredentialsMutation.isPending}
                        className="flex items-center space-x-2 border-yellow-300 hover:bg-yellow-50 text-yellow-700"
                      >
                        <ArrowLeft className="h-4 w-4" />
                        Cancel
                      </Button>
                      
                      <Button
                        type="submit"
                        disabled={validateManyChatCredentialsMutation.isPending}
                        className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white px-8 py-2"
                      >
                        {validateManyChatCredentialsMutation.isPending ? (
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
        </>
      )}

      {/* Success Modal - Now Simplified */}
      <Dialog open={showSuccessModal} onOpenChange={setShowSuccessModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <span>Agent Deployed Successfully</span>
            </DialogTitle>
            <DialogDescription>
              Your Instagram AI DM agent has been deployed successfully. 
              The webhook details are now displayed on the main page.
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