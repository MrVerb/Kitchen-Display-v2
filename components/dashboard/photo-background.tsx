"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { useGooglePhotos } from "@/hooks/use-google-data"
import { useSettings } from "@/contexts/settings-context"

export function PhotoBackground() {
  const { backgroundMode, themeMode } = useSettings()
  const { data } = useGooglePhotos()
  const photos = data?.photos || []

  const [currentIndex, setCurrentIndex] = useState(0)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null)
  const [nextSrc, setNextSrc] = useState<string | null>(null)

  // Landscape mode state
  const [landscapeUrl, setLandscapeUrl] = useState<string | null>(null)
  const [currentHour, setCurrentHour] = useState(() => new Date().getHours())

  // Use refs to avoid recreating the advancePhoto callback on every render
  const photosRef = useRef(photos)
  photosRef.current = photos

  // Track the current hour so we re-fetch only when time-of-day changes
  useEffect(() => {
    if (backgroundMode !== "landscape") return
    const interval = setInterval(() => {
      const hour = new Date().getHours()
      setCurrentHour((prev) => {
        if (prev !== hour) return hour
        return prev
      })
    }, 60000) // Check every minute
    return () => clearInterval(interval)
  }, [backgroundMode])

  // Fetch landscape image when the hour changes (or on first mount)
  useEffect(() => {
    if (backgroundMode !== "landscape") return

    async function fetchLandscape() {
      try {
        const res = await fetch(`/api/background?hour=${currentHour}`)
        const data = await res.json()
        if (data.url) {
          const img = new window.Image()
          img.onload = () => setLandscapeUrl(data.url)
          img.src = data.url
        }
      } catch {
        // Silently fail, fallback gradient will show
      }
    }

    fetchLandscape()
  }, [backgroundMode, currentHour])

  // Photos mode: advance slideshow — stable callback that reads from refs
  const advancePhoto = useCallback(() => {
    const currentPhotos = photosRef.current
    if (currentPhotos.length === 0) return
    setCurrentIndex((prev) => {
      const nextIndex = (prev + 1) % currentPhotos.length
      setIsTransitioning(true)
      setNextSrc(currentPhotos[nextIndex].baseUrl)
      return nextIndex
    })
  }, [])

  useEffect(() => {
    if (backgroundMode !== "photos" || !nextSrc) return
    const img = new window.Image()
    img.crossOrigin = "anonymous"
    img.onload = () => {
      setTimeout(() => {
        setLoadedSrc(nextSrc)
        setIsTransitioning(false)
        setNextSrc(null)
      }, 500)
    }
    img.src = nextSrc
  }, [nextSrc, backgroundMode])

  useEffect(() => {
    if (backgroundMode !== "photos") return
    if (photos.length > 0 && !loadedSrc) {
      setLoadedSrc(photos[0].baseUrl)
    }
  }, [photos, loadedSrc, backgroundMode])

  useEffect(() => {
    if (backgroundMode !== "photos" || photos.length <= 1) return
    const interval = setInterval(advancePhoto, 30000)
    return () => clearInterval(interval)
  }, [photos.length, advancePhoto, backgroundMode])

  const overlayClass =
    themeMode === "light"
      ? "bg-gradient-to-t from-white/50 via-white/20 to-white/30"
      : "bg-gradient-to-t from-black/70 via-black/30 to-black/40"

  const fallbackGradient =
    themeMode === "light"
      ? "bg-gradient-to-br from-[#e8eaf6] via-[#bbdefb] to-[#b3e5fc]"
      : "bg-gradient-to-br from-[#1a1a2e] via-[#16213e] to-[#0f3460]"

  const activeSrc = backgroundMode === "photos" ? loadedSrc : landscapeUrl

  return (
    <div className="fixed inset-0 -z-10">
      {activeSrc && (
        <div
          className="absolute inset-0 bg-cover bg-center transition-opacity duration-[2000ms]"
          style={{
            backgroundImage: `url(${activeSrc})`,
            opacity: backgroundMode === "photos" && isTransitioning ? 0.6 : 1,
          }}
        />
      )}

      {!activeSrc && (
        <div className={`absolute inset-0 ${fallbackGradient}`} />
      )}

      <div className={`absolute inset-0 ${overlayClass}`} />
    </div>
  )
}
