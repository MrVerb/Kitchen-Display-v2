"use client"

import React from "react"
import { useSettings, type BackgroundMode, type ThemeMode } from "@/contexts/settings-context"
import { X, ImageIcon, Mountain, Sun, Moon } from "lucide-react"
import { useEffect, useRef } from "react"

interface OptionCardProps {
  selected: boolean
  onClick: () => void
  icon: React.ReactNode
  label: string
  description: string
}

function OptionCard({ selected, onClick, icon, label, description }: OptionCardProps) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-4 rounded-2xl px-5 py-4 text-left transition-all"
      style={{
        background: selected ? "rgba(66, 133, 244, 0.12)" : "var(--nest-card-inner)",
        boxShadow: selected ? "inset 0 0 0 2px var(--nest-accent)" : "none",
      }}
    >
      <div
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl"
        style={{
          background: selected ? "rgba(66, 133, 244, 0.18)" : "var(--nest-card-inner)",
          color: selected ? "var(--nest-accent)" : "var(--nest-text-secondary)",
        }}
      >
        {icon}
      </div>
      <div className="flex flex-col gap-0.5">
        <span
          className="text-base font-medium"
          style={{ color: selected ? "var(--nest-accent)" : "var(--nest-text-primary)" }}
        >
          {label}
        </span>
        <span className="text-sm" style={{ color: "var(--nest-text-muted)" }}>
          {description}
        </span>
      </div>
    </button>
  )
}

export function SettingsPanel() {
  const {
    backgroundMode,
    themeMode,
    setBackgroundMode,
    setThemeMode,
    isSettingsOpen,
    closeSettings,
  } = useSettings()

  const panelRef = useRef<HTMLDivElement>(null)

  // Close on Escape
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") closeSettings()
    }
    if (isSettingsOpen) {
      document.addEventListener("keydown", handleKeyDown)
      return () => document.removeEventListener("keydown", handleKeyDown)
    }
  }, [isSettingsOpen, closeSettings])

  // Close on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        closeSettings()
      }
    }
    if (isSettingsOpen) {
      // Small delay to avoid closing immediately when opening
      const timer = setTimeout(() => {
        document.addEventListener("mousedown", handleClick)
      }, 100)
      return () => {
        clearTimeout(timer)
        document.removeEventListener("mousedown", handleClick)
      }
    }
  }, [isSettingsOpen, closeSettings])

  const bgOptions: { mode: BackgroundMode; icon: React.ReactNode; label: string; description: string }[] = [
    {
      mode: "landscape",
      icon: <Mountain className="h-6 w-6" />,
      label: "Landscape",
      description: "Time-of-day landscapes: sunrise, sunny skies, sunsets, starry nights",
    },
    {
      mode: "photos",
      icon: <ImageIcon className="h-6 w-6" />,
      label: "Google Photos",
      description: "Display your own photos from Google Photos as a slideshow",
    },
  ]

  const themeOptions: { mode: ThemeMode; icon: React.ReactNode; label: string; description: string }[] = [
    {
      mode: "dark",
      icon: <Moon className="h-6 w-6" />,
      label: "Dark",
      description: "Dark cards with light text, ideal for ambient displays",
    },
    {
      mode: "light",
      icon: <Sun className="h-6 w-6" />,
      label: "Light",
      description: "Light cards with dark text, great for bright rooms",
    },
  ]

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-black/50 transition-opacity duration-300 ${
          isSettingsOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        aria-hidden="true"
      />

      {/* Panel */}
      <div
        ref={panelRef}
        role="dialog"
        aria-label="Settings"
        aria-modal="true"
        className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-[var(--nest-card)] backdrop-blur-2xl transition-transform duration-300 ease-in-out ${
          isSettingsOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--nest-card-inner)] px-6 py-5">
          <h2 className="text-xl font-medium text-[var(--nest-text-primary)]">
            Settings
          </h2>
          <button
            onClick={closeSettings}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--nest-card-inner)] text-[var(--nest-text-secondary)] transition-colors hover:text-[var(--nest-text-primary)]"
            aria-label="Close settings"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex flex-1 flex-col gap-8 overflow-y-auto px-6 py-6">
          {/* Background Mode Section */}
          <section className="flex flex-col gap-3">
            <h3 className="text-sm font-medium uppercase tracking-wider text-[var(--nest-text-muted)]">
              Background
            </h3>
            <div className="flex flex-col gap-2">
              {bgOptions.map((opt) => (
                <OptionCard
                  key={opt.mode}
                  selected={backgroundMode === opt.mode}
                  onClick={() => setBackgroundMode(opt.mode)}
                  icon={opt.icon}
                  label={opt.label}
                  description={opt.description}
                />
              ))}
            </div>
          </section>

          {/* Theme Section */}
          <section className="flex flex-col gap-3">
            <h3 className="text-sm font-medium uppercase tracking-wider text-[var(--nest-text-muted)]">
              Theme
            </h3>
            <div className="flex flex-col gap-2">
              {themeOptions.map((opt) => (
                <OptionCard
                  key={opt.mode}
                  selected={themeMode === opt.mode}
                  onClick={() => setThemeMode(opt.mode)}
                  icon={opt.icon}
                  label={opt.label}
                  description={opt.description}
                />
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  )
}
