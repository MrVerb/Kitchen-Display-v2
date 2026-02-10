import useSWR from "swr"
import type { CalendarEvent, GoogleTask, GooglePhoto } from "@/lib/types"

async function fetcher<T>(url: string): Promise<T> {
  const res = await fetch(url)

  if (res.status === 401) {
    // Try to refresh the token
    const refreshRes = await fetch("/api/auth/refresh", { method: "POST" })
    if (refreshRes.ok) {
      // Retry the original request
      const retryRes = await fetch(url)
      if (retryRes.ok) return retryRes.json()
    }
    throw new Error("UNAUTHENTICATED")
  }

  if (!res.ok) throw new Error(`Fetch failed: ${res.status}`)
  return res.json()
}

export function useAuthStatus() {
  return useSWR<{ authenticated: boolean; hasRefreshToken: boolean }>(
    "/api/auth/status",
    fetcher,
    { refreshInterval: 30000 }
  )
}

export function useCalendarEvents() {
  return useSWR<CalendarEvent[]>("/api/calendar", fetcher, {
    refreshInterval: 60000, // Refresh every minute
    revalidateOnFocus: false,
  })
}

export function useGoogleTasks() {
  return useSWR<(GoogleTask & { listTitle: string })[]>("/api/tasks", fetcher, {
    refreshInterval: 120000, // Refresh every 2 minutes
    revalidateOnFocus: false,
  })
}

export function useGooglePhotos() {
  return useSWR<{
    photos: GooglePhoto[]
    needsPicker?: boolean
    pickerPending?: boolean
  }>("/api/photos", fetcher, {
    refreshInterval: 30000, // Poll every 30 seconds (for picker pending state)
    revalidateOnFocus: false,
  })
}
