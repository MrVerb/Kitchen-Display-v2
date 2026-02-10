import { NextRequest, NextResponse } from "next/server"
import { refreshAccessToken } from "@/lib/google-auth"

export async function POST(request: NextRequest) {
  const refreshToken = (await request.cookies).get("google_refresh_token")?.value

  if (!refreshToken) {
    return NextResponse.json({ error: "No refresh token" }, { status: 401 })
  }

  try {
    const tokens = await refreshAccessToken(refreshToken)

    const response = NextResponse.json({ success: true })

    response.cookies.set("google_access_token", tokens.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: tokens.expires_in,
      path: "/",
    })

    return response
  } catch (error) {
    console.error("Token refresh error:", error)
    return NextResponse.json({ error: "Refresh failed" }, { status: 401 })
  }
}
