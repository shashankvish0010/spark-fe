"use client"

import { useState } from "react"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Bell, Search, Menu, X, Plus } from "lucide-react"
import { Input } from "@/components/ui/input"

const getPageTitle = (pathname: string) => {
  const routes: Record<string, string> = {
    "/": "Dashboard",
    "/upload": "Upload Leads",
    "/campaigns": "Campaigns",
    "/sequencer": "Sequencer",
    "/qualified-leads": "Qualified Leads",
    "/crm": "CRM Hub",
    "/meetings": "Booked Meetings",
    "/analytics": "Analytics",
    "/settings": "Settings",
  }

  return routes[pathname] || "Dashboard"
}

export default function Header() {
  const pathname = usePathname()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const pageTitle = getPageTitle(pathname)

  return (
    <header className="bg-white/90 backdrop-blur-sm border-b border-gray-50 px-8 py-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-6">
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>

          <h1 className="text-2xl font-light text-gray-900">{pageTitle}</h1>
        </div>

        <div className="flex items-center space-x-6">
          {/* Search */}
          <div className="relative hidden md:block">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-300" />
            <Input
              type="search"
              placeholder="Search..."
              className="pl-12 w-80 h-12 border-0 bg-gray-50 rounded-2xl focus:ring-2 focus:ring-yellow-200 focus:bg-white transition-all"
            />
          </div>

          {/* Notifications */}
          <Button variant="ghost" size="icon" className="relative hover:bg-gray-50 w-12 h-12 rounded-2xl">
            <Bell className="h-5 w-5 text-gray-400" />
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-500 rounded-full"></div>
          </Button>

          {/* Actions */}
          <Button className="bg-yellow-500 hover:bg-yellow-600 text-white shadow-lg shadow-yellow-500/20 h-12 px-6 rounded-2xl border-0">
            <Plus className="h-4 w-4 mr-2" />
            New
          </Button>
        </div>
      </div>
    </header>
  )
}
