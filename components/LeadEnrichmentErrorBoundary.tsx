"use client"

import React from 'react'
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertCircle, RefreshCw, FileX, Wifi, Server } from "lucide-react"

interface ErrorBoundaryState {
  hasError: boolean
  error: Error | null
  errorInfo: React.ErrorInfo | null
}

interface ErrorBoundaryProps {
  children: React.ReactNode
  fallback?: React.ComponentType<{ error: Error; resetError: () => void }>
}

class LeadEnrichmentErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null
    }
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      error,
      errorInfo: null
    }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    this.setState({
      error,
      errorInfo
    })
    
    // Log error to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error('Lead Enrichment Error:', error, errorInfo)
    }
  }

  resetError = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null
    })
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        const FallbackComponent = this.props.fallback
        return <FallbackComponent error={this.state.error!} resetError={this.resetError} />
      }

      return <DefaultErrorFallback error={this.state.error!} resetError={this.resetError} />
    }

    return this.props.children
  }
}

const DefaultErrorFallback: React.FC<{ error: Error; resetError: () => void }> = ({ error, resetError }) => {
  const getErrorType = (error: Error) => {
    if (error.message.includes('network') || error.message.includes('fetch')) {
      return 'network'
    }
    if (error.message.includes('file') || error.message.includes('upload')) {
      return 'file'
    }
    if (error.message.includes('server') || error.message.includes('500')) {
      return 'server'
    }
    return 'unknown'
  }

  const errorType = getErrorType(error)

  const getErrorIcon = () => {
    switch (errorType) {
      case 'network':
        return <Wifi className="h-5 w-5" />
      case 'file':
        return <FileX className="h-5 w-5" />
      case 'server':
        return <Server className="h-5 w-5" />
      default:
        return <AlertCircle className="h-5 w-5" />
    }
  }

  const getErrorTitle = () => {
    switch (errorType) {
      case 'network':
        return 'Connection Error'
      case 'file':
        return 'File Processing Error'
      case 'server':
        return 'Server Error'
      default:
        return 'Something went wrong'
    }
  }

  const getErrorDescription = () => {
    switch (errorType) {
      case 'network':
        return 'Unable to connect to the enrichment service. Please check your internet connection and try again.'
      case 'file':
        return 'There was an issue processing your CSV file. Please ensure the file is valid and try again.'
      case 'server':
        return 'The enrichment service is temporarily unavailable. Please try again in a few moments.'
      default:
        return 'An unexpected error occurred during lead enrichment. Please try again or contact support if the issue persists.'
    }
  }

  const getSuggestedActions = () => {
    switch (errorType) {
      case 'network':
        return [
          'Check your internet connection',
          'Try refreshing the page',
          'Contact support if the issue persists'
        ]
      case 'file':
        return [
          'Verify your CSV file format',
          'Check file size (max 10MB)',
          'Ensure all required columns are present'
        ]
      case 'server':
        return [
          'Wait a few minutes and try again',
          'Check our status page for updates',
          'Contact support if the issue continues'
        ]
      default:
        return [
          'Try refreshing the page',
          'Clear your browser cache',
          'Contact support for assistance'
        ]
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 p-3 bg-red-100 rounded-full w-fit">
            {getErrorIcon()}
          </div>
          <CardTitle className="text-2xl text-red-700">{getErrorTitle()}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error Details</AlertTitle>
            <AlertDescription>
              {getErrorDescription()}
            </AlertDescription>
          </Alert>

          <div className="space-y-4">
            <h3 className="font-semibold text-gray-900">Suggested Actions:</h3>
            <ul className="space-y-2">
              {getSuggestedActions().map((action, index) => (
                <li key={index} className="flex items-center gap-2 text-sm text-gray-600">
                  <div className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
                  {action}
                </li>
              ))}
            </ul>
          </div>

          {process.env.NODE_ENV === 'development' && (
            <details className="mt-4">
              <summary className="cursor-pointer text-sm font-medium text-gray-700 hover:text-gray-900">
                Technical Details (Development)
              </summary>
              <div className="mt-2 p-3 bg-gray-100 rounded-lg">
                <pre className="text-xs text-gray-600 overflow-auto">
                  {error.message}
                  {error.stack && `\n\nStack trace:\n${error.stack}`}
                </pre>
              </div>
            </details>
          )}

          <div className="flex gap-3 justify-center">
            <Button onClick={resetError} className="bg-blue-500 hover:bg-blue-600">
              <RefreshCw className="h-4 w-4 mr-2" />
              Try Again
            </Button>
            <Button 
              variant="outline" 
              onClick={() => window.location.reload()}
            >
              Refresh Page
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default LeadEnrichmentErrorBoundary
