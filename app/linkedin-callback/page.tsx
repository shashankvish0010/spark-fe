"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { CheckCircle, XCircle, Loader2, ExternalLink } from "lucide-react"
import { toast } from "sonner"

export default function LinkedInCallbackPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isLoading, setIsLoading] = useState(true)
  const [status, setStatus] = useState<'success' | 'error' | 'loading'>('loading')
  const [message, setMessage] = useState('')

  useEffect(() => {
    const handleCallback = () => {
      const linkedinParam = searchParams.get('linkedin')
      const success = linkedinParam?.includes('success') ?? linkedinParam === 'success'
      const error = linkedinParam?.includes('error') ?? linkedinParam === 'error'
      const errorMessage = searchParams.get('message')

      if (success) {
        setStatus('success')
        setMessage('LinkedIn account connected successfully!')
        toast.success('LinkedIn account connected successfully!')
      } else if (error) {
        setStatus('error')
        setMessage(errorMessage || 'Failed to connect LinkedIn account')
        toast.error(errorMessage || 'Failed to connect LinkedIn account')
      } else {
        setStatus('error')
        setMessage('Invalid callback parameters')
        toast.error('Invalid callback parameters')
      }
      
      setIsLoading(false)
    }

    handleCallback()
  }, [searchParams])

  const handleGoToSettings = () => {
    router.push('/settings?tab=connections')
  }

  const handleGoToDashboard = () => {
    router.push('/')
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center space-y-4">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
              <p className="text-gray-600">Processing LinkedIn connection...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            {status === 'success' ? (
              <CheckCircle className="h-16 w-16 text-green-600" />
            ) : (
              <XCircle className="h-16 w-16 text-red-600" />
            )}
          </div>
          <CardTitle className="text-xl">
            {status === 'success' ? 'Connection Successful!' : 'Connection Failed'}
          </CardTitle>
          <CardDescription>
            {status === 'success' 
              ? 'Your LinkedIn account has been successfully connected to your Outspark account.'
              : 'There was an issue connecting your LinkedIn account.'
            }
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert className={status === 'success' ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
            <AlertDescription className={status === 'success' ? 'text-green-800' : 'text-red-800'}>
              {message}
            </AlertDescription>
          </Alert>
          
          <div className="flex flex-col space-y-2">
            <Button 
              onClick={handleGoToSettings}
              className="w-full"
              variant={status === 'success' ? 'default' : 'outline'}
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              Go to Account Connections
            </Button>
            <Button 
              onClick={handleGoToDashboard}
              variant="ghost"
              className="w-full"
            >
              Go to Dashboard
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
