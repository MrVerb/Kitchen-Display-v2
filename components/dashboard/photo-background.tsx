"use client"

import { useState, useEffect, useCallback } from "react"
import { useGooglePhotos } from "@/hooks/use-google-data"

export function PhotoBackground() {
  const { data } = useGooglePhotos()
  const photos = data?.photos || []

  const [currentIndex, setCurrentIndex] = useState(0)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null)
  const [nextSrc, setNextSrc] = useState<string | null>(null)

  const advancePhoto = useCallback(() => {
    if (photos.length === 0) return
    setIsTransitioning(true)
    const nextIndex = (currentIndex + 1) % photos.length
    setNextSrc(photos[nextIndex].baseUrl)
    setCurrentIndex(nextIndex)
  }, [photos, currentIndex])

  // Preload next image and transition
  useEffect(() => {
    if (!nextSrc) return
    const img = new Image()
    img.crossOrigin = "anonymous"
    img.onload = () => {
      setTimeout(() => {
        setLoadedSrc(nextSrc)
        setIsTransitioning(false)
        setNextSrc(null)
      }, 500)
    }
    img.src = nextSrc
  }, [nextSrc])

  // Set initial photo
  useEffect(() => {
    if (photos.length > 0 && !loadedSrc) {
      setLoadedSrc(photos[0].baseUrl)
    }
  }, [photos, loadedSrc])

  // Auto-advance every 30 seconds
  useEffect(() => {
    if (photos.length <= 1) return
    const interval = setInterval(advancePhoto, 30000)
    return () => clearInterval(interval)
  }, [photos.length, advancePhoto])

  return (
    <div className="fixed inset-0 -z-10">
      {/* Current photo */}
      {loadedSrc && (
        <div
          className="absolute inset-0 bg-cover bg-center transition-opacity duration-[2000ms]"
          style={{
            backgroundImage: `url(${loadedSrc})`,
            opacity: isTransitioning ? 0.6 : 1,
          }}
        />
      )}

      {/* Fallback gradient when no photos */}
      {!loadedSrc && (
        <div className="absolute inset-0 bg-gradient-to-br from-[#1a1a2e] via-[#16213e] to-[#0f3460]" />
      )}

      {/* Overlay for readability */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-black/40" />
    </div>
  )
}
