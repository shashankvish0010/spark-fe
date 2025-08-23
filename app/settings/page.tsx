"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { SettingsNavigation } from "@/components/ui/settings-navigation"
import { AccountSettings } from "@/components/settings/AccountSettings"
import { WhiteLabelSettings } from "@/components/settings/WhiteLabelSettings"
import { AccountConnections } from "@/components/settings/AccountConnections"
import { User, Palette, Link as LinkIcon, Loader2 } from "lucide-react"

export default function SettingsPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [activeTab, setActiveTab] = useState("account")
  
  // Navigation tabs configuration
  const navigationTabs = [
    {
      value: "account",
      label: "Account",
      icon: <User className="h-4 w-4" />
    },
    {
      value: "connections",
      label: "Connections",
      icon: <LinkIcon className="h-4 w-4" />
    },
    {
      value: "white-label",
      label: "White Label",
      icon: <Palette className="h-4 w-4" />
    }
  ]

  // Handle tab change and update URL
  const handleTabChange = (value: string) => {
    setActiveTab(value)
    router.push(`/settings?tab=${value}`)
  }

  // Load active tab from URL on mount
  useEffect(() => {
    const tabParam = searchParams.get('tab')
    if (tabParam && navigationTabs.some(tab => tab.value === tabParam)) {
      setActiveTab(tabParam)
    }
  }, [searchParams])

  // Render the appropriate section based on active tab
  const renderActiveSection = () => {
    switch (activeTab) {
      case "account":
        return <AccountSettings />
      case "white-label":
        return <WhiteLabelSettings />
      case "connections":
        return <AccountConnections />
      default:
        return <AccountSettings />
    }
  }

  return (
    <div className="w-full mx-auto space-y-6">
      {/* Navigation Tabs - Centered with proper constraints */}
      <div>
        <SettingsNavigation
          activeTab={activeTab}
          onTabChange={handleTabChange}
          tabs={navigationTabs}
        />
      </div>

      {/* Content Section */}
      <div className="min-h-[600px]">
        {renderActiveSection()}
      </div>
    </div>
  )
}
