"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"

export default function WhiteLabelSettingsPage() {
  const router = useRouter()

  useEffect(() => {
    // Redirect to main settings page with white-label tab
    router.replace("/settings?tab=white-label")
  }, [router])

  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
        <p className="text-gray-600">Redirecting to white label settings...</p>
      </div>
    </div>
  )
}
