"use client"

import { LogIn, Copy, Check } from "lucide-react"
import { useEffect, useState } from "react"

export function LoginScreen() {
  const [redirectUri, setRedirectUri] = useState<string>("")
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    fetch("/api/auth/redirect-uri")
      .then((res) => res.json())
      .then((data) => setRedirectUri(data.redirectUri))
      .catch(() => setRedirectUri(window.location.origin + "/api/auth/callback"))
  }, [])

  function handleCopy() {
    navigator.clipboard.writeText(redirectUri)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#1a1a2e] via-[#16213e] to-[#0f3460]">
      <div className="flex max-w-lg flex-col items-center gap-8 rounded-3xl bg-nest-card p-10 text-center backdrop-blur-xl">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-nest-accent/20">
          <svg className="h-10 w-10 text-nest-accent" viewBox="0 0 48 48" fill="none">
            <path
              d="M24 4C12.96 4 4 12.96 4 24s8.96 20 20 20 20-8.96 20-20S35.04 4 24 4z"
              fill="currentColor"
              opacity="0.2"
            />
            <path
              d="M24 12c-3.31 0-6 2.69-6 6v2h-2v10h16V20h-2v-2c0-3.31-2.69-6-6-6zm3 8H21v-2c0-1.66 1.34-3 3-3s3 1.34 3 3v2z"
              fill="currentColor"
            />
          </svg>
        </div>

        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-light text-nest-text-primary">
            Kitchen Display
          </h1>
          <p className="text-sm text-nest-text-secondary">
            Connect your Google account to display your calendar, tasks, and
            photos on this screen.
          </p>
        </div>

        <a
          href="/api/auth/login"
          className="flex items-center gap-3 rounded-full bg-nest-accent px-8 py-3 text-sm font-medium text-white transition-all hover:bg-nest-accent/90 hover:shadow-lg hover:shadow-nest-accent/25"
        >
          <LogIn className="h-4 w-4" />
          Sign in with Google
        </a>

        {redirectUri && (
          <div className="flex w-full flex-col gap-2 rounded-2xl bg-nest-card-inner p-4">
            <p className="text-xs font-medium text-nest-text-secondary">
              Add this as an Authorized Redirect URI in your Google Cloud Console:
            </p>
            <div className="flex items-center gap-2">
              <code className="flex-1 overflow-hidden text-ellipsis rounded-lg bg-[rgba(0,0,0,0.3)] px-3 py-2 text-left text-xs text-nest-accent">
                {redirectUri}
              </code>
              <button
                onClick={handleCopy}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[rgba(255,255,255,0.1)] text-nest-text-secondary transition-colors hover:bg-[rgba(255,255,255,0.15)]"
                aria-label="Copy redirect URI"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-[#34A853]" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>
        )}

        <p className="text-xs text-nest-text-muted">
          Requires access to Google Calendar, Tasks, and Photos
        </p>
      </div>
    </div>
  )
}
