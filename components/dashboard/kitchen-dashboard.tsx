"use client"

import { useAuthStatus } from "@/hooks/use-google-data"
import { ClockCard } from "./clock-card"
import { WeatherCard } from "./weather-card"
import { CalendarCard } from "./calendar-card"
import { MonthCalendarCard } from "./month-calendar-card"
import { TasksCard } from "./tasks-card"
import { PhotoCard } from "./photo-card"
import { PhotoBackground } from "./photo-background"
import { LoginScreen } from "./login-screen"
import { LogOut, RefreshCw } from "lucide-react"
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
    <div className="relative min-h-screen overflow-hidden">
      <PhotoBackground />

      <main className="relative z-10 flex min-h-screen flex-col justify-between p-6 lg:p-10">
        {/* Top section: Clock + Weather */}
        <header className="flex items-start justify-between">
          <ClockCard />
          <div className="flex items-center gap-3">
            <WeatherCard />
            <button
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="rounded-full bg-nest-card p-3 text-nest-text-muted backdrop-blur-xl transition-colors hover:text-nest-text-primary"
              aria-label="Sign out"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </header>

        {/* Bottom section: Cards */}
        <div className="mt-auto flex flex-col gap-4">
          {/* Full width month calendar */}
          <MonthCalendarCard />

          {/* Smaller cards row */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            <CalendarCard />
            <TasksCard />
            <PhotoCard />
          </div>
        </div>
      </main>
    </div>
  )
}
