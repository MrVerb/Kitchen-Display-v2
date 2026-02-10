import { NextResponse } from "next/server"

// Curated landscape photos from Unsplash CDN (direct image links, no API key)
// These are real Unsplash photo IDs with direct CDN URLs that work without auth
const LANDSCAPE_IMAGES: Record<string, string[]> = {
  morning: [
    "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1920&h=1080&fit=crop", // golden sunrise field
    "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=1920&h=1080&fit=crop", // sunrise over trees
    "https://images.unsplash.com/photo-1504701954957-2010ec3bcec1?w=1920&h=1080&fit=crop", // morning mist mountains
    "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=1920&h=1080&fit=crop", // sunrise lake reflection
    "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1920&h=1080&fit=crop", // morning valley
  ],
  afternoon: [
    "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1920&h=1080&fit=crop", // sunny forest
    "https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=1920&h=1080&fit=crop", // green meadow blue sky
    "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=1920&h=1080&fit=crop", // sunny mountain valley
    "https://images.unsplash.com/photo-1433086966358-54859d0ed716?w=1920&h=1080&fit=crop", // waterfall bridge
    "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1920&h=1080&fit=crop", // foggy green hills
  ],
  evening: [
    "https://images.unsplash.com/photo-1495616811223-4d98c6e9c869?w=1920&h=1080&fit=crop", // dramatic sunset clouds
    "https://images.unsplash.com/photo-1507400492013-162706c8c05e?w=1920&h=1080&fit=crop", // sunset ocean
    "https://images.unsplash.com/photo-1494548162494-384bba4ab999?w=1920&h=1080&fit=crop", // sunset mountain silhouette
    "https://images.unsplash.com/photo-1475924156734-496f6cac6ec1?w=1920&h=1080&fit=crop", // golden hour lake
    "https://images.unsplash.com/photo-1485470733090-0aae1788d668?w=1920&h=1080&fit=crop", // warm sunset plains
  ],
  night: [
    "https://images.unsplash.com/photo-1475274047050-1d0c55b91014?w=1920&h=1080&fit=crop", // starry night sky
    "https://images.unsplash.com/photo-1507400492013-162706c8c05e?w=1920&h=1080&fit=crop", // milky way mountains
    "https://images.unsplash.com/photo-1532978379173-523e16f371f2?w=1920&h=1080&fit=crop", // city lights night
    "https://images.unsplash.com/photo-1444703686981-a3abbc4d4fe3?w=1920&h=1080&fit=crop", // night stars
    "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1920&h=1080&fit=crop", // snowy mountain stars
  ],
}

function getTimeOfDay(hour: number): string {
  if (hour >= 5 && hour < 11) return "morning"
  if (hour >= 11 && hour < 17) return "afternoon"
  if (hour >= 17 && hour < 21) return "evening"
  return "night"
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const hourParam = searchParams.get("hour")
  const hour = hourParam !== null ? Number.parseInt(hourParam, 10) : new Date().getHours()
  const timeOfDay = getTimeOfDay(hour)
  const images = LANDSCAPE_IMAGES[timeOfDay]

  // Deterministic pick: use the hour to select an image so the same
  // time of day always returns the same image (no slideshow effect)
  const index = hour % images.length
  const url = images[index]

  return NextResponse.json({
    url,
    timeOfDay,
    hour,
  })
}
