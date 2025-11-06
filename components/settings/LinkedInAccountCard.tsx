"use client"

import React, { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { LinkedInDisconnectModal } from "./LinkedInDisconnectModal"
import {
  ExternalLink,
  Loader2,
  Trash2,
  User,
  Crown,
  Users,
  CheckCircle,
  XCircle,
  RefreshCw
} from "lucide-react"
import { LinkedInAccount } from "@/src/features/campaigns/calls"

interface LinkedInAccountCardProps {
  account: LinkedInAccount
  onDisconnect: (accountId: string, email?: string) => void
  isDisconnecting?: boolean
  showDisconnectButton?: boolean
  onRemove?: (accountId: string) => void
  showRemoveButton?: boolean
  isRemoving?: boolean
  simpleRemove?: boolean // New prop for simple remove without modal
  onRefreshProfile?: (accountId: string) => void
  isRefreshingProfile?: boolean
}

export function LinkedInAccountCard({
  account,
  onDisconnect,
  isDisconnecting = false,
  showDisconnectButton = true,
  onRemove,
  showRemoveButton = false,
  isRemoving = false,
  simpleRemove = false,
  onRefreshProfile,
  isRefreshingProfile = false
}: LinkedInAccountCardProps) {
  const [isDisconnectModalOpen, setIsDisconnectModalOpen] = useState(false)
  const fullName = account.firstName && account.lastName
    ? `${account.firstName} ${account.lastName}`
    : account.firstName || account.lastName || 'LinkedIn User'

  const initials = account.firstName && account.lastName
    ? `${account.firstName[0]}${account.lastName[0]}`
    : account.firstName?.[0] || account.lastName?.[0] || 'LU'

  const profileUrl = account.profileUrl.startsWith('http')
    ? account.profileUrl
    : `https://${account.profileUrl}`

  // Check if account has dummy data (firstName === "Linkedin" && lastName === "User")
  const hasDummyData = account.firstName === "LinkedIn" && account.lastName === "User"

  const handleDisconnect = (accountId: string, email?: string) => {
    onDisconnect(accountId, email)
    setIsDisconnectModalOpen(false)
  }

  const handleRemove = () => {
    if (onRemove) {
      onRemove(account.accountId)
    }
  }

  const handleSimpleDisconnect = () => {
    onDisconnect(account.accountId)
  }

  const handleRefreshProfile = () => {
    if (onRefreshProfile) {
      onRefreshProfile(account.accountId)
    }
  }

  return (
    <Card className="group hover:shadow-lg hover:scale-[1.02] transition-all duration-300 border border-gray-200 hover:border-gray-300 bg-white relative overflow-visible">
      <CardContent className="p-4 relative">
        {/* Refresh Icon - positioned at top right */}
        {hasDummyData && onRefreshProfile && (
          <button
            onClick={handleRefreshProfile}
            disabled={isRefreshingProfile}
            className="absolute top-2 right-2 p-1 text-gray-500 hover:text-blue-600 bg-white hover:bg-blue-50 rounded-full shadow-sm border border-gray-200 hover:border-blue-300 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed z-20"
            aria-label="Refresh LinkedIn profile"
          >
            {isRefreshingProfile ? (
              <Loader2 className="h-3 w-3 animate-spin text-blue-600" />
            ) : (
              <RefreshCw className="h-3 w-3" />
            )}
          </button>
        )}
        <div className="flex items-center gap-3">
          <div className="flex-shrink-0">
            {/* Profile Picture */}
            <Avatar className="h-12 w-12 ring-2 ring-gray-100 group-hover:ring-gray-200 transition-all duration-200">
              <AvatarImage
                src={account.profilePictureUrl}
                alt={`${fullName} LinkedIn profile`}
                className="object-cover"
              />
              <AvatarFallback className="bg-gradient-to-br from-gray-100 to-gray-200 text-gray-700 font-semibold text-sm">
                {initials}
              </AvatarFallback>
            </Avatar>
          </div>

          {/* Account Details */}
          <div className="flex-1 min-w-0 space-y-2">
            <div className="space-y-1">
              <h3 className="font-semibold text-gray-900 truncate text-sm leading-tight">
                {fullName}
              </h3>
              <div className="flex flex-wrap items-center gap-1.5">
                {account.premium && (
                  <Badge variant="secondary" className="bg-amber-50 text-amber-700 border-amber-200 text-xs px-2 py-0.5">
                    <Crown className="h-3 w-3 mr-1" />
                    Premium
                  </Badge>
                )}
                <Badge
                  variant={account.isActive ? "default" : "secondary"}
                  className={`text-xs px-2 py-0.5 ${account.isActive
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-gray-50 text-gray-600 border-gray-200"
                    }`}
                >
                  {account.isActive ? (
                    <>
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Active
                    </>
                  ) : (
                    <>
                      <XCircle className="h-3 w-3 mr-1" />
                      Inactive
                    </>
                  )}
                </Badge>
                {
                  (account.profileUrl && account.profileUrl !== 'https://www.linkedin.com/in/user/') && (
                    <Badge
                      variant="outline"
                      className="text-xs px-2 py-1 bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100 transition-colors cursor-pointer"
                      onClick={() => window.open(profileUrl, '_blank', 'noopener,noreferrer')}
                      aria-label={`Visit ${fullName}'s LinkedIn profile`}
                    >
                      <ExternalLink className="h-3 w-3 mr-1" />
                      Visit
                    </Badge>
                  )
                }
              </div>
            </div>

            {/* Connection Limit */}
            {account.connectionLimit && (
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <Users className="h-3 w-3" />
                <span>Limit: {account.connectionLimit} connections</span>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col gap-2 mt-2">
            {simpleRemove ? (
              <button
                onClick={handleSimpleDisconnect}
                disabled={isDisconnecting}
                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label={`Remove ${fullName} from campaign`}
              >
                {isDisconnecting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <XCircle className="h-4 w-4" />
                )}
              </button>
            ) : (
              <>
                {showRemoveButton && onRemove && (
                  <button
                    onClick={handleRemove}
                    disabled={isRemoving}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    aria-label={`Remove ${fullName} from account`}
                  >
                    {isRemoving ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <User className="h-4 w-4" />
                    )}
                  </button>
                )}

                {showDisconnectButton && (
                  <>
                    <button
                      onClick={() => setIsDisconnectModalOpen(true)}
                      disabled={isDisconnecting}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                      aria-label={`Disconnect ${fullName}'s LinkedIn account`}
                    >
                      {isDisconnecting ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </button>

                    <LinkedInDisconnectModal
                      isOpen={isDisconnectModalOpen}
                      onClose={() => setIsDisconnectModalOpen(false)}
                      onConfirm={handleDisconnect}
                      account={account}
                      isDisconnecting={isDisconnecting}
                    />
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}