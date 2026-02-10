import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const forwardedHost = request.headers.get("x-forwarded-host")
  const forwardedProto = request.headers.get("x-forwarded-proto") || "https"
  const origin = forwardedHost
    ? `${forwardedProto}://${forwardedHost}`
    : request.nextUrl.origin
  const redirectUri = `${origin}/api/auth/callback`
  return NextResponse.json({ redirectUri })
}
