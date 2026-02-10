"use client"

import useSWR from "swr"
import { Quote, Loader2 } from "lucide-react"

async function fetcher<T>(url: string): Promise<T> {
  const res = await fetch(url)
  if (!res.ok) throw new Error("Failed to fetch quote")
  return res.json()
}

interface DailyQuote {
  text: string
  author: string
}

export function QuoteCard() {
  const { data: quote, isLoading } = useSWR<DailyQuote>("/api/quote", fetcher, {
    revalidateOnFocus: false,
    dedupingInterval: 3600000, // Cache for 1 hour
    keepPreviousData: true,
  })

  return (
    <div className="flex h-full flex-col justify-center rounded-2xl bg-nest-card p-6 backdrop-blur-xl">
      <div className="flex items-center gap-2 pb-4">
        <Quote className="h-6 w-6 text-nest-accent" />
        <h2 className="text-base font-medium uppercase tracking-wider text-nest-text-secondary">
          Quote of the Day
        </h2>
      </div>

      {isLoading && !quote ? (
        <div className="flex items-center justify-center py-6">
          <Loader2 className="h-6 w-6 animate-spin text-nest-text-muted" />
        </div>
      ) : quote ? (
        <div className="flex flex-1 flex-col justify-center">
          <blockquote className="text-2xl font-light italic leading-relaxed text-nest-text-primary lg:text-3xl">
            {`"${quote.text}"`}
          </blockquote>
          <p className="mt-4 text-base font-medium text-nest-text-secondary">
            {"-- "}
            {quote.author}
          </p>
        </div>
      ) : null}
    </div>
  )
}
