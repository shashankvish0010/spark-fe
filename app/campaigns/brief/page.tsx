"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"

export default function BriefPacksRedirectPage() {
  const router = useRouter()

  useEffect(() => {
    router.replace('/campaigns/offer')
  }, [router])

  return (
    <div className="flex items-center justify-center h-64">
      <Loader2 className="h-8 w-8 animate-spin" />
    </div>
  )
}
