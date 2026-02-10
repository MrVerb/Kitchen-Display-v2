import { NextRequest, NextResponse } from "next/server"
import { getGoogleAuthUrl } from "@/lib/google-auth"

export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin
  const redirectUri = `${origin}/api/auth/callback`
  const authUrl = getGoogleAuthUrl(redirectUri)
  return NextResponse.redirect(authUrl)
}
