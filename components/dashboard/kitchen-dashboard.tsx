"use client"

import { useAuthStatus } from "@/hooks/use-google-data"
import { SettingsProvider } from "@/contexts/settings-context"
import { DashboardInner } from "./dashboard-inner"
import { LoginScreen } from "./login-screen"
import { useState, useEffect, useRef } from "react"

export function KitchenDashboard() {
  const { data: authStatus, isLoading: authLoading, mutate } = useAuthStatus()
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [ready, setReady] = useState(false)
  const wasAuthed = useRef(false)

  // Track if we've ever been authenticated to avoid unmounting
  useEffect(() => {
    if (authStatus?.authenticated) {
      wasAuthed.current = true
      // Small delay to allow background image to start loading before fade-in
      const timer = setTimeout(() => setReady(true), 100)
      return () => clearTimeout(timer)
    }
  }, [authStatus?.authenticated])

  async function handleLogout() {
    setIsLoggingOut(true)
    wasAuthed.current = false
    setReady(false)
    await fetch("/api/auth/logout", { method: "POST" })
    mutate()
    setIsLoggingOut(false)
  }

  // Show login only if we're sure user is NOT authenticated
  // (not during loading, and never if we were previously authed)
  if (!authLoading && !authStatus?.authenticated && !wasAuthed.current) {
    return <LoginScreen />
  }

  // Keep dashboard mounted once authenticated (or while loading after auth)
  return (
    <SettingsProvider>
      <div
        className="transition-opacity duration-700 ease-in"
        style={{ opacity: ready ? 1 : 0 }}
      >
        <DashboardInner onLogout={handleLogout} isLoggingOut={isLoggingOut} />
      </div>
    </SettingsProvider>
  )
}
