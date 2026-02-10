"use client"

import React from "react"

import { useCalendarEvents } from "@/hooks/use-google-data"
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isToday,
  parseISO,
  isSameDay,
} from "date-fns"
import { CalendarDays, ChevronLeft, ChevronRight, Loader2 } from "lucide-react"
import { useState } from "react"
import type { CalendarEvent } from "@/lib/types"

const EVENT_COLORS: Record<string, string> = {
  "1": "bg-[#7986CB]",
  "2": "bg-[#33B679]",
  "3": "bg-[#8E24AA]",
  "4": "bg-[#E67C73]",
  "5": "bg-[#F6BF26]",
  "6": "bg-[#F4511E]",
  "7": "bg-[#039BE5]",
  "8": "bg-[#616161]",
  "9": "bg-[#3F51B5]",
  "10": "bg-[#0B8043]",
  "11": "bg-[#D50000]",
  default: "bg-nest-accent",
}

function getEventColor(event: CalendarEvent) {
  if (event.colorId && EVENT_COLORS[event.colorId]) {
    return EVENT_COLORS[event.colorId]
  }
  if (event.calendarColor) {
    return ""
  }
  return EVENT_COLORS.default
}

function getEventColorStyle(event: CalendarEvent): React.CSSProperties | undefined {
  if (!event.colorId && event.calendarColor) {
    return { backgroundColor: event.calendarColor }
  }
  return undefined
}

function getEventsForDay(events: CalendarEvent[], day: Date) {
  return events.filter((event) => {
    const dateStr = event.start.dateTime || event.start.date
    if (!dateStr) return false
    return isSameDay(parseISO(dateStr), day)
  })
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

export function MonthCalendarCard() {
  const { data: events, isLoading } = useCalendarEvents()
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const showLoading = isLoading && !events

  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)
  const calendarStart = startOfWeek(monthStart)
  const calendarEnd = endOfWeek(monthEnd)
  const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd })

  function prevMonth() {
    setCurrentMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
    )
  }

  function nextMonth() {
    setCurrentMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
    )
  }

  return (
    <div className="flex h-full flex-col gap-2 rounded-2xl bg-nest-card p-4 backdrop-blur-xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-6 w-6 text-nest-accent" />
          <h2 className="text-base font-medium uppercase tracking-wider text-nest-text-secondary">
            Calendar
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={prevMonth}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-nest-card-inner text-nest-text-secondary transition-colors hover:text-nest-text-primary"
            aria-label="Previous month"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <span className="min-w-[140px] text-center text-lg font-medium text-nest-text-primary">
            {format(currentMonth, "MMMM yyyy")}
          </span>
          <button
            onClick={nextMonth}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-nest-card-inner text-nest-text-secondary transition-colors hover:text-nest-text-primary"
            aria-label="Next month"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      {showLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-nest-text-muted" />
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col gap-1">
          {/* Weekday headers */}
          <div className="grid shrink-0 grid-cols-7 gap-1">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="py-1 text-center text-xs font-medium uppercase tracking-wide text-nest-text-muted"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Days grid -- fills remaining height equally across rows */}
          <div
            className="grid min-h-0 flex-1 grid-cols-7 gap-1"
            style={{ gridTemplateRows: `repeat(${Math.ceil(days.length / 7)}, 1fr)` }}
          >
            {days.map((day) => {
              const dayEvents = getEventsForDay(events || [], day)
              const inMonth = isSameMonth(day, currentMonth)
              const today = isToday(day)

              return (
                <div
                  key={day.toISOString()}
                  className={`relative flex min-h-0 flex-col overflow-hidden rounded-lg p-1.5 transition-colors ${
                    today
                      ? "bg-nest-accent/15 ring-1 ring-nest-accent/40"
                      : inMonth
                        ? "bg-nest-card-inner"
                        : "bg-transparent opacity-30"
                  }`}
                >
                  <span
                    className={`shrink-0 text-sm font-medium leading-tight ${
                      today
                        ? "text-nest-accent"
                        : inMonth
                          ? "text-nest-text-primary"
                          : "text-nest-text-muted"
                    }`}
                  >
                    {format(day, "d")}
                  </span>
                  {dayEvents.length > 0 && (
                    <div className="mt-0.5 flex min-h-0 flex-1 flex-col gap-px overflow-hidden">
                      {dayEvents.slice(0, 2).map((event) => (
                        <div
                          key={event.id}
                          className="flex shrink-0 items-center gap-1 overflow-hidden"
                        >
                          <div
                            className={`h-1.5 w-1.5 flex-shrink-0 rounded-full ${getEventColor(event)}`}
                            style={getEventColorStyle(event)}
                          />
                          <span className="truncate text-[10px] leading-tight text-nest-text-secondary">
                            {event.summary}
                          </span>
                        </div>
                      ))}
                      {dayEvents.length > 2 && (
                        <span className="shrink-0 text-[10px] leading-tight text-nest-text-muted">
                          +{dayEvents.length - 2}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
