import { NextRequest, NextResponse } from "next/server"
import { verifyMagicLink, setSessionCookie } from "@/lib/admin-auth"

export async function POST(request: NextRequest) {
  try {
    const { token } = await request.json()

    if (!token) {
      return NextResponse.json(
        { error: "Token is verplicht" },
        { status: 400 }
      )
    }

    // Get user agent and IP for session tracking
    const userAgent = request.headers.get("user-agent") || undefined
    const forwardedFor = request.headers.get("x-forwarded-for")
    const ipAddress = forwardedFor?.split(",")[0].trim() || undefined

    // Verify the magic link
    const result = await verifyMagicLink(token, userAgent, ipAddress)

    if (!result.success || !result.sessionToken) {
      return NextResponse.json(
        { error: result.error || "Kon magic link niet verifiëren" },
        { status: 400 }
      )
    }

    // Set session cookie
    await setSessionCookie(result.sessionToken)

    return NextResponse.json({
      success: true,
      admin: result.admin,
      message: "Succesvol ingelogd",
    })
  } catch (error) {
    console.error("[Verify Magic Link] Error:", error)
    return NextResponse.json(
      { error: "Er is een fout opgetreden" },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  // Handle GET request for magic link verification (when clicking email link)
  const token = request.nextUrl.searchParams.get("token")

  if (!token) {
    return NextResponse.redirect(new URL("/admin/login?error=missing_token", request.url))
  }

  // Get user agent and IP for session tracking
  const userAgent = request.headers.get("user-agent") || undefined
  const forwardedFor = request.headers.get("x-forwarded-for")
  const ipAddress = forwardedFor?.split(",")[0].trim() || undefined

  // Verify the magic link
  const result = await verifyMagicLink(token, userAgent, ipAddress)

  if (!result.success || !result.sessionToken) {
    const errorMessage = encodeURIComponent(result.error || "Ongeldige magic link")
    return NextResponse.redirect(new URL(`/admin/login?error=${errorMessage}`, request.url))
  }

  // Create response with redirect
  const response = NextResponse.redirect(new URL("/admin", request.url))

  // Set session cookie on the response
  const expiresAt = new Date()
  expiresAt.setDate(expiresAt.getDate() + 7)

  response.cookies.set("admin_session", result.sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    expires: expiresAt,
    path: "/",
  })

  return response
}
