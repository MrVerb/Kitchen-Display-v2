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
    const photos: GooglePhoto[] = (mediaData.mediaItems || []).map(
      (item: {
        id: string
        type: string
        mediaFile: {
          baseUrl: string
          mimeType: string
          filename: string
          mediaFileMetadata?: {
            photo?: Record<string, unknown>
            video?: Record<string, unknown>
          }
        }
      }) => ({
        id: item.id,
        baseUrl: `${item.mediaFile.baseUrl}=w1920-h1080`,
        filename: item.mediaFile.filename,
        mimeType: item.mediaFile.mimeType,
      })
    )

    return NextResponse.json({ photos, needsPicker: false })
  } catch (error) {
    console.error("Photos fetch error:", error)
    return NextResponse.json(
      { error: "Failed to fetch photos" },
      { status: 500 }
    )
  }
}
