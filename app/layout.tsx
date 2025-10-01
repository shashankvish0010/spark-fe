"use client"

import { Inter } from "next/font/google"
import { usePathname } from "next/navigation"
import { Toaster } from "sonner"

import AuthCheck, { GuestOnly } from "@/src/components/auth/AuthCheck"
import Sidebar from "@/components/sidebar"
import Header from "@/components/header"
import { ThemeProvider } from "@/components/theme-provider"
import { QueryProvider } from "@/src/lib/query-provider"
import { cn } from "@/lib/utils"

import "./globals.css"

const inter = Inter({ subsets: ["latin"] })

const publicPaths = ["/auth/login", "/auth/signup"]

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const isAuthPage = publicPaths.includes(pathname)

  return (
    <html lang="en" suppressHydrationWarning>
      <body className={cn(inter.className, "min-h-screen bg-background")}>
        <QueryProvider>
          <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
            {isAuthPage ? (
              // Auth layout - clean, no navigation (only for guests)
              <GuestOnly fallback={<div>Loading...</div>}>
                <main className="flex-1">{children}</main>
              </GuestOnly>
            ) : (
              // App layout - with navigation when authenticated
              <AuthCheck fallback={<div>Loading...</div>}>
                <div className="flex h-screen bg-white">
                  <Sidebar />
                  <div className="flex flex-col flex-1 overflow-hidden">
                    <Header />
                    {(() => {
                      const isInboxPage = pathname?.startsWith('/inbox') || pathname?.startsWith('/sequencer');
                      return (
                        <main className={cn(
                          'flex-1 bg-gray-50/30',
                          !isInboxPage && 'p-4 overflow-y-auto',
                          isInboxPage && 'overflow-hidden'
                        )}>
                          {children}
                        </main>
                      );
                    })()}
                  </div>
                </div>
              </AuthCheck>
            )}
          </ThemeProvider>
          <Toaster />
        </QueryProvider>
      </body>
    </html>
  )
}
