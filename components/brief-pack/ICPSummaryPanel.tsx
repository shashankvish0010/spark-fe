"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { 
  ChevronDown, 
  ChevronRight, 
  Edit, 
  Target, 
  Users, 
  Building, 
  MapPin,
  Calendar,
  CheckCircle
} from "lucide-react"
import { cn } from "@/lib/utils"

interface ICPSummaryPanelProps {
  icpData: any;
  onEdit: () => void;
  className?: string;
}

export default function ICPSummaryPanel({
  icpData,
  onEdit,
  className
}: ICPSummaryPanelProps) {
  const [isOpen, setIsOpen] = useState(true)

  if (!icpData) {
    return (
      <Card className={cn("h-fit", className)}>
        <CardHeader className="p-4">
          <CardTitle className="flex items-center gap-2 text-gray-500">
            <Target className="h-5 w-5" />
            ICP Information
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <div className="text-center py-8">
            <Target className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">No ICP data available</p>
            <Button onClick={onEdit} variant="outline" size="sm">
              <Edit className="h-4 w-4 mr-2" />
              Complete ICP Form
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  const formatValue = (value: any) => {
    if (Array.isArray(value)) {
      return value.join(", ")
    }
    if (typeof value === "object" && value !== null) {
      return JSON.stringify(value, null, 2)
    }
    return String(value || "Not specified")
  }

  const getSectionIcon = (section: string) => {
    switch (section.toLowerCase()) {
      case "company":
        return <Building className="h-4 w-4" />
      case "demographics":
        return <Users className="h-4 w-4" />
      case "location":
        return <MapPin className="h-4 w-4" />
      default:
        return <Target className="h-4 w-4" />
    }
  }

  const getSectionColor = (section: string) => {
    switch (section.toLowerCase()) {
      case "company":
        return "bg-yellow-100 text-yellow-800"
      case "demographics":
        return "bg-yellow-100 text-yellow-800"
      case "location":
        return "bg-yellow-100 text-yellow-800"
      default:
        return "bg-yellow-100 text-yellow-800"
    }
  }

  // Group responses by section for better organization
  const groupedResponses = Object.entries(icpData).reduce((acc, [key, value]) => {
    const section = key.split('_')[0] || 'general'
    if (!acc[section]) {
      acc[section] = []
    }
    acc[section].push({ key, value })
    return acc
  }, {} as Record<string, Array<{ key: string; value: any }>>)

  return (
    <Card className={cn("h-fit", className)}>
      <CardHeader className="p-4">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-yellow-600" />
            ICP Summary
            <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50">
              <CheckCircle className="h-3 w-3 mr-1" />
              Completed
            </Badge>
          </CardTitle>
          <Button onClick={onEdit} variant="outline" size="sm">
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-4 space-y-4">
        {Object.entries(groupedResponses).map(([section, responses]) => (
          <Collapsible key={section} open={isOpen} onOpenChange={setIsOpen}>
            <CollapsibleTrigger asChild>
              <Button
                variant="ghost"
                className="w-full justify-between p-0 h-auto font-medium"
              >
                <div className="flex items-center gap-2">
                  {getSectionIcon(section)}
                  <span className="capitalize">{section} Information</span>
                  <Badge className={cn("text-xs", getSectionColor(section))}>
                    {responses.length} fields
                  </Badge>
                </div>
                {isOpen ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
              </Button>
            </CollapsibleTrigger>
            
            <CollapsibleContent className="space-y-3 mt-3">
              {responses.map(({ key, value }) => (
                <div key={key} className="space-y-1">
                  <label className="text-sm font-medium text-gray-700 capitalize">
                    {key.replace(/_/g, ' ')}
                  </label>
                  <div className="text-sm text-gray-600 bg-gray-50 p-2 rounded border">
                    {formatValue(value)}
                  </div>
                </div>
              ))}
            </CollapsibleContent>
          </Collapsible>
        ))}

        {/* Submission info */}
        <div className="pt-4 border-t">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Calendar className="h-3 w-3" />
            <span>
              Submitted on {new Date(icpData.submittedAt || Date.now()).toLocaleDateString()}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
