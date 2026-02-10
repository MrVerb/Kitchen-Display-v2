import { NextResponse } from "next/server"

// Curated landscape photo collections mapped to time of day
// Using free Unsplash source URLs (no API key required)
const LANDSCAPE_QUERIES: Record<string, string[]> = {
  morning: [
    "sunrise,landscape,golden+hour",
    "sunrise,mountains",
    "morning,fog,nature",
    "dawn,sky,landscape",
    "sunrise,lake,calm",
  ],
  afternoon: [
    "sunny,landscape,blue+sky",
    "afternoon,meadow,nature",
    "sunny,countryside",
    "blue+sky,mountains,landscape",
    "summer,landscape,field",
  ],
  evening: [
    "sunset,landscape,golden",
    "sunset,ocean,horizon",
    "dusk,sky,landscape",
    "golden+hour,mountains",
    "sunset,clouds,dramatic",
  ],
  night: [
    "night,stars,sky",
    "city,lights,night",
    "milky+way,stars,sky",
    "night,landscape,moon",
    "starry,night,mountains",
  ],
}

function getTimeOfDay(hour: number): string {
  if (hour >= 5 && hour < 11) return "morning"
  if (hour >= 11 && hour < 17) return "afternoon"
  if (hour >= 17 && hour < 21) return "evening"
  return "night"
}

export async function GET() {
  const now = new Date()
  const hour = now.getHours()
  const timeOfDay = getTimeOfDay(hour)
  const queries = LANDSCAPE_QUERIES[timeOfDay]

  // Pick a random query from the set for variety
  const query = queries[Math.floor(Math.random() * queries.length)]

  // Use Unsplash source for free landscape images at high res
  // The sig parameter adds cache-busting for variety
  const sig = `${now.getDate()}-${now.getHours()}-${Math.floor(Math.random() * 5)}`
  const imageUrl = `https://source.unsplash.com/1920x1080/?${query}&sig=${sig}`

  // Fetch the redirect to get the final image URL
  try {
    const res = await fetch(imageUrl, { redirect: "follow" })
    const finalUrl = res.url

    return NextResponse.json({
      url: finalUrl,
      timeOfDay,
      query,
    })
  } catch {
    // Fallback: return the Unsplash source URL directly
    return NextResponse.json({
      url: imageUrl,
      timeOfDay,
      query,
    })
  }
}
