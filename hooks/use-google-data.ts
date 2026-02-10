import useSWR, { type SWRConfiguration } from "swr"
import type { CalendarEvent, GoogleTask, GooglePhoto } from "@/lib/types"

// ---- Token refresh singleton ----
// Deduplicates concurrent refresh attempts so only one network call is made.
let refreshPromise: Promise<boolean> | null = null
let lastRefreshAttempt = 0
const REFRESH_COOLDOWN = 10000 // Don't attempt refresh more than once per 10s

async function refreshToken(): Promise<boolean> {
  const now = Date.now()
  // Cooldown: if we just tried refreshing, don't hammer the endpoint
  if (now - lastRefreshAttempt < REFRESH_COOLDOWN) return false
  if (refreshPromise) return refreshPromise

  lastRefreshAttempt = now
  refreshPromise = fetch("/api/auth/refresh", { method: "POST" })
    .then((res) => res.ok)
    .finally(() => {
      refreshPromise = null
    })
  return refreshPromise
}

// ---- SWR fetcher with silent token refresh ----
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

// Simple fetcher for auth-status (no 401 handling needed)
async function statusFetcher<T>(url: string): Promise<T> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Fetch failed: ${res.status}`)
  return res.json()
}

// ---- Shared SWR options ----
const silentRefreshOptions: SWRConfiguration = {
  revalidateOnFocus: false,
  revalidateOnReconnect: false,
  keepPreviousData: true,
  dedupingInterval: 30000,
  errorRetryCount: 2,
  errorRetryInterval: 10000,
  onErrorRetry: (error, _key, _config, revalidate, { retryCount }) => {
    // Never retry auth errors -- the fetcher already attempted one refresh
    if (error.message === "UNAUTHENTICATED") return
    if (retryCount >= 2) return
    setTimeout(() => revalidate({ retryCount }), 10000 * (retryCount + 1))
  },
}

// ---- Hooks ----

export function useAuthStatus() {
  return useSWR<{ authenticated: boolean; hasRefreshToken: boolean }>(
    "/api/auth/status",
    statusFetcher,
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      keepPreviousData: true,
      refreshInterval: 300000,
      dedupingInterval: 120000,
      errorRetryCount: 1,
      compare: (a, b) => JSON.stringify(a) === JSON.stringify(b),
    }
  )
}

export function useCalendarEvents() {
  return useSWR<CalendarEvent[]>("/api/calendar", fetcher, {
    ...silentRefreshOptions,
    refreshInterval: 120000, // 2 min
    compare: (a, b) => JSON.stringify(a) === JSON.stringify(b),
  })
}

export function useGoogleTasks() {
  return useSWR<(GoogleTask & { listTitle: string })[]>("/api/tasks", fetcher, {
    ...silentRefreshOptions,
    refreshInterval: 300000, // 5 min
    compare: (a, b) => JSON.stringify(a) === JSON.stringify(b),
  })
}

export function useGooglePhotos() {
  return useSWR<{
    photos: GooglePhoto[]
    needsPicker?: boolean
    pickerPending?: boolean
  }>("/api/photos", fetcher, {
    ...silentRefreshOptions,
    refreshInterval: 600000, // 10 min – photo list rarely changes
    compare: (a, b) => JSON.stringify(a) === JSON.stringify(b),
  })
}
