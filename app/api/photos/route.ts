import { NextRequest, NextResponse } from "next/server"
import type { GooglePhoto } from "@/lib/types"

export async function GET(request: NextRequest) {
  const accessToken = (await request.cookies).get("google_access_token")?.value
  const sessionId = (await request.cookies).get("photos_picker_session")?.value

  if (!accessToken) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
  }

  if (!sessionId) {
    return NextResponse.json({ photos: [], needsPicker: true })
  }

  try {
    // Check if session is ready
    const sessionRes = await fetch(
      `https://photospicker.googleapis.com/v1/sessions/${sessionId}`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    )

    if (!sessionRes.ok) {
      if (sessionRes.status === 401) {
        return NextResponse.json({ error: "Token expired" }, { status: 401 })
      }
      // Session may have expired or been deleted
      const response = NextResponse.json({ photos: [], needsPicker: true })
      response.cookies.delete("photos_picker_session")
      return response
    }

    const session = await sessionRes.json()

    if (!session.mediaItemsSet) {
      return NextResponse.json({ photos: [], pickerPending: true })
    }

    // Fetch picked media items
    const mediaRes = await fetch(
      `https://photospicker.googleapis.com/v1/mediaItems?sessionId=${sessionId}&pageSize=50`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    )

    if (!mediaRes.ok) {
      throw new Error(`Media items fetch failed: ${mediaRes.status}`)
    }

    const mediaData = await mediaRes.json()
    console.log("[v0] Raw media items response:", JSON.stringify(mediaData).substring(0, 2000))

    const photos: GooglePhoto[] = (mediaData.mediaItems || []).map(
      (item: {
        id: string
        type: string
        mediaFile?: {
          baseUrl: string
          mimeType: string
          filename: string
        }
        // Picker API may return different structure
        baseUrl?: string
        mimeType?: string
        filename?: string
      }) => {
        // Handle both possible response structures
        const rawUrl = item.mediaFile?.baseUrl || item.baseUrl || ""
        // Only append size params if the URL doesn't already have them
        const baseUrl = rawUrl.includes("=")
          ? rawUrl
          : `${rawUrl}=w1920-h1080`

        // Proxy through our own API to avoid CORS issues
        const proxiedUrl = `/api/photos/proxy?url=${encodeURIComponent(baseUrl)}`

        return {
          id: item.id,
          baseUrl: proxiedUrl,
          filename: item.mediaFile?.filename || item.filename || "",
          mimeType: item.mediaFile?.mimeType || item.mimeType || "image/jpeg",
        }
      }
    )

    console.log("[v0] Processed photos:", JSON.stringify(photos.map(p => ({ id: p.id, baseUrl: p.baseUrl.substring(0, 100) }))))

    return NextResponse.json({ photos, needsPicker: false })
  } catch (error) {
    console.error("Photos fetch error:", error)
    return NextResponse.json(
      { error: "Failed to fetch photos" },
      { status: 500 }
    )
  }
}
