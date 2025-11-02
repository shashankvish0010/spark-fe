"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Briefcase,
  Calendar,
  MoreVertical,
  Edit,
  Trash2,
  Play,
  CheckCircle,
  Clock,
  Pencil,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Offer } from "@/src/types/offer";
import { Progress } from "@/components/ui/progress";

interface OfferCardProps {
  offer: Offer;
  onEdit: (offerId: string) => void;
  onDelete: (offerId: string) => void;
  onApply: (offerId: string) => void;
  isDeleting?: boolean;
}

export default function OfferCard({
  offer,
  onEdit,
  onDelete,
  onApply,
  isDeleting = false,
}: OfferCardProps) {
  const getCompletionPercentage = () => {
    const promptCount = offer.promptIds.length;
    return Math.round(((promptCount) / 3) * 100);
  };
  const completionPercentage = getCompletionPercentage();

  return (
    <Card className="flex flex-col justify-between h-full shadow-sm hover:shadow-lg transition-shadow duration-200">
      <CardHeader className="flex-row items-start justify-between p-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-yellow-50">
            <Briefcase className="h-5 w-5 text-yellow-600" />
          </div>
          <div>
            <CardTitle className="text-lg font-semibold text-gray-900">
              {offer.name}
            </CardTitle>
            <Badge
              variant={offer.status === "completed" ? "default" : "outline"}
              className={cn(
                "mt-1",
                offer.status === "completed"
                  ? "bg-green-100 text-green-800"
                  : "bg-yellow-100 text-yellow-800"
              )}
            >
              {offer.status === "completed" ? (
                <CheckCircle className="h-3 w-3 mr-1" />
              ) : (
                <Clock className="h-3 w-3 mr-1" />
              )}
              {offer.status}
            </Badge>
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit(offer.id)}>
              <Pencil className="h-4 w-4 mr-2" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onDelete(offer.id)}
              disabled={isDeleting}
              className="text-red-600"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              {isDeleting ? "Deleting..." : "Delete"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>

      <CardContent className="p-4 pt-0">
        <p className="text-sm text-gray-600 mb-4 line-clamp-2">
          {offer.description || "No description provided."}
        </p>
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-gray-600">
            <span>Completion</span>
            <span>{completionPercentage}%</span>
          </div>
          <Progress value={completionPercentage} className="h-2" />
        </div>
      </CardContent>

      <CardFooter className="flex justify-between items-center p-4 bg-gray-50">
        <div className="flex items-center gap-1 text-xs text-gray-500">
          <Calendar className="h-3 w-3" />
          <span>{new Date(offer.createdAt).toLocaleDateString()}</span>
        </div>
        {offer.status === "completed" ? (
          <Button
            onClick={() => onApply(offer.id)}
            size="sm"
            className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white shadow-sm"
          >
            <Play className="h-3 w-3 mr-1" />
            Apply
          </Button>
        ) : (
          <Button onClick={() => onEdit(offer.id)} size="sm" variant="outline">
            <Edit className="h-3 w-3 mr-1" />
            Continue
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}

