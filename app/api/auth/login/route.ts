import { NextRequest, NextResponse } from "next/server"
import { getGoogleAuthUrl } from "@/lib/google-auth"

function getPublicOrigin(request: NextRequest) {
  const forwardedHost = request.headers.get("x-forwarded-host")
  const forwardedProto = request.headers.get("x-forwarded-proto") || "https"
  if (forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`
  }
  return request.nextUrl.origin
}

export async function GET(request: NextRequest) {
  try {
    const origin = getPublicOrigin(request)
    const redirectUri = `${origin}/api/auth/callback`
    console.log("[v0] OAuth redirect URI being sent to Google:", redirectUri)
    const authUrl = getGoogleAuthUrl(redirectUri)
    return NextResponse.redirect(authUrl)
  } catch (error) {
    console.error("[v0] Login error:", error)
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to initiate Google login",
        help: "Make sure GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are set in your environment variables (Vars section in the sidebar).",
      },
      { status: 500 }
    )
  }
}
