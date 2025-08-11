"use client"

import React from 'react'
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ModernProgressBar } from "@/components/ui/ModernProgressBar"
import { Badge } from "@/components/ui/badge"
import {
  Brain,
  CheckCircle,
  Clock,
  AlertCircle,
  Loader2,
  Eye,
  TrendingUp,
} from "lucide-react"

interface PersonalizationProgressCardProps {
  progress: number
  status: 'pending' | 'in_progress' | 'completed' | 'failed'
  currentPhase: string
  phaseMessage: string
  totalLeads: number
  processedLeads: number
  tier1Leads: number
  tier2Leads: number
  tier3Leads: number
  onViewLeads: () => void
}

export function PersonalizationProgressCard({
  progress,
  status,
  currentPhase,
  phaseMessage,
  totalLeads,
  processedLeads,
  tier1Leads,
  tier2Leads,
  tier3Leads,
  onViewLeads,
}: PersonalizationProgressCardProps) {
  const getStatusIcon = () => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'failed':
        return <AlertCircle className="h-4 w-4 text-red-500" />
      case 'in_progress':
        return <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
      default:
        return <Clock className="h-4 w-4 text-yellow-500" />
    }
  }

  const getStatusBadge = () => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-100 text-green-800 border-green-200">Completed</Badge>
      case 'failed':
        return <Badge className="bg-red-100 text-red-800 border-red-200">Failed</Badge>
      case 'in_progress':
        return <Badge className="bg-blue-100 text-blue-800 border-blue-200">Processing</Badge>
      default:
        return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">Pending</Badge>
    }
  }

  const getProgressVariant = () => {
    switch (status) {
      case 'completed':
        return 'success'
      case 'failed':
        return 'error'
      case 'in_progress':
        return 'info'
      default:
        return 'warning'
    }
  }

  const getProgressStatus = () => {
    switch (status) {
      case 'completed':
        return 'success'
      case 'failed':
        return 'error'
      case 'in_progress':
        return 'loading'
      default:
        return 'pending'
    }
  }

  return (
    <Card className="border-l-4 border-l-blue-500 bg-gradient-to-r from-blue-50 to-indigo-50">
      <CardContent className="p-4">
        <div className="space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Brain className="h-5 w-5 text-blue-600" />
              <h3 className="font-semibold text-gray-900">AI Personalization</h3>
            </div>
            {getStatusBadge()}
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <ModernProgressBar
              value={progress}
              max={100}
              variant={getProgressVariant()}
              size="md"
              showAnimation={status === 'in_progress'}
              showLabel={true}
              label={currentPhase}
              showPercentage={true}
              showIcon={true}
              status={getProgressStatus()}
              animated={status === 'in_progress'}
              striped={status === 'in_progress'}
            />
            <p className="text-xs text-gray-500">{phaseMessage}</p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="text-lg font-bold text-gray-900">{processedLeads}</div>
              <div className="text-xs text-gray-500">Processed</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-gray-900">{totalLeads}</div>
              <div className="text-xs text-gray-500">Total Leads</div>
            </div>
          </div>

          {/* Tier Distribution */}
          {status === 'completed' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Tier Distribution</span>
                <TrendingUp className="h-4 w-4 text-green-500" />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="text-center p-2 bg-green-50 rounded">
                  <div className="text-sm font-bold text-green-700">{tier1Leads}</div>
                  <div className="text-xs text-green-600">Tier 1</div>
                </div>
                <div className="text-center p-2 bg-yellow-50 rounded">
                  <div className="text-sm font-bold text-yellow-700">{tier2Leads}</div>
                  <div className="text-xs text-yellow-600">Tier 2</div>
                </div>
                <div className="text-center p-2 bg-red-50 rounded">
                  <div className="text-sm font-bold text-red-700">{tier3Leads}</div>
                  <div className="text-xs text-red-600">Tier 3</div>
                </div>
              </div>
            </div>
          )}

          {/* Action Button */}
          {status === 'completed' && (
            <Button 
              onClick={onViewLeads}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Eye className="h-4 w-4 mr-2" />
              View Personalized Leads
            </Button>
          )}

          {status === 'failed' && (
            <div className="text-center">
              <p className="text-sm text-red-600 mb-2">Personalization failed</p>
              <Button variant="outline" size="sm">
                Retry
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
} 