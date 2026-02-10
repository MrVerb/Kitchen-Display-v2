import { NextRequest, NextResponse } from "next/server"
import { refreshAccessToken } from "@/lib/google-auth"

export async function GET(request: NextRequest) {
  const cookies = await request.cookies
  let accessToken = cookies.get("google_access_token")?.value
  const refreshToken = cookies.get("google_refresh_token")?.value

  // If access token expired but we have a refresh token, auto-refresh
  if (!accessToken && refreshToken) {
    try {
      const tokens = await refreshAccessToken(refreshToken)
      accessToken = tokens.access_token

      const response = NextResponse.json({
        authenticated: true,
        hasRefreshToken: true,
      })

      response.cookies.set("google_access_token", tokens.access_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: tokens.expires_in,
        path: "/",
      })

      return response
    } catch {
      // Refresh failed, user needs to re-authenticate
      return NextResponse.json({
        authenticated: false,
        hasRefreshToken: true,
      })
    }
  }

  return NextResponse.json({
    authenticated: !!accessToken,
    hasRefreshToken: !!refreshToken,
  })
}
