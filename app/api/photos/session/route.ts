import { NextRequest, NextResponse } from "next/server"

// Create a new Picker session
export async function POST(request: NextRequest) {
  const accessToken = (await request.cookies).get("google_access_token")?.value

  if (!accessToken) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
  }

  try {
    const res = await fetch(
      "https://photospicker.googleapis.com/v1/sessions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}),
      }
    )

    if (!res.ok) {
      const errBody = await res.text()
      console.log("[v0] Picker session error status:", res.status, "body:", errBody)
      if (res.status === 401) {
        return NextResponse.json({ error: "Token expired" }, { status: 401 })
      }
      if (res.status === 403) {
        return NextResponse.json(
          { error: "Photos Picker API is not enabled or the photospicker.mediaitems.readonly scope was not granted. Please re-sign in and enable the API in Google Cloud Console." },
          { status: 403 }
        )
      }
      return NextResponse.json(
        { error: `Picker session creation failed: ${res.status} - ${errBody}` },
        { status: res.status }
      )
    }

    const session = await res.json()
    console.log("[v0] Picker session created:", JSON.stringify(session))

    // Store the session ID in a cookie
    const response = NextResponse.json({
      id: session.id,
      pickerUri: session.pickerUri,
      expireTime: session.expireTime,
    })

    response.cookies.set("photos_picker_session", session.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60, // 1 hour
      path: "/",
    })

    return response
  } catch (error) {
    console.error("Picker session error:", error)
    return NextResponse.json(
      { error: "Failed to create picker session" },
      { status: 500 }
    )
  }
}
