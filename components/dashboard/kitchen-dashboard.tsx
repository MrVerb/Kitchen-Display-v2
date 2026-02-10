"use client"

import { useAuthStatus } from "@/hooks/use-google-data"
import { SettingsProvider } from "@/contexts/settings-context"
import { DashboardInner } from "./dashboard-inner"
import { LoginScreen } from "./login-screen"
import { useState, useEffect, useRef, useCallback } from "react"

export function KitchenDashboard() {
  const { data: authStatus, isLoading: authLoading, mutate } = useAuthStatus()
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [ready, setReady] = useState(false)
  const wasAuthed = useRef(false)

  const isAuthenticated = authStatus?.authenticated === true

  // Once authenticated, latch it — never go back to login unless explicitly logging out
  useEffect(() => {
    if (isAuthenticated) {
      wasAuthed.current = true
      const timer = setTimeout(() => setReady(true), 100)
      return () => clearTimeout(timer)
    }
  }, [isAuthenticated])

  const handleLogout = useCallback(async () => {
    setIsLoggingOut(true)
    wasAuthed.current = false
    setReady(false)
    try {
      await fetch("/api/auth/logout", { method: "POST" })
    } finally {
      mutate({ authenticated: false, hasRefreshToken: false }, false)
      setIsLoggingOut(false)
    }
  }, [mutate])

  // Show login only if:
  // 1. Not currently loading auth status
  // 2. Auth status explicitly says not authenticated
  // 3. We have NEVER been authenticated in this session (wasAuthed ref)
  // This prevents brief flickers during token refresh from unmounting the dashboard
  const showLogin =
    !authLoading && !isAuthenticated && !wasAuthed.current && !isLoggingOut

  if (showLogin) {
    return <LoginScreen />
  }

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
