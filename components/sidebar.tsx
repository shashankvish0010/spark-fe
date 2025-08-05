"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Upload, MessageSquare, Users, Calendar, Settings, Home, Database, Workflow, Mail, Bot, Mail } from "lucide-react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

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
    name: "Sequencer",
    path: "/sequencer",
    icon: Workflow,
  },
  {
    name: "Inbox",
    path: "/inbox",
    icon: Mail,
  },
  {
    name: "Inbox",
    path: "/inbox",
    icon: Mail,
  },
  {
    name: "Inbound Agent",
    path: "/inbound-agent",
    icon: Bot,
  },
  {
    name: "Qualified Leads",
    path: "/qualified-leads",
    icon: Users,
  },
  {
    name: "CRM Hub",
    path: "/crm",
    icon: Database,
  },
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

  return (
    <TooltipProvider delayDuration={0}>
      <div className="w-20 bg-white border-r border-gray-100 flex flex-col items-center py-8 shadow-sm">
        {/* Logo */}
        <div className="mb-12">
          <div className="flex items-center justify-center">
            <Image src="/images/outsspark-logo.png" alt="OutsSpark" width={40} height={40} className="drop-shadow-sm" />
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
                          ? "bg-yellow-500 text-white shadow-lg shadow-yellow-500/25"
                          : "text-gray-300 hover:text-gray-600 hover:bg-gray-50",
                      )}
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
          <div className="w-4 h-4 bg-yellow-500 rounded-lg shadow-sm"></div>
        </div>
      </div>
    </TooltipProvider>
  )
}
