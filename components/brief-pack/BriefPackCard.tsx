"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { 
  Briefcase, 
  Calendar, 
  ExternalLink, 
  Edit,
  Trash2,
  Play,
  CheckCircle,
  Clock,
  Pencil
} from "lucide-react"
import { cn } from "@/lib/utils"
import { BriefPack } from "@/types/brief-pack"

interface BriefPackCardProps {
  briefPack: BriefPack;
  onEdit: (briefPackId: string) => void;
  onDelete: (briefPackId: string) => void;
  onApply: (briefPackId: string) => void;
  isDeleting?: boolean;
}

export default function BriefPackCard({ 
  briefPack, 
  onEdit, 
  onDelete, 
  onApply,
  isDeleting = false
}: BriefPackCardProps) {
  const [isHovered, setIsHovered] = useState(false)
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'draft':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-3 w-3" />
      case 'draft':
        return <Clock className="h-3 w-3" />
      default:
        return <Clock className="h-3 w-3" />
    }
  }

  const getCompletionPercentage = () => {
    const hasIcp = !!briefPack.icpSubmissionId
    const promptCount = briefPack.promptIds.length
    return Math.round(((hasIcp ? 1 : 0) + promptCount) / 4 * 100)
  }

  return (
    <Card 
      className={cn(
        "group hover:shadow-md transition-all duration-200 border-l-4 relative",
        briefPack.status === 'completed' ? 'border-l-green-500' : 'border-l-yellow-500'
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Hover Edit Icon */}
      {isHovered && (
        <Button
          variant="ghost"
          size="sm"
          className="absolute top-2 right-2 z-10 h-8 w-8 p-0 bg-white/90 hover:bg-white shadow-md opacity-0 animate-in fade-in-0 duration-200"
          onClick={() => onEdit(briefPack.id)}
        >
          <Pencil className="h-4 w-4 text-gray-600" />
        </Button>
      )}
      
      <CardHeader className="p-4 pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-yellow-50 group-hover:bg-yellow-100 transition-colors">
              <Briefcase className="h-5 w-5 text-yellow-600" />
            </div>
            <div>
              <CardTitle className="text-lg font-semibold text-gray-900 group-hover:text-yellow-700 transition-colors">
                {briefPack.name}
              </CardTitle>
            </div>
          </div>
          <div className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              <span className="text-xs text-gray-500">{new Date(briefPack.createdAt).toLocaleDateString()}</span>
            </div>
        </div>
      </CardHeader>
      
      <CardContent className="p-4 pt-0">
        <div className="space-y-4">
          {/* Progress indicator */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-gray-600">
              <span>Completion</span>
              <span>{getCompletionPercentage()}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-yellow-500 to-yellow-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${getCompletionPercentage()}%` }}
              />
            </div>
          </div>

          {/* Steps status */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center gap-2">
              <div className={cn(
                "w-2 h-2 rounded-full",
                briefPack.icpSubmissionId ? "bg-green-500" : "bg-gray-300"
              )} />
              <span className="text-gray-600">ICP Form</span>
            </div>
            {briefPack.promptIds.slice(0, 3).map((_, index) => (
              <div key={index} className="flex items-center gap-2">
                <div className={cn(
                  "w-2 h-2 rounded-full",
                  briefPack.promptIds[index] ? "bg-green-500" : "bg-gray-300"
                )} />
                <span className="text-gray-600">Prompt {index + 1}</span>
              </div>
            ))}
            {/* Fill remaining slots if less than 3 prompts */}
            {briefPack.promptIds.length < 3 && (
              Array.from({ length: 3 - briefPack.promptIds.length }).map((_, index) => (
                <div key={`empty-${index}`} className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-gray-300" />
                  <span className="text-gray-600">Prompt {briefPack.promptIds.length + index + 1}</span>
                </div>
              ))
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-2">
            <Button
              onClick={() => onEdit(briefPack.id)}
              variant="outline"
              size="sm"
              className="flex-1"
            >
              <Edit className="h-3 w-3 mr-1" />
              Edit
            </Button>
            
            {briefPack.status === 'completed' && (
              <Button
                onClick={() => onApply(briefPack.id)}
                size="sm"
                className="flex-1 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white shadow-sm"
              >
                <Play className="h-3 w-3 mr-1" />
                Apply
              </Button>
            )}
            
            <Button
              onClick={() => onDelete(briefPack.id)}
              variant="outline"
              size="sm"
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
              disabled={isDeleting}
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
