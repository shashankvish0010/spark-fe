"use client"

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"

interface SettingsNavigationProps {
  activeTab: string
  onTabChange: (value: string) => void
  tabs: Array<{
    value: string
    label: string
    icon?: React.ReactNode
  }>
  className?: string
}

export function SettingsNavigation({ 
  activeTab, 
  onTabChange, 
  tabs, 
  className 
}: SettingsNavigationProps) {
  return (
    <Tabs value={activeTab} onValueChange={onTabChange} className={cn("w-full max-w-sm", className)}>
      <TabsList className="grid w-full grid-cols-1 md:grid-cols-2 lg:grid-cols-3 bg-gray-100 p-1 rounded-xl h-auto">
        {tabs.map((tab) => (
          <TabsTrigger
            key={tab.value}
            value={tab.value}
            className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-gray-900 text-gray-600 font-medium py-2 px-3 text-sm transition-all duration-200 hover:text-gray-900"
          >
            <div className="flex items-center gap-1.5">
              {tab.icon}
              <span className="hidden sm:inline text-xs">{tab.label}</span>
            </div>
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  )
}
