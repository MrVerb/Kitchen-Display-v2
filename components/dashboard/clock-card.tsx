"use client"

import { useState, useEffect } from "react"
import { format } from "date-fns"

export function ClockCard() {
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="flex flex-col items-start gap-1">
      <time className="text-7xl font-light tracking-tight text-nest-text-primary tabular-nums lg:text-8xl">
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
