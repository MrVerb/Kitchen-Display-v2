"use client"

import { useState, useEffect, useCallback } from "react"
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

  // Fetch landscape image based on time of day
  useEffect(() => {
    if (backgroundMode !== "landscape") return

    async function fetchLandscape() {
      try {
        const res = await fetch("/api/background")
        const data = await res.json()
        console.log("[v0] Background API response:", JSON.stringify(data))
        if (data.url) {
          const img = new window.Image()
          img.onload = () => {
            console.log("[v0] Landscape image loaded:", data.url.substring(0, 80))
            setLandscapeUrl(data.url)
          }
          img.onerror = () => {
            console.log("[v0] Landscape image failed:", data.url.substring(0, 80))
          }
          img.src = data.url
        }
      } catch (err) {
        console.log("[v0] Background fetch error:", err)
      }
    }

    fetchLandscape()
    // Refresh landscape every 30 minutes
    const interval = setInterval(fetchLandscape, 30 * 60 * 1000)
    return () => clearInterval(interval)
  }, [backgroundMode])

  // Photos mode: advance slideshow
  const advancePhoto = useCallback(() => {
    if (photos.length === 0) return
    setIsTransitioning(true)
    const nextIndex = (currentIndex + 1) % photos.length
    setNextSrc(photos[nextIndex].baseUrl)
    setCurrentIndex(nextIndex)
  }, [photos, currentIndex])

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
