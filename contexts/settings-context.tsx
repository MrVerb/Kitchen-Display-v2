"use client"

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react"

export type BackgroundMode = "photos" | "landscape"
export type ThemeMode = "dark" | "light"

interface Settings {
  backgroundMode: BackgroundMode
  themeMode: ThemeMode
}

interface SettingsContextValue extends Settings {
  setBackgroundMode: (mode: BackgroundMode) => void
  setThemeMode: (mode: ThemeMode) => void
  isSettingsOpen: boolean
  openSettings: () => void
  closeSettings: () => void
}

const defaultSettings: Settings = {
  backgroundMode: "landscape",
  themeMode: "dark",
}

const SettingsContext = createContext<SettingsContextValue | null>(null)

function readCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]*)`))
  return match ? decodeURIComponent(match[1]) : undefined
}

function writeCookie(name: string, value: string) {
  document.cookie = `${name}=${encodeURIComponent(value)};path=/;max-age=${60 * 60 * 24 * 365};samesite=lax`
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [backgroundMode, setBackgroundModeState] = useState<BackgroundMode>(defaultSettings.backgroundMode)
  const [themeMode, setThemeModeState] = useState<ThemeMode>(defaultSettings.themeMode)
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)

  // Load persisted settings from cookies on mount
  useEffect(() => {
    const savedBg = readCookie("kd_bg_mode") as BackgroundMode | undefined
    const savedTheme = readCookie("kd_theme_mode") as ThemeMode | undefined
    if (savedBg === "photos" || savedBg === "landscape") setBackgroundModeState(savedBg)
    if (savedTheme === "dark" || savedTheme === "light") setThemeModeState(savedTheme)
  }, [])

  // Apply theme class to html element
  useEffect(() => {
    const root = document.documentElement
    if (themeMode === "light") {
      root.classList.add("light-mode")
      root.classList.remove("dark-mode")
    } else {
      root.classList.add("dark-mode")
      root.classList.remove("light-mode")
    }
  }, [themeMode])

  const setBackgroundMode = useCallback((mode: BackgroundMode) => {
    setBackgroundModeState(mode)
    writeCookie("kd_bg_mode", mode)
  }, [])

  const setThemeMode = useCallback((mode: ThemeMode) => {
    setThemeModeState(mode)
    writeCookie("kd_theme_mode", mode)
  }, [])

  const openSettings = useCallback(() => setIsSettingsOpen(true), [])
  const closeSettings = useCallback(() => setIsSettingsOpen(false), [])

  return (
    <SettingsContext.Provider
      value={{
        backgroundMode,
        themeMode,
        setBackgroundMode,
        setThemeMode,
        isSettingsOpen,
        openSettings,
        closeSettings,
      }}
    >
      {children}
    </SettingsContext.Provider>
  )
}

export function useSettings() {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error("useSettings must be used within SettingsProvider")
  return ctx
}
