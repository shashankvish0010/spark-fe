"use client"

import { useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Menu, X, LogOut } from "lucide-react"
import { InboxNotification } from "@/components/InboxNotification"

const getPageTitle = (pathname: string) => {
  const routes: Record<string, string> = {
    "/": "Dashboard",
    "/campaigns/create": "Create Campaign",
    "/upload": "Upload Leads",
    "/campaigns": "Campaigns",
    "/sequencer": "Sequencer",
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
    <header className="bg-white/90 backdrop-blur-sm border-b border-gray-100 p-6">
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
            className="hover:bg-red-50 hover:border-red-200 hover:text-red-600 h-12 px-6 rounded-2xl border transition-all"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>
      </div>
    </header>
  )
}
