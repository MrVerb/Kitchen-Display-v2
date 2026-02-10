"use client"

import React from "react"

import { useCalendarEvents } from "@/hooks/use-google-data"
import { format, isToday, isTomorrow, parseISO } from "date-fns"
import { Calendar, MapPin, Loader2 } from "lucide-react"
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
  // Use the subscribed calendar's own color if available
  if (event.calendarColor) {
    return "" // handled via inline style
  }
  return EVENT_COLORS.default
}

function getEventColorStyle(event: CalendarEvent): React.CSSProperties | undefined {
  if (!event.colorId && event.calendarColor) {
    return { backgroundColor: event.calendarColor }
  }
  return undefined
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

function getDayLabel(event: CalendarEvent) {
  const dateStr = event.start.dateTime || event.start.date
  if (!dateStr) return ""
  const date = parseISO(dateStr)
  if (isToday(date)) return "Today"
  if (isTomorrow(date)) return "Tomorrow"
  return format(date, "EEE, MMM d")
}

export function CalendarCard() {
  const { data: events, isLoading, error } = useCalendarEvents()
  const showLoading = isLoading && !events

  if (error?.message === "UNAUTHENTICATED") return null

  return (
    <div className="flex flex-col gap-4 rounded-2xl bg-nest-card p-6 backdrop-blur-xl">
      <div className="flex items-center gap-2">
        <Calendar className="h-6 w-6 text-nest-accent" />
        <h2 className="text-base font-medium uppercase tracking-wider text-nest-text-secondary">
          Upcoming
        </h2>
      </div>

      {showLoading ? (
        <div className="flex items-center justify-center py-6">
          <Loader2 className="h-6 w-6 animate-spin text-nest-text-muted" />
        </div>
      ) : !events || events.length === 0 ? (
        <p className="py-4 text-center text-base text-nest-text-muted">
          No upcoming events
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {groupEventsByDay(events).map(({ label, events: dayEvents }) => (
            <div key={label} className="flex flex-col gap-2">
              <span className="text-sm font-medium uppercase tracking-wider text-nest-text-muted">
                {label}
              </span>
              {dayEvents.map((event) => (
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
                    <span className="text-sm text-nest-text-muted">
                      {formatEventTime(event)}
                    </span>
                    {event.location && (
                      <span className="mt-0.5 flex items-center gap-1.5 text-sm text-nest-text-muted">
                        <MapPin className="h-4 w-4" />
                        <span className="truncate">{event.location}</span>
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function groupEventsByDay(events: CalendarEvent[]) {
  const groups: Record<string, CalendarEvent[]> = {}

  for (const event of events) {
    const label = getDayLabel(event)
    if (!groups[label]) groups[label] = []
    groups[label].push(event)
  }

  return Object.entries(groups).map(([label, events]) => ({
    label,
    events,
  }))
}
