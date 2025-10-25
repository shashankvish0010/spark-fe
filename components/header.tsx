"use client"

import { useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Menu, X, LogOut } from "lucide-react"
import { InboxNotification } from "@/components/InboxNotification"

const getPageTitle = (pathname: string) => {
  // Check for specific brief pack routes first
  if (pathname.match(/^\/campaigns\/brief\/[^\/]+\/icp$/)) {
    return "ICP Form"
  }

  if (pathname.match(/^\/campaigns\/brief\/[^\/]+\/prompts$/)) {
    return "AI Prompts Configuration"
  }

  if (pathname.match(/^\/campaigns\/brief\/[^\/]+\/simulator$/)) {
    return "Real-Life Simulator"
  }

  // Check for exact brief page
  if (pathname === "/campaigns/brief") {
    return "Campaign Brief Packs"
  }

  // Check for dynamic routes
  if (pathname.match(/^\/campaigns\/[^\/]+\/edit$/)) {
    return "Edit Campaign"
  }

  if (pathname.match(/^\/campaigns\/[^\/]+\/dashboard$/)) {
    return "Campaign Dashboard"
  }

  if (pathname.match(/^\/campaigns\/[^\/]+\/leads$/)) {
    return "Campaign Leads"
  }

  if (pathname.match(/^\/campaigns\/[^\/]+$/)) {
    return "Campaign Details"
  }

  const routes: Record<string, string> = {
    "/": "Dashboard",
    "/campaigns/create": "Create Campaign",
    "/upload": "Upload Leads",
    "/campaigns": "Campaigns",
    "/lead-enrichment": "Your Leads",
    "/sequencer": "Visual Sequencer",
    "/qualified-leads": "Qualified Leads",
    "/crm": "CRM Hub",
    "/meetings": "Booked Meetings",
    "/analytics": "Analytics",
    "/settings": "Settings",
    "/inbox": "Inbox",
    "/inbound-agent": "Inbound Agent",
  }

  return routes[pathname] || "Dashboard"
}

export default function Header() {
  const pathname = usePathname()
  const router = useRouter()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const pageTitle = getPageTitle(pathname)

  const handleLogout = () => {
    // Clear any stored authentication tokens
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    
    // Redirect to login page
    router.push('/login')
  }

  return (
    <header className="bg-white/90 backdrop-blur-sm border-b border-gray-100 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>

          <h1 className="text-2xl font-bold text-gray-900">{pageTitle}</h1>
        </div>

        <div className="flex items-center space-x-6">
          {/* Inbox Notifications */}
          <InboxNotification />

          {/* Logout Button */}
          <Button 
            onClick={handleLogout}
            variant="outline" 
            className="hover:bg-red-50 hover:border-red-200 hover:text-red-600 h-10 p-6 rounded-xl border transition-all text-sm"
          >
            <LogOut className="h-2 w-2 mr-2" />
            Logout
          </Button>
        </div>
      </div>
    </header>
  )
}
