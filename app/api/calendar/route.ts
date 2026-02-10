import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const accessToken = (await request.cookies).get("google_access_token")?.value

  if (!accessToken) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
  }

  try {
    const now = new Date()
    const endOfDay = new Date(now)
    endOfDay.setHours(23, 59, 59, 999)

    const endOfWeek = new Date(now)
    endOfWeek.setDate(endOfWeek.getDate() + 7)

    const params = new URLSearchParams({
      timeMin: now.toISOString(),
      timeMax: endOfWeek.toISOString(),
      singleEvents: "true",
      orderBy: "startTime",
      maxResults: "20",
    })

    const res = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/primary/events?${params}`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    )

    if (!res.ok) {
      if (res.status === 401) {
        return NextResponse.json({ error: "Token expired" }, { status: 401 })
      }
      throw new Error(`Calendar API error: ${res.status}`)
    }

    const data = await res.json()
    return NextResponse.json(data.items || [])
  } catch (error) {
    console.error("Calendar fetch error:", error)
    return NextResponse.json({ error: "Failed to fetch calendar" }, { status: 500 })
  }
}
