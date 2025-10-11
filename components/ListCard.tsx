"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { 
  Users, 
  Calendar, 
  ExternalLink, 
  Download,
  Linkedin,
  FileText,
  ArrowRight,
  Trash2
} from "lucide-react"
import { cn } from "@/lib/utils"

interface ListCardProps {
  list: {
    id: string;
    name: string;
    createdAt: string;
    leadCount: number;
    source: string;
    status: string;
    emailEnrichmentStatus?: string;
  };
  onSelect: (listId: string) => void;
  isSelected?: boolean;
  onDownload?: (listId: string) => void;
  onDelete?: (listId: string) => void;
  isDeleting?: boolean;
}

export default function ListCard({ 
  list, 
  onSelect, 
  isSelected = false,
  onDownload,
  onDelete,
  isDeleting = false
}: ListCardProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getSourceIcon = (source: string) => {
    switch (source.toLowerCase()) {
      case 'sales_navigator':
      case 'sales navigator':
        return <Linkedin className="h-4 w-4" />;
      case 'csv':
        return <FileText className="h-4 w-4" />;
      default:
        return <Users className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'processing':
        return 'bg-blue-100 text-blue-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const isProcessing = list.status === 'processing';
  const isEmailEnriching = list.emailEnrichmentStatus === 'processing';
  const isCompleted = list.status === 'completed';

  return (
    <Card 
      className={cn(
        "cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-[1.02]",
        isSelected && "ring-2 ring-blue-500 shadow-lg scale-[1.02]"
      )}
      onClick={() => onSelect(list.id)}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            {getSourceIcon(list.source)}
            <CardTitle className="text-base font-medium text-gray-900 truncate leading-tight">
              {list.name}
            </CardTitle>
          </div>
          <Badge className={getStatusColor(list.status)}>
            {list.status}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <div className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              <span>
                {isProcessing ? (
                  <span className="flex items-center gap-1">
                    <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-600"></div>
                    Scraping leads...
                  </span>
                ) : isEmailEnriching ? (
                  <span className="flex items-center gap-1">
                    <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-green-600"></div>
                    Enriching emails...
                  </span>
                ) : (
                  `${list.leadCount.toLocaleString()} leads`
                )}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              <span>{formatDate(list.createdAt)}</span>
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="text-xs text-gray-500 capitalize">
              Source: {list.source.replace('_', ' ')}
            </div>
            <div className="flex items-center gap-2">
              {onDelete && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(list.id);
                  }}
                  disabled={isDeleting || isProcessing || isEmailEnriching}
                  className="h-8 px-2 text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              )}
              {onDownload && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDownload(list.id);
                  }}
                  disabled={isProcessing || isEmailEnriching}
                  className="h-8 px-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Download className="h-3 w-3 mr-1" />
                  Export
                </Button>
              )}
              <Button
                size="sm"
                variant="default"
                disabled={isProcessing || isEmailEnriching}
                className="h-8 px-3 bg-yellow-400 hover:bg-yellow-500 text-white disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isProcessing ? (
                  <span className="flex items-center gap-1">
                    <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                    Scraping
                  </span>
                ) : isEmailEnriching ? (
                  <span className="flex items-center gap-1">
                    <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                    Enriching
                  </span>
                ) : (
                  <>
                    View Leads
                    <ArrowRight className="h-3 w-3 ml-1" />
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
