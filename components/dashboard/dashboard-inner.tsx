"use client"

import { useSettings } from "@/contexts/settings-context"
import { ClockCard } from "./clock-card"
import { WeatherCard } from "./weather-card"
import { CalendarCard } from "./calendar-card"
import { MonthCalendarCard } from "./month-calendar-card"
import { TasksCard } from "./tasks-card"
import { QuoteCard } from "./quote-card"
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
    <div className="relative h-screen overflow-hidden">
      <PhotoBackground />

      <main className="relative z-10 flex h-screen flex-col p-4 lg:p-6">
        {/* Top section: Clock + Weather */}
        <header className="flex shrink-0 items-start justify-between">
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

        {/* Bottom section: 2-column layout (30% / 70%) */}
        <div className="mt-auto flex min-h-0 flex-1 gap-3 pt-3" style={{ display: "grid", gridTemplateColumns: "30% 1fr" }}>
          {/* Left column: Upcoming events (full height) */}
          <div className="min-h-0 overflow-y-auto rounded-2xl scrollbar-hide">
            <CalendarCard />
          </div>

          {/* Right column: Calendar on top, Tasks + Photos below -- equal height rows */}
          <div className="grid min-h-0 gap-3" style={{ gridTemplateRows: "3fr 2fr" }}>
            {/* Month calendar */}
            <div className="min-h-0 overflow-hidden">
              <MonthCalendarCard />
            </div>

            {/* Tasks and Quote side by side */}
            <div className="grid min-h-0 grid-cols-2 gap-3">
              <div className="overflow-y-auto rounded-2xl scrollbar-hide">
                <TasksCard />
              </div>
              <div className="overflow-hidden rounded-2xl">
                <QuoteCard />
              </div>
            </div>
          </div>
        </div>
      </main>

      <SettingsPanel />
    </div>
  )
}
