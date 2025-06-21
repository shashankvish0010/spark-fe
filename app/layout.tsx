"use client"

import { Inter } from "next/font/google"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { usePathname, useRouter } from "next/navigation"
import { useEffect } from "react"
import { Toaster } from "sonner"

import { AuthCheck } from "@/src/components/auth/AuthCheck"
import Sidebar from "@/components/sidebar"
import Header from "@/components/header"
import { ThemeProvider } from "@/components/theme-provider"
import { cn } from "@/lib/utils"
import { isAuthenticated } from "@/src/utils/auth"

import "./globals.css"

const inter = Inter({ subsets: ["latin"] })
const queryClient = new QueryClient()

const publicPaths = ["/auth/login", "/auth/signup"]

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const isAuthPage = publicPaths.includes(pathname)
  const isAuthed = isAuthenticated()

  useEffect(() => {
    // If user is not authenticated and trying to access a protected route
    if (!isAuthed && !isAuthPage) {
      router.push("/auth/login")
    }
    // If user is authenticated and trying to access auth pages
    else if (isAuthed && isAuthPage) {
      router.push("/")
    }
  }, [isAuthPage, pathname, router, isAuthed])

  return (
    <html lang="en" suppressHydrationWarning>
      <body className={cn(inter.className, "min-h-screen bg-background")}>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
            <AuthCheck>
              {isAuthPage ? (
                // Auth layout - clean, no navigation
                <main className="flex-1">{children}</main>
              ) : (
                // App layout - with navigation when authenticated
                <div className="flex h-screen bg-white">
                  {isAuthed && <Sidebar />}
                  <div className="flex flex-col flex-1 overflow-hidden">
                    {isAuthed && <Header />}
                    <main className="flex-1 overflow-y-auto bg-gray-50/30 p-8">
                      {children}
                    </main>
                  </div>
                </div>
              )}
            </AuthCheck>
          </ThemeProvider>
          <Toaster />
        </QueryClientProvider>
      </body>
    </html>
  )
}
