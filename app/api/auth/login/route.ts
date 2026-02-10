import { NextRequest, NextResponse } from "next/server"
import { getGoogleAuthUrl } from "@/lib/google-auth"

export async function GET(request: NextRequest) {
  const clientId = process.env.GOOGLE_CLIENT_ID
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET

  console.log("[v0] GOOGLE_CLIENT_ID present:", !!clientId, "length:", clientId?.length ?? 0)
  console.log("[v0] GOOGLE_CLIENT_SECRET present:", !!clientSecret, "length:", clientSecret?.length ?? 0)

  if (!clientId || !clientSecret) {
    return NextResponse.json(
      {
        error: "Google OAuth credentials are not configured. Please set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET environment variables.",
      },
      { status: 500 }
    )
  }

  const origin = request.nextUrl.origin
  const redirectUri = `${origin}/api/auth/callback`

  console.log("[v0] Redirect URI:", redirectUri)
  console.log("[v0] Client ID starts with:", clientId.substring(0, 10) + "...")

  const authUrl = getGoogleAuthUrl(redirectUri)
  return NextResponse.redirect(authUrl)
}
