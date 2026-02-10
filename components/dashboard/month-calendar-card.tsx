"use client"

import React, { useEffect, useCallback } from "react"
import { createPortal } from "react-dom"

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
  isTomorrow,
  parseISO,
  isSameDay,
} from "date-fns"
import { CalendarDays, ChevronLeft, ChevronRight, Loader2, X, MapPin, Clock } from "lucide-react"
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

function formatEventTime(event: CalendarEvent) {
  if (event.start.date) return "All day"
  if (event.start.dateTime) {
    const start = format(parseISO(event.start.dateTime), "h:mm a")
    const end = event.end?.dateTime
      ? format(parseISO(event.end.dateTime), "h:mm a")
      : ""
    return end ? `${start} - ${end}` : start
  }
  return ""
}

function getDayLabel(day: Date) {
  if (isToday(day)) return "Today"
  if (isTomorrow(day)) return "Tomorrow"
  return format(day, "EEEE, MMMM d")
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

/* ------------------------------------------------------------------ */
/*  Day Events Modal                                                   */
/* ------------------------------------------------------------------ */
function DayEventsModal({
  day,
  events,
  onClose,
}: {
  day: Date
  events: CalendarEvent[]
  onClose: () => void
}) {
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    },
    [onClose]
  )

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [handleKeyDown])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Events for ${format(day, "MMMM d, yyyy")}`}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

      {/* Modal */}
      <div
        className="relative flex max-h-[80vh] w-full max-w-md animate-in fade-in zoom-in-95 flex-col rounded-2xl bg-nest-card shadow-2xl ring-1 ring-white/10 backdrop-blur-xl duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between px-6 pt-6 pb-4">
          <div className="flex flex-col">
            <span className="text-sm font-medium uppercase tracking-wider text-nest-text-muted">
              {getDayLabel(day)}
            </span>
            <span className="text-lg font-semibold text-nest-text-primary">
              {format(day, "MMMM d, yyyy")}
            </span>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-nest-card-inner text-nest-text-secondary transition-colors hover:text-nest-text-primary"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Events list — scrollable */}
        {events.length === 0 ? (
          <p className="px-6 pb-6 py-6 text-center text-base text-nest-text-muted">
            No events this day
          </p>
        ) : (
          <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6">
            <div className="flex flex-col gap-2">
              {events.map((event) => (
                <div
                  key={event.id}
                  className="flex items-start gap-3 rounded-xl bg-nest-card-inner px-4 py-3"
                >
                  <div
                    className={`mt-1.5 h-3 w-3 flex-shrink-0 rounded-full ${getEventColor(event)}`}
                    style={getEventColorStyle(event)}
                  />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-base font-medium text-nest-text-primary">
                      {event.summary}
                    </span>
                    <span className="flex items-center gap-1.5 text-sm text-nest-text-muted">
                      <Clock className="h-3.5 w-3.5" />
                      {formatEventTime(event)}
                    </span>
                    {event.location && (
                      <span className="mt-0.5 flex items-center gap-1.5 text-sm text-nest-text-muted">
                        <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
                        <span className="truncate">{event.location}</span>
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Month Calendar Card                                                */
/* ------------------------------------------------------------------ */
export function MonthCalendarCard() {
  const { data: events, isLoading } = useCalendarEvents()
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [selectedDay, setSelectedDay] = useState<Date | null>(null)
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
              const hasEvents = dayEvents.length > 0

              return (
                <button
                  type="button"
                  key={day.toISOString()}
                  onClick={() => inMonth && setSelectedDay(day)}
                  className={`relative flex min-h-0 flex-col overflow-hidden rounded-lg p-1.5 text-left transition-colors ${
                    today
                      ? "bg-nest-accent/15 ring-1 ring-nest-accent/40"
                      : inMonth
                        ? "bg-nest-card-inner"
                        : "bg-transparent opacity-30"
                  } ${inMonth ? "cursor-pointer hover:ring-1 hover:ring-nest-accent/30" : "cursor-default"} ${hasEvents && inMonth ? "ring-1 ring-white/5" : ""}`}
                  disabled={!inMonth}
                  aria-label={`${format(day, "MMMM d")}${hasEvents ? `, ${dayEvents.length} event${dayEvents.length > 1 ? "s" : ""}` : ""}`}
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
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Day events modal — portaled to body so it centers on the full viewport */}
      {selectedDay &&
        createPortal(
          <DayEventsModal
            day={selectedDay}
            events={getEventsForDay(events || [], selectedDay)}
            onClose={() => setSelectedDay(null)}
          />,
          document.body
        )}
    </div>
  )
}
