import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const accessToken = (await request.cookies).get("google_access_token")?.value
  const refreshToken = (await request.cookies).get("google_refresh_token")?.value

  return NextResponse.json({
    authenticated: !!accessToken,
    hasRefreshToken: !!refreshToken,
  })
}
