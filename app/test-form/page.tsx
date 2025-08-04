"use client"

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { CustomForm } from '@/components/CustomForm'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function TestFormPage() {
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [formResponse, setFormResponse] = useState<any>(null)

  const handleFormComplete = (response: any) => {
    console.log('Form completed:', response)
    setFormResponse(response)
  }

  const handleFormClose = () => {
    setIsFormOpen(false)
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Custom Form Test</h1>
        <p className="text-gray-600">
          Test our custom form implementation with Typeform-like animations and design.
        </p>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Form Demo</CardTitle>
          <CardDescription>
            Click the button below to open the custom form. The form will fetch questions from the API
            and display them with smooth animations and a modern design.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button 
            onClick={() => setIsFormOpen(true)}
            size="lg"
            className="w-full"
          >
            Open Custom Form
          </Button>
        </CardContent>
      </Card>

      {formResponse && (
        <Card>
          <CardHeader>
            <CardTitle>Form Response</CardTitle>
            <CardDescription>
              The form was completed successfully. Here's the response data:
            </CardDescription>
          </CardHeader>
          <CardContent>
            <pre className="bg-gray-100 p-4 rounded-lg overflow-auto text-sm">
              {JSON.stringify(formResponse, null, 2)}
            </pre>
          </CardContent>
        </Card>
      )}

      <CustomForm
        campaignId="test-campaign-123"
        onFormComplete={handleFormComplete}
        onFormClose={handleFormClose}
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
      />
    </div>
  )
} 