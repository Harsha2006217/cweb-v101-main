import { createServerClient } from "@supabase/ssr"
import { type NextRequest, NextResponse } from "next/server"

// Session cookie name for admin magic link auth
const ADMIN_SESSION_COOKIE = "admin_session"

// Hash function for session token verification using Web Crypto API
async function hashToken(token: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(token)
  const hashBuffer = await crypto.subtle.digest("SHA-256", data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map(b => b.toString(16).padStart(2, "0")).join("")
}

export async function updateSession(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  // If Supabase is not configured, just pass through the request
  if (!supabaseUrl || !supabaseAnonKey) {
    console.warn(
      "[v0] Supabase not configured. Skipping session update. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to enable database features.",
    )
    return NextResponse.next({
      request,
    })
  }

  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value))
        supabaseResponse = NextResponse.next({
          request,
        })
        cookiesToSet.forEach(({ name, value, options }) => supabaseResponse.cookies.set(name, value, options))
      },
    },
  })

  // Public auth routes that don't require authentication
  const publicAuthRoutes = [
    "/admin/login",
    "/admin/auth/verify",
    "/admin/auth/accept-invite",
  ]

  const isPublicAuthRoute = publicAuthRoutes.some(route => 
    request.nextUrl.pathname.startsWith(route)
  )

  // Check for admin session cookie (magic link auth)
  const sessionToken = request.cookies.get(ADMIN_SESSION_COOKIE)?.value
  let hasValidSession = false

  if (sessionToken) {
    // Verify session in database
    const hashedToken = await hashToken(sessionToken)
    const { data: session, error } = await supabase
      .from("admin_sessions")
      .select("admin_id, expires_at")
      .eq("session_token", hashedToken)
      .single()

    if (!error && session && new Date(session.expires_at) > new Date()) {
      hasValidSession = true
    }
  }

  // Redirect to login if accessing protected /admin routes without auth
  if (
    request.nextUrl.pathname.startsWith("/admin") &&
    !isPublicAuthRoute &&
    !hasValidSession
  ) {
    const url = request.nextUrl.clone()
    url.pathname = "/admin/login"
    return NextResponse.redirect(url)
  }

  // Redirect to dashboard if accessing auth routes while already authenticated
  if (
    isPublicAuthRoute &&
    hasValidSession &&
    !request.nextUrl.pathname.includes("accept-invite")
  ) {
    const url = request.nextUrl.clone()
    url.pathname = "/admin"
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}
