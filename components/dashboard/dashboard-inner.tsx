"use client"

import { useSettings } from "@/contexts/settings-context"
import { ClockCard } from "./clock-card"
import { WeatherCard } from "./weather-card"
import { CalendarCard } from "./calendar-card"
import { MonthCalendarCard } from "./month-calendar-card"
import { TasksCard } from "./tasks-card"
import { PhotoCard } from "./photo-card"
import { PhotoBackground } from "./photo-background"
import { SettingsPanel } from "./settings-panel"
import { LogOut, Settings } from "lucide-react"

interface DashboardInnerProps {
  onLogout: () => void
  isLoggingOut: boolean
}

export function DashboardInner({ onLogout, isLoggingOut }: DashboardInnerProps) {
  const { openSettings } = useSettings()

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
              onClick={openSettings}
              className="rounded-full bg-nest-card p-3 text-nest-text-muted backdrop-blur-xl transition-colors hover:text-nest-text-primary"
              aria-label="Open settings"
            >
              <Settings className="h-5 w-5" />
            </button>
            <button
              onClick={onLogout}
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
          <MonthCalendarCard />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            <CalendarCard />
            <TasksCard />
            <PhotoCard />
          </div>
        </div>
      </main>

      <SettingsPanel />
    </div>
  )
}
