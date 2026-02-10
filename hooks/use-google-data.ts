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
    {
      refreshInterval: 300000, // Check every 5 minutes
      revalidateOnFocus: false,
      keepPreviousData: true,
      dedupingInterval: 60000,
    }
  )
}

export function useCalendarEvents() {
  return useSWR<CalendarEvent[]>("/api/calendar", fetcher, {
    refreshInterval: 60000,
    revalidateOnFocus: false,
    keepPreviousData: true,
    dedupingInterval: 10000,
  })
}

export function useGoogleTasks() {
  return useSWR<(GoogleTask & { listTitle: string })[]>("/api/tasks", fetcher, {
    refreshInterval: 120000,
    revalidateOnFocus: false,
    keepPreviousData: true,
    dedupingInterval: 10000,
  })
}

export function useGooglePhotos() {
  return useSWR<{
    photos: GooglePhoto[]
    needsPicker?: boolean
    pickerPending?: boolean
  }>("/api/photos", fetcher, {
    refreshInterval: 30000,
    revalidateOnFocus: false,
    keepPreviousData: true,
    dedupingInterval: 10000,
  })
}
