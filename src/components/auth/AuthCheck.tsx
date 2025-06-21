"use client"

import { useEffect } from "react"
import { useRouter, usePathname } from "next/navigation"
import { isAuthenticated } from "@/src/utils/auth"

const publicPaths = ["/auth/login", "/auth/signup"]

export function AuthCheck({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  
  useEffect(() => {
    const isPublicPath = publicPaths.includes(pathname)
    const isAuthed = isAuthenticated()

    if (!isAuthed && !isPublicPath) {
      router.push("/auth/login")
    } else if (isAuthed && isPublicPath) {
      router.push("/")
    }
  }, [pathname, router])

  return <>{children}</>
} 