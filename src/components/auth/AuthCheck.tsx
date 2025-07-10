"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useIsAuthenticated } from "@/src/features/auth"

interface AuthCheckProps {
  children: React.ReactNode
  fallback?: React.ReactNode
  redirectTo?: string
}

export default function AuthCheck({ 
  children, 
  fallback = null, 
  redirectTo = "/auth/login" 
}: AuthCheckProps) {
  const { isAuthenticated, isLoading } = useIsAuthenticated()
  const router = useRouter()
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    if (isMounted && !isLoading && !isAuthenticated) {
      router.push(redirectTo)
    }
  }, [isMounted, isAuthenticated, isLoading, router, redirectTo])

  // Show nothing during SSR and initial hydration
  if (!isMounted || isLoading) {
    return fallback
  }

  // Show children only if authenticated
  return isAuthenticated ? <>{children}</> : fallback
}

// Component to redirect authenticated users away from auth pages
interface GuestOnlyProps {
  children: React.ReactNode
  fallback?: React.ReactNode
  redirectTo?: string
}

export function GuestOnly({ 
  children, 
  fallback = null, 
  redirectTo = "/" 
}: GuestOnlyProps) {
  const { isAuthenticated, isLoading } = useIsAuthenticated()
  const router = useRouter()
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    if (isMounted && !isLoading && isAuthenticated) {
      router.push(redirectTo)
    }
  }, [isMounted, isAuthenticated, isLoading, router, redirectTo])

  // Show nothing during SSR and initial hydration
  if (!isMounted || isLoading) {
    return fallback
  }

  // Show children only if NOT authenticated
  return !isAuthenticated ? <>{children}</> : fallback
} 