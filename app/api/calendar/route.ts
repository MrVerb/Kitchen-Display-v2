import { NextRequest, NextResponse } from "next/server"
import { getAccessToken, applyTokenCookies } from "@/lib/get-access-token"

interface GoogleCalendarListEntry {
  id: string
  summary: string
  backgroundColor?: string
  selected?: boolean
  primary?: boolean
  accessRole: string
}

interface GoogleCalendarEvent {
  id: string
  summary?: string
  description?: string
  start: { dateTime?: string; date?: string }
  end: { dateTime?: string; date?: string }
  location?: string
  colorId?: string
}

export async function GET(request: NextRequest) {
  const tokenResult = await getAccessToken(request)

  if (!tokenResult) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
  }

  const headers = { Authorization: `Bearer ${tokenResult.accessToken}` }

  try {
    // 1. Fetch all calendars the user has (owned + subscribed)
    const calListRes = await fetch(
      "https://www.googleapis.com/calendar/v3/users/me/calendarList",
      { headers }
    )

    if (!calListRes.ok) {
      if (calListRes.status === 401) {
        return NextResponse.json({ error: "Token expired" }, { status: 401 })
      }
      throw new Error(`CalendarList API error: ${calListRes.status}`)
    }

    const calListData = await calListRes.json()
    const calendars: GoogleCalendarListEntry[] = calListData.items || []

    // Filter to calendars the user has selected (visible in Google Calendar)
    const visibleCalendars = calendars.filter((cal) => cal.selected !== false)

    // 2. Fetch events from each visible calendar in parallel
    const now = new Date()
    const endOfRange = new Date(now)
    endOfRange.setDate(endOfRange.getDate() + 30) // Fetch 30 days for month view

    const params = new URLSearchParams({
      timeMin: now.toISOString(),
      timeMax: endOfRange.toISOString(),
      singleEvents: "true",
      orderBy: "startTime",
      maxResults: "50",
    })

    const eventPromises = visibleCalendars.map(async (cal) => {
      try {
        const res = await fetch(
          `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(cal.id)}/events?${params}`,
          { headers }
        )
        if (!res.ok) return []
        const data = await res.json()
        // Tag each event with the calendar's color and name
        return (data.items || []).map((event: GoogleCalendarEvent) => ({
          ...event,
          calendarId: cal.id,
          calendarName: cal.summary,
          calendarColor: cal.backgroundColor,
        }))
      } catch {
        return []
      }
    })

    const allEventArrays = await Promise.all(eventPromises)
    const allEvents = allEventArrays
      .flat()
      .filter((e: GoogleCalendarEvent) => e.summary) // Skip events with no title
      .sort((a: GoogleCalendarEvent, b: GoogleCalendarEvent) => {
        const aDate = a.start.dateTime || a.start.date || ""
        const bDate = b.start.dateTime || b.start.date || ""
        return aDate.localeCompare(bDate)
      })

    const response = NextResponse.json(allEvents)
    return applyTokenCookies(response, tokenResult)
  } catch (error) {
    console.error("Calendar fetch error:", error)
    return NextResponse.json(
      { error: "Failed to fetch calendar" },
      { status: 500 }
    )
  }
}
