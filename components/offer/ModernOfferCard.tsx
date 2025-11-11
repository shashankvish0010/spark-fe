"use client"

import { motion } from "framer-motion"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Sparkles,
  Calendar,
  MoreVertical,
  Edit3,
  Trash2,
  Play,
  CheckCircle2,
  Clock,
  Users,
  MessageSquare,
  Loader2,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Offer } from "@/src/types/offer"

interface ModernOfferCardProps {
  offer: Offer;
  onEdit: (offerId: string) => void;
  onDelete: (offerId: string) => void;
  onApply: (offerId: string) => void;
  isDeleting?: boolean;
}

export default function ModernOfferCard({
  offer,
  onEdit,
  onDelete,
  onApply,
  isDeleting = false,
}: ModernOfferCardProps) {
  const isCompleted = offer.status === "completed"
  const promptCount = offer.promptIds?.length || 0
  const hasICP = promptCount > 0 // Simplified assumption
  const hasPrompts = promptCount >= 2

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2, transition: { duration: 0.2 } }}
      className="group h-full"
    >
      <div className={cn(
        "relative h-full rounded-lg border transition-all duration-200 overflow-hidden bg-white hover:shadow-lg",
        isCompleted
          ? "border-green-200 hover:border-green-300"
          : "border-gray-200 hover:border-primary/30"
      )}>
        {/* Header */}
        <div className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 flex-1 min-w-0">
              <div className={cn(
                "flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center",
                isCompleted
                  ? "bg-green-500"
                  : "bg-primary"
              )}>
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-base font-semibold text-gray-900 truncate">
                  {offer.name}
                </h3>
              </div>
            </div>

            {/* Actions Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 shrink-0"
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={() => onEdit(offer.id)}
                  className="cursor-pointer"
                >
                  <Edit3 className="h-4 w-4 mr-2" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onDelete(offer.id)}
                  disabled={isDeleting}
                  className="text-red-600 cursor-pointer focus:text-red-600"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  {isDeleting ? "Deleting..." : "Delete"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Content */}
        <div className="px-4 py-3 space-y-3">
          {/* Description */}
          <Badge
            variant="outline"
            className={cn(
              "mt-1 text-xs",
              isCompleted
                ? "bg-green-100 text-green-800 border-green-200"
                : "bg-primary/10 text-primary border-primary/20"
            )}
          >
            {isCompleted ? (
              <>
                <CheckCircle2 className="h-3 w-3 mr-1" />
                Ready
              </>
            ) : (
              <>
                <Clock className="h-3 w-3 mr-1" />
                In Progress
              </>
            )}
          </Badge>
          {/* Progress Indicators */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className={cn(
              "p-2.5 rounded-md border transition-all",
              hasICP
                ? "bg-green-50 border-green-200"
                : "bg-gray-50 border-gray-200"
            )}>
              <div className="flex items-center gap-1.5 mb-1">
                <Users className={cn(
                  "h-4 w-4",
                  hasICP ? "text-green-600" : "text-gray-400"
                )} />
                <span className="text-xs font-semibold text-gray-700">ICP</span>
              </div>
              <p className={cn(
                "text-xs font-medium",
                hasICP ? "text-green-700" : "text-gray-500"
              )}>
                {hasICP ? "Configured" : "Pending"}
              </p>
            </div>

            <div className={cn(
              "p-2.5 rounded-md border transition-all",
              hasPrompts
                ? "bg-green-50 border-green-200"
                : "bg-gray-50 border-gray-200"
            )}>
              <div className="flex items-center gap-1.5 mb-1">
                <MessageSquare className={cn(
                  "h-4 w-4",
                  hasPrompts ? "text-green-600" : "text-gray-400"
                )} />
                <span className="text-xs font-semibold text-gray-700">Prompts</span>
              </div>
              <p className={cn(
                "text-xs font-medium",
                hasPrompts ? "text-green-700" : "text-gray-500"
              )}>
                {hasPrompts ? `${promptCount} Created` : "Pending"}
              </p>
            </div>
          </div>

          {/* Metadata */}
          <div className="flex items-center gap-2 pt-2 text-xs text-gray-500 border-t border-gray-100">
            <Calendar className="h-3.5 w-3.5 text-gray-400" />
            <span>Created {new Date(offer.createdAt).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric'
            })}</span>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-gray-50/50 border-t border-gray-100">
          {isCompleted ? (
            <div className="flex gap-2">
              <Button
                onClick={() => onApply(offer.id)}
                className="flex-1 h-9 text-sm font-medium shadow-sm"
              >
                <Play className="h-4 w-4 mr-2" />
                Apply to Campaign
              </Button>
              <Button
                onClick={() => onEdit(offer.id)}
                variant="outline"
                className="h-9 w-9 p-0"
              >
                <Edit3 className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <Button
              onClick={() => onEdit(offer.id)}
              className="w-full h-9 text-sm font-medium shadow-sm"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Edit3 className="h-4 w-4 mr-2" />
                  Continue Setup
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </motion.div>
  )
}

