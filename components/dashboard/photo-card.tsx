"use client"

import { useGooglePhotos } from "@/hooks/use-google-data"
import { format, parseISO } from "date-fns"
import { ImageIcon, Loader2, ImagePlus } from "lucide-react"
import { useState, useEffect, useCallback } from "react"

export function PhotoCard() {
  const { data, isLoading, mutate } = useGooglePhotos()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isCreatingSession, setIsCreatingSession] = useState(false)

  const photos = data?.photos || []
  const needsPicker = data?.needsPicker
  const pickerPending = data?.pickerPending

  const advance = useCallback(() => {
    if (photos.length <= 1) return
    setCurrentIndex((prev) => (prev + 1) % photos.length)
  }, [photos.length])

  useEffect(() => {
    if (photos.length <= 1) return
    const interval = setInterval(advance, 15000)
    return () => clearInterval(interval)
  }, [photos.length, advance])

  const [pickerUrl, setPickerUrl] = useState<string | null>(null)
  const [sessionError, setSessionError] = useState<string | null>(null)

  async function handlePickPhotos() {
    setIsCreatingSession(true)
    setSessionError(null)
    try {
      console.log("[v0] Creating picker session...")
      const res = await fetch("/api/photos/session", { method: "POST" })
      console.log("[v0] Session response status:", res.status)
      const session = await res.json()
      console.log("[v0] Session response body:", JSON.stringify(session))

      if (session.error) {
        setSessionError(session.error)
        return
      }

      if (session.pickerUri) {
        const url = session.pickerUri
        setPickerUrl(url)
        // Try opening in new tab
        const opened = window.open(url, "_blank", "noopener")
        console.log("[v0] window.open result:", opened)
        if (!opened) {
          // Popup was blocked, the link will be shown in the UI
          console.log("[v0] Popup blocked, showing link in UI")
        }
        // Start polling for results
        mutate()
      } else {
        setSessionError("No picker URI returned from Google")
      }
    } catch (error) {
      console.error("[v0] Failed to create picker session:", error)
      setSessionError(error instanceof Error ? error.message : "Unknown error")
    } finally {
      setIsCreatingSession(false)
    }
  }

  const currentPhoto = photos[currentIndex]

  return (
    <div className="flex flex-col gap-3 overflow-hidden rounded-2xl bg-nest-card backdrop-blur-xl">
      <div className="flex items-center justify-between px-5 pt-5">
        <div className="flex items-center gap-2">
          <ImageIcon className="h-5 w-5 text-nest-accent" />
          <h2 className="text-sm font-medium uppercase tracking-wider text-nest-text-secondary">
            Photos
          </h2>
        </div>
        <button
          onClick={handlePickPhotos}
          disabled={isCreatingSession}
          className="flex items-center gap-1.5 rounded-full bg-nest-card-inner px-3 py-1.5 text-xs text-nest-text-secondary transition-colors hover:text-nest-text-primary"
          aria-label="Select photos from Google Photos"
        >
          {isCreatingSession ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <ImagePlus className="h-3 w-3" />
          )}
          Pick Photos
        </button>
      </div>

      {sessionError && (
        <div className="mx-5 rounded-xl bg-red-500/10 px-4 py-2 text-xs text-red-400">
          {sessionError}
        </div>
      )}

      {pickerUrl && (
        <div className="mx-5 flex flex-col gap-2 rounded-xl bg-nest-card-inner px-4 py-3">
          <p className="text-xs text-nest-text-secondary">
            If the picker did not open, click the link below:
          </p>
          <a
            href={pickerUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-nest-accent underline break-all"
          >
            Open Google Photos Picker
          </a>
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-5 w-5 animate-spin text-nest-text-muted" />
        </div>
      ) : pickerPending ? (
        <div className="flex flex-col items-center gap-2 px-5 pb-5 pt-4">
          <Loader2 className="h-5 w-5 animate-spin text-nest-accent" />
          <p className="text-center text-sm text-nest-text-secondary">
            Waiting for photo selection...
          </p>
          <p className="text-center text-xs text-nest-text-muted">
            Complete your selection in the Google Photos tab
          </p>
        </div>
      ) : needsPicker || photos.length === 0 ? (
        <div className="flex flex-col items-center gap-3 px-5 pb-5 pt-4">
          <p className="text-center text-sm text-nest-text-secondary">
            Select photos from your Google Photos library to display here
          </p>
          <button
            onClick={handlePickPhotos}
            disabled={isCreatingSession}
            className="flex items-center gap-2 rounded-full bg-nest-accent/20 px-4 py-2 text-sm text-nest-accent transition-colors hover:bg-nest-accent/30"
          >
            {isCreatingSession ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ImagePlus className="h-4 w-4" />
            )}
            Choose Photos
          </button>
        </div>
      ) : currentPhoto ? (
        <div className="relative">
          <div className="aspect-video w-full overflow-hidden">
            <img
              src={currentPhoto.baseUrl || "/placeholder.svg"}
              alt={currentPhoto.filename || "Photo"}
              className="h-full w-full object-cover transition-opacity duration-1000"
              key={currentPhoto.id}
            />
          </div>
          {currentPhoto.mediaMetadata?.creationTime && (
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4">
              <p className="text-xs text-white/80">
                {format(
                  parseISO(currentPhoto.mediaMetadata.creationTime),
                  "MMMM d, yyyy"
                )}
              </p>
            </div>
          )}
          {/* Dot indicators */}
          {photos.length > 1 && (
            <div className="flex items-center justify-center gap-1.5 pb-3 pt-2">
              {photos.slice(0, 10).map((photo, idx) => (
                <button
                  key={photo.id}
                  onClick={() => setCurrentIndex(idx)}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === currentIndex
                      ? "w-4 bg-nest-accent"
                      : "w-1.5 bg-nest-text-muted/40"
                  }`}
                  aria-label={`Go to photo ${idx + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      ) : null}
    </div>
  )
}
