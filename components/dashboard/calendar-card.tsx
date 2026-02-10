"use client"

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

function getEventColor(colorId?: string) {
  return EVENT_COLORS[colorId || "default"] || EVENT_COLORS.default
}

function formatEventTime(event: CalendarEvent) {
  if (event.start.date) return "All day"
  if (event.start.dateTime) {
    return format(parseISO(event.start.dateTime), "h:mm a")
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
    <div className="flex flex-col gap-3 rounded-2xl bg-nest-card p-5 backdrop-blur-xl">
      <div className="flex items-center gap-2">
        <Calendar className="h-5 w-5 text-nest-accent" />
        <h2 className="text-sm font-medium uppercase tracking-wider text-nest-text-secondary">
          Upcoming
        </h2>
      </div>

      {showLoading ? (
        <div className="flex items-center justify-center py-6">
          <Loader2 className="h-5 w-5 animate-spin text-nest-text-muted" />
        </div>
      ) : !events || events.length === 0 ? (
        <p className="py-4 text-center text-sm text-nest-text-muted">
          No upcoming events
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {groupEventsByDay(events).map(({ label, events: dayEvents }) => (
            <div key={label} className="flex flex-col gap-1.5">
              <span className="text-xs font-medium uppercase tracking-wider text-nest-text-muted">
                {label}
              </span>
              {dayEvents.map((event) => (
                <div
                  key={event.id}
                  className="flex items-start gap-3 rounded-xl bg-nest-card-inner px-3 py-2.5"
                >
                  <div
                    className={`mt-1 h-2.5 w-2.5 flex-shrink-0 rounded-full ${getEventColor(event.colorId)}`}
                  />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-sm font-medium text-nest-text-primary">
                      {event.summary}
                    </span>
                    <span className="text-xs text-nest-text-muted">
                      {formatEventTime(event)}
                    </span>
                    {event.location && (
                      <span className="mt-0.5 flex items-center gap-1 text-xs text-nest-text-muted">
                        <MapPin className="h-3 w-3" />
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
