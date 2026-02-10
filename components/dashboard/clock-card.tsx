"use client"

import { useState, useEffect } from "react"
import { format } from "date-fns"

function getGreeting(hour: number): string {
  if (hour < 12) return "Good morning"
  if (hour < 17) return "Good afternoon"
  return "Good evening"
}

function getUserName(): string {
  if (typeof document === "undefined") return ""
  const match = document.cookie.match(/(?:^|;\s*)google_user_name=([^;]*)/)
  return match ? decodeURIComponent(match[1]) : ""
}

export function ClockCard() {
  const [now, setNow] = useState(new Date())
  const [name, setName] = useState("")

  useEffect(() => {
    setName(getUserName())
    const interval = setInterval(() => {
      setNow(new Date())
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  const greeting = getGreeting(now.getHours())

  return (
    <div className="flex flex-col items-start gap-1">
      <p className="text-lg font-light text-nest-text-secondary lg:text-xl">
        {greeting}
        {name ? `, ${name}` : ""}
      </p>
      <time className="text-6xl font-light tracking-tight text-nest-text-primary tabular-nums lg:text-7xl">
        {format(now, "h:mm")}
      </time>
      <div className="flex items-center gap-3">
        <span className="text-lg font-light text-nest-text-secondary lg:text-xl">
          {format(now, "EEEE, MMMM d")}
        </span>
      </div>
    </div>
  )
}
