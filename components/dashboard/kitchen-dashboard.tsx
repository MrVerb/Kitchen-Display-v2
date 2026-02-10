"use client"

import { useAuthStatus } from "@/hooks/use-google-data"
import { SettingsProvider } from "@/contexts/settings-context"
import { ClockCard } from "./clock-card"
import { WeatherCard } from "./weather-card"
import { CalendarCard } from "./calendar-card"
import { MonthCalendarCard } from "./month-calendar-card"
import { TasksCard } from "./tasks-card"
import { PhotoCard } from "./photo-card"
import { PhotoBackground } from "./photo-background"
import { LoginScreen } from "./login-screen"
import { SettingsPanel } from "./settings-panel"
import { DashboardInner } from "./dashboard-inner"
import { LogOut, Settings, RefreshCw } from "lucide-react"
import { useState } from "react"

export function KitchenDashboard() {
  const { data: authStatus, isLoading: authLoading, mutate } = useAuthStatus()
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  async function handleLogout() {
    setIsLoggingOut(true)
    await fetch("/api/auth/logout", { method: "POST" })
    mutate()
    setIsLoggingOut(false)
  }

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#1a1a2e] via-[#16213e] to-[#0f3460]">
        <RefreshCw className="h-8 w-8 animate-spin text-nest-text-secondary" />
      </div>
    )
  }

  if (!authStatus?.authenticated) {
    return <LoginScreen />
  }

  return (
    <SettingsProvider>
      <DashboardInner onLogout={handleLogout} isLoggingOut={isLoggingOut} />
    </SettingsProvider>
  )
}
