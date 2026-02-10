import { NextResponse } from "next/server"

export async function GET() {
  const clientId = process.env.GOOGLE_CLIENT_ID
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET

  console.log("[v0] Debug env check - GOOGLE_CLIENT_ID:", clientId ? `present (${clientId.length} chars, starts with ${clientId.substring(0, 8)}...)` : "MISSING")
  console.log("[v0] Debug env check - GOOGLE_CLIENT_SECRET:", clientSecret ? `present (${clientSecret.length} chars)` : "MISSING")

  return NextResponse.json({
    GOOGLE_CLIENT_ID: clientId
      ? { set: true, length: clientId.length, preview: `${clientId.substring(0, 8)}...` }
      : { set: false },
    GOOGLE_CLIENT_SECRET: clientSecret
      ? { set: true, length: clientSecret.length }
      : { set: false },
  })
}
