"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Upload, MessageSquare, Users, Calendar, Settings, Home, Database, Workflow, Mail, Bot, Briefcase } from "lucide-react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { useWhiteLabelStatus } from "@/src/features/white-label"

const routes = [
  {
    name: "Dashboard",
    path: "/",
    icon: Home,
  },
  // {
  //   name: "Upload Leads",
  //   path: "/upload",
  //   icon: Upload,
  // },
  {
    name: "Campaigns",
    path: "/campaigns",
    icon: MessageSquare,
  },
  {
    name: "Brief Pack",
    path: "/campaigns/brief",
    icon: Briefcase,
  },
  {
    name: "Your Leads",
    path: "/lead-enrichment",
    icon: Users,
  },
  // {
  //   name: "Sequencer",
  //   path: "/sequencer",
  //   icon: Workflow,
  // },
  {
    name: "Inbox",
    path: "/inbox",
    icon: Mail,
  },
  // {
  //   name: "Inbound Agent",
  //   path: "/inbound-agent",
  //   icon: Bot,
  // },
  // {
  //   name: "Qualified Leads",
  //   path: "/qualified-leads",
  //   icon: Users,
  // },
  // {
  //   name: "CRM Hub",
  //   path: "/crm",
  //   icon: Database,
  // },
  // {
  //   name: "Booked Meetings",
  //   path: "/meetings",
  //   icon: Calendar,
  // },
  {
    name: "Settings",
    path: "/settings",
    icon: Settings,
  },
]

export default function Sidebar() {
  const pathname = usePathname()
  const { isLoading: whiteLabelLoading, isEnabled: isWhiteLabelEnabled, logoUrl: whiteLabelLogoUrl, colorScheme } = useWhiteLabelStatus()

  // Get custom colors or use defaults
  const colors = {
    background: colorScheme?.background || '#FFFFFF',
    border: colorScheme?.secondary || '#E5E7EB',
    sidebarIcon: colorScheme?.accent || '#F59E0B', // Map from backend accent to frontend sidebarIcon
    text: colorScheme?.text || '#6B7280',
    primary: colorScheme?.primary || '#3B82F6'
  }

  // Apply custom colors when white label is enabled
  const sidebarStyle = isWhiteLabelEnabled ? {
    backgroundColor: colors.background
  } : {}

  const sidebarIconColor = isWhiteLabelEnabled ? colors.sidebarIcon : '#F59E0B'

  return (
    <TooltipProvider delayDuration={0}>
      <div 
        className="w-20 flex flex-col items-center py-8 shadow-sm transition-all duration-300"
        style={sidebarStyle}
      >
        {/* Logo */}
        <div className="mb-12">
          <div className="flex items-center justify-center">
            {!whiteLabelLoading && isWhiteLabelEnabled && whiteLabelLogoUrl ? (
              <Image 
                src={whiteLabelLogoUrl} 
                alt="Custom Logo" 
                width={40} 
                height={40} 
                className="drop-shadow-sm rounded-lg object-cover"
                onError={(e) => {
                  // Fallback to default logo if custom logo fails to load
                  const target = e.target as HTMLImageElement
                  target.src = "/images/outsspark-logo.png"
                }}
              />
            ) : (
              <Image 
                src="/images/outsspark-logo.png" 
                alt="OutsSpark" 
                width={40} 
                height={40} 
                className="drop-shadow-sm rounded-lg object-cover" 
              />
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 flex flex-col items-center space-y-4">
          {routes.map((route) => {
            const isActive = pathname === route.path
            return (
              <Tooltip key={route.path}>
                <TooltipTrigger asChild>
                  <Link href={route.path}>
                    <Button
                      variant="ghost"
                      size="icon"
                      className={cn(
                        "w-12 h-12 rounded-2xl transition-all duration-300 relative group border-0",
                        isActive
                          ? "text-white shadow-lg shadow-opacity-25"
                          : "text-gray-300 hover:text-gray-600 hover:bg-gray-50",
                      )}
                      style={isActive ? {
                        backgroundColor: sidebarIconColor,
                        boxShadow: `0 10px 15px -3px ${sidebarIconColor}40`
                      } : {}}
                    >
                      <route.icon className="h-5 w-5" />
                    </Button>
                  </Link>
                </TooltipTrigger>
                <TooltipContent side="right" className="bg-gray-900 text-white text-sm border-0 shadow-lg">
                  {route.name}
                </TooltipContent>
              </Tooltip>
            )
          })}
        </nav>

        {/* Bottom accent */}
        <div className="mt-auto">
          <div 
            className="w-4 h-4 rounded-lg shadow-sm transition-all duration-300"
            style={{ backgroundColor: sidebarIconColor }}
          ></div>
        </div>
      </div>
    </TooltipProvider>
  )
}
