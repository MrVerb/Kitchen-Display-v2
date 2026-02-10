import { NextRequest, NextResponse } from "next/server"
import { exchangeCodeForTokens } from "@/lib/google-auth"

function getPublicOrigin(request: NextRequest) {
  const forwardedHost = request.headers.get("x-forwarded-host")
  const forwardedProto = request.headers.get("x-forwarded-proto") || "https"
  if (forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`
  }
  return request.nextUrl.origin
}

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code")
  const origin = getPublicOrigin(request)

  if (!code) {
    return NextResponse.redirect(new URL("/?error=no_code", origin))
  }

  try {
    const redirectUri = `${origin}/api/auth/callback`
    const tokens = await exchangeCodeForTokens(code, redirectUri)

    // Fetch user profile to get their name
    let userName = ""
    try {
      const userRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      })
      if (userRes.ok) {
        const userInfo = await userRes.json()
        userName = userInfo.given_name || userInfo.name || ""
      }
    } catch {
      // Non-critical, continue without name
    }

    const response = NextResponse.redirect(new URL("/", origin))

    if (userName) {
      response.cookies.set("google_user_name", userName, {
        httpOnly: false,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 365,
        path: "/",
      })
    }

    response.cookies.set("google_access_token", tokens.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: tokens.expires_in,
      path: "/",
    })

    if (tokens.refresh_token) {
      response.cookies.set("google_refresh_token", tokens.refresh_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 365,
        path: "/",
      })
    }

    return response
  } catch (error) {
    console.error("OAuth callback error:", error)
    return NextResponse.redirect(new URL("/?error=auth_failed", origin))
  }
}
