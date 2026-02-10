import { type NextRequest, NextResponse } from "next/server"
import { refreshAccessToken } from "@/lib/google-auth"

interface TokenResult {
  accessToken: string
  /** If the token was refreshed, this contains the Set-Cookie response to send back */
  cookieResponse?: NextResponse
}

/**
 * Gets a valid access token from cookies, auto-refreshing if expired.
 * Returns null if no valid token and no refresh token available.
 */
export async function getAccessToken(
  request: NextRequest
): Promise<TokenResult | null> {
  const cookies = await request.cookies
  const accessToken = cookies.get("google_access_token")?.value
  const refreshToken = cookies.get("google_refresh_token")?.value

  if (accessToken) {
    return { accessToken }
  }

  if (!refreshToken) {
    return null
  }

  // Try to refresh the token server-side
  try {
    const tokens = await refreshAccessToken(refreshToken)
    const response = NextResponse.json({})
    response.cookies.set("google_access_token", tokens.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: tokens.expires_in,
      path: "/",
    })
    return { accessToken: tokens.access_token, cookieResponse: response }
  } catch {
    return null
  }
}

/**
 * Applies refreshed token cookies to a response if needed
 */
export function applyTokenCookies(
  response: NextResponse,
  tokenResult: TokenResult
): NextResponse {
  if (tokenResult.cookieResponse) {
    // Copy the Set-Cookie header from the token refresh response
    const setCookie = tokenResult.cookieResponse.headers.get("set-cookie")
    if (setCookie) {
      response.headers.set("set-cookie", setCookie)
    }
  }
  return response
}
