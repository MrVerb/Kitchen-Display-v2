"use client"

import { useGooglePhotos } from "@/hooks/use-google-data"
import { format, parseISO } from "date-fns"
import { ImageIcon, Loader2 } from "lucide-react"
import { useState, useEffect, useCallback } from "react"

export function PhotoCard() {
  const { data: photos, isLoading } = useGooglePhotos()
  const [currentIndex, setCurrentIndex] = useState(0)

  const advance = useCallback(() => {
    if (!photos || photos.length <= 1) return
    setCurrentIndex((prev) => (prev + 1) % photos.length)
  }, [photos])

  useEffect(() => {
    if (!photos || photos.length <= 1) return
    const interval = setInterval(advance, 15000)
    return () => clearInterval(interval)
  }, [photos, advance])

  const currentPhoto = photos?.[currentIndex]

  return (
    <div className="flex flex-col gap-3 overflow-hidden rounded-2xl bg-nest-card backdrop-blur-xl">
      <div className="flex items-center gap-2 px-5 pt-5">
        <ImageIcon className="h-5 w-5 text-nest-accent" />
        <h2 className="text-sm font-medium uppercase tracking-wider text-nest-text-secondary">
          Photos
        </h2>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-5 w-5 animate-spin text-nest-text-muted" />
        </div>
      ) : !photos || photos.length === 0 ? (
        <p className="px-5 pb-5 text-center text-sm text-nest-text-muted">
          No photos found
        </p>
      ) : currentPhoto ? (
        <div className="relative">
          <div className="aspect-video w-full overflow-hidden">
            <img
              src={currentPhoto.baseUrl || "/placeholder.svg"}
              alt={currentPhoto.filename}
              className="h-full w-full object-cover transition-opacity duration-1000"
              key={currentPhoto.id}
            />
          </div>
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4">
            <p className="text-xs text-white/80">
              {currentPhoto.mediaMetadata?.creationTime &&
                format(
                  parseISO(currentPhoto.mediaMetadata.creationTime),
                  "MMMM d, yyyy"
                )}
            </p>
          </div>
          {/* Dot indicators */}
          <div className="flex items-center justify-center gap-1.5 pb-3 pt-2">
            {photos.slice(0, 10).map((_, idx) => (
              <button
                key={photos[idx].id}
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
        </div>
      ) : null}
    </div>
  )
}
