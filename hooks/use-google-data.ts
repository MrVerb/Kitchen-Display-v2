import useSWR, { type SWRConfiguration } from "swr"
import type { CalendarEvent, GoogleTask, GooglePhoto } from "@/lib/types"

// Track if a token refresh is already in flight to avoid multiple concurrent refreshes
let refreshPromise: Promise<boolean> | null = null

async function refreshToken(): Promise<boolean> {
  if (refreshPromise) return refreshPromise
  refreshPromise = fetch("/api/auth/refresh", { method: "POST" })
    .then((res) => res.ok)
    .finally(() => {
      refreshPromise = null
    })
  return refreshPromise
}

async function fetcher<T>(url: string): Promise<T> {
  const res = await fetch(url)

  if (res.status === 401) {
    const refreshed = await refreshToken()
    if (refreshed) {
      const retryRes = await fetch(url)
      if (retryRes.ok) return retryRes.json()
    }
    throw new Error("UNAUTHENTICATED")
  }

  if (!res.ok) throw new Error(`Fetch failed: ${res.status}`)
  return res.json()
}

// Shared SWR options: silent background refresh, never flash loading states
const silentRefreshOptions: SWRConfiguration = {
  revalidateOnFocus: false,
  revalidateOnReconnect: true,
  keepPreviousData: true,
  dedupingInterval: 10000,
  errorRetryCount: 3,
  errorRetryInterval: 5000,
  onErrorRetry: (error, _key, _config, revalidate, { retryCount }) => {
    // Don't retry on auth errors -- the fetcher already handled token refresh
    if (error.message === "UNAUTHENTICATED") return
    // Retry with exponential backoff, max 3 retries
    if (retryCount >= 3) return
    setTimeout(() => revalidate({ retryCount }), 5000 * (retryCount + 1))
  },
}

export function useAuthStatus() {
  return useSWR<{ authenticated: boolean; hasRefreshToken: boolean }>(
    "/api/auth/status",
    fetcher,
    {
      ...silentRefreshOptions,
      refreshInterval: 300000,
      dedupingInterval: 60000,
      compare: (a, b) => JSON.stringify(a) === JSON.stringify(b),
    }
  )
}

export function useCalendarEvents() {
  return useSWR<CalendarEvent[]>("/api/calendar", fetcher, {
    ...silentRefreshOptions,
    refreshInterval: 60000,
  })
}

export function useGoogleTasks() {
  return useSWR<(GoogleTask & { listTitle: string })[]>("/api/tasks", fetcher, {
    ...silentRefreshOptions,
    refreshInterval: 120000,
  })
}

export function useGooglePhotos() {
  return useSWR<{
    photos: GooglePhoto[]
    needsPicker?: boolean
    pickerPending?: boolean
  }>("/api/photos", fetcher, {
    ...silentRefreshOptions,
    refreshInterval: 300000, // 5 min – photo list rarely changes
    compare: (a, b) => JSON.stringify(a) === JSON.stringify(b),
  })
}
