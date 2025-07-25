"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { ArrowLeft, ArrowRight, Loader2, CheckCircle, ExternalLink } from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"
import { TypeformEmbed } from "@/components/TypeformEmbed"

export default function ICPPage() {
  const router = useRouter()
  const params = useParams()
  const [isMounted, setIsMounted] = useState(false)
  
  const campaignId = params.campaignId as string
  
  const [isTypeformOpen, setIsTypeformOpen] = useState(false)
  const [isFormCompleted, setIsFormCompleted] = useState(false)
  const [formResponse, setFormResponse] = useState<any>(null)
  
  const [isProcessing, setIsProcessing] = useState(false)
  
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

  const handleTypeformComplete = (response: any) => {
    console.log('✅ Typeform completed with response:', response)
    setFormResponse(response)
    setIsFormCompleted(true)
    toast.success('ICP information saved successfully!')
  }

  const handleTypeformClose = () => {
    console.log('❌ Typeform closed')
    setIsTypeformOpen(false)
  }

  const handleNextStep = () => {
    if (!isFormCompleted) {
      toast.error('Please complete the ICP information form before proceeding')
      return
    }

    setIsProcessing(true)
    
    // Simulate API call to save ICP data
    setTimeout(() => {
      setIsProcessing(false)
      toast.success('ICP information saved!')
      
      router.push(`/campaigns/create/upload-lead/${campaignId}`)
    }, 1000)
  }

  const handleSkipICP = () => {
    toast.info('ICP step skipped - you can add this information later')
    router.push(`/campaigns/create/upload-lead/${campaignId}`)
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
        <h1 className="text-2xl font-bold">Let us know about your ideal ICP</h1>
        <p className="text-gray-600 mt-2">Step 2 of 4: Help us understand your target audience</p>
      </div>

      {/* Progress */}
      <div className="mb-8">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>Step 2 of 4</span>
          <span>50%</span>
        </div>
        <Progress value={50} className="h-2" />
        <div className="flex justify-between mt-2 text-xs text-gray-500">
          <span>Create</span>
          <span>Channels</span>
          <span>ICP</span>
          <span>Upload</span>
          <span>Config</span>
        </div>
      </div>

      {/* Content */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-blue-600" />
            Ideal Customer Profile (ICP)
          </CardTitle>
          <CardDescription>
            Help us understand your target audience better by filling out this quick form. 
            This will help us optimize your campaign for better results.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isFormCompleted ? (
            <div className="text-center space-y-4">
              <CheckCircle className="h-12 w-12 text-green-600 mx-auto" />
              <div>
                <h3 className="text-lg font-medium text-green-900">Form Completed!</h3>
                <p className="text-sm text-gray-600">Thank you for providing your ICP information.</p>
              </div>
              <Button 
                onClick={() => setIsTypeformOpen(true)}
                variant="outline"
                className="w-full"
              >
                <ExternalLink className="h-4 w-4 mr-2" />
                View/Edit Responses
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="text-center space-y-2">
                <p className="text-sm text-gray-600">
                  Tell us about your ideal customer profile to help us optimize your campaign messaging and targeting.
                </p>
                <p className="text-sm text-gray-500">
                  This information will help us create more personalized outreach sequences.
                </p>
              </div>
              <Button 
                onClick={() => setIsTypeformOpen(true)}
                className="w-full"
                size="lg"
              >
                <ExternalLink className="h-4 w-4 mr-2" />
                Start ICP Form
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Navigation */}
              <div className="flex justify-between pt-6">
          <Link href={`/campaigns/create/channels/${campaignId}`}>
            <Button variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Previous
            </Button>
          </Link>
          
          <div className="flex gap-3">
            <Button 
              onClick={handleSkipICP}
              variant="outline"
              className="min-w-[120px]"
            >
              Skip for Now
            </Button>
            
            <Button 
              onClick={handleNextStep}
              disabled={isProcessing || !isFormCompleted}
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

      {/* Typeform Embed - Rendered at page level */}
      <TypeformEmbed
        formUrl="https://form.typeform.com/to/qNPl4rek"
        onFormComplete={handleTypeformComplete}
        onFormClose={handleTypeformClose}
        isOpen={isTypeformOpen}
        onOpenChange={setIsTypeformOpen}
      />
    </div>
  )
} 