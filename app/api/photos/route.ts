import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const accessToken = (await request.cookies).get("google_access_token")?.value

  if (!accessToken) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
  }

  try {
    // Get recent photos from Google Photos
    const res = await fetch(
      "https://photoslibrary.googleapis.com/v1/mediaItems:search",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          pageSize: 30,
          filters: {
            mediaTypeFilter: {
              mediaTypes: ["PHOTO"],
            },
          },
        }),
      }
    )

    if (!res.ok) {
      if (res.status === 401) {
        return NextResponse.json({ error: "Token expired" }, { status: 401 })
      }
      throw new Error(`Photos API error: ${res.status}`)
    }

    const data = await res.json()
    const photos = (data.mediaItems || []).map(
      (item: {
        id: string
        baseUrl: string
        filename: string
        mimeType: string
        mediaMetadata: { creationTime: string; width: string; height: string }
      }) => ({
        id: item.id,
        baseUrl: `${item.baseUrl}=w1920-h1080`,
        filename: item.filename,
        mimeType: item.mimeType,
        mediaMetadata: item.mediaMetadata,
      })
    )

    return NextResponse.json(photos)
  } catch (error) {
    console.error("Photos fetch error:", error)
    return NextResponse.json({ error: "Failed to fetch photos" }, { status: 500 })
  }
}
