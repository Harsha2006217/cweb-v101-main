import { createClient } from "@/lib/supabase/server"
import { cookies } from "next/headers"
import crypto from "crypto"

const SESSION_COOKIE_NAME = "admin_session"
const SESSION_DURATION_DAYS = 7

export interface AdminUser {
  id: string
  email: string
  first_name: string
  last_name: string
  date_of_birth: string | null
  college: string | null
  role: "admin" | "superadmin"
  last_login: string | null
  created_at: string
}

/**
 * Generate a secure random token
 */
export function generateToken(): string {
  return crypto.randomBytes(32).toString("hex")
}

/**
 * Hash a token for storage (we store hashed tokens for security)
 */
export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex")
}

/**
 * Get the current admin user from the session cookie
 */
export async function getAdminUser(): Promise<AdminUser | null> {
  const cookieStore = await cookies()
  const sessionToken = cookieStore.get(SESSION_COOKIE_NAME)?.value

  if (!sessionToken) {
    return null
  }

  const supabase = await createClient()
  if (!supabase) {
    console.error("[Admin Auth] Supabase not configured")
    return null
  }
  
  // Find the session
  const { data: session, error: sessionError } = await supabase
    .from("admin_sessions")
    .select("admin_id, expires_at")
    .eq("session_token", hashToken(sessionToken))
    .single()

  if (sessionError || !session) {
    return null
  }

  // Check if session is expired
  if (new Date(session.expires_at) < new Date()) {
    // Clean up expired session
    await supabase
      .from("admin_sessions")
      .delete()
      .eq("session_token", hashToken(sessionToken))
    return null
  }

  // Get the admin user
  const { data: admin, error: adminError } = await supabase
    .from("admin_users")
    .select("id, email, first_name, last_name, date_of_birth, college, role, last_login, created_at")
    .eq("id", session.admin_id)
    .single()

  if (adminError || !admin) {
    return null
  }

  return admin as AdminUser
}

/**
 * Create a new session for an admin user
 */
export async function createSession(
  adminId: string,
  userAgent?: string,
  ipAddress?: string
): Promise<string> {
  const supabase = await createClient()
  if (!supabase) {
    throw new Error("Supabase not configured")
  }
  
  const sessionToken = generateToken()
  const hashedToken = hashToken(sessionToken)
  const expiresAt = new Date()
  expiresAt.setDate(expiresAt.getDate() + SESSION_DURATION_DAYS)

  await supabase.from("admin_sessions").insert({
    admin_id: adminId,
    session_token: hashedToken,
    expires_at: expiresAt.toISOString(),
    user_agent: userAgent,
    ip_address: ipAddress,
  })

  return sessionToken
}

/**
 * Set the session cookie
 */
export async function setSessionCookie(sessionToken: string): Promise<void> {
  const cookieStore = await cookies()
  const expiresAt = new Date()
  expiresAt.setDate(expiresAt.getDate() + SESSION_DURATION_DAYS)

  cookieStore.set(SESSION_COOKIE_NAME, sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    expires: expiresAt,
    path: "/",
  })
}

/**
 * Clear the session cookie and delete the session from the database
 */
export async function clearSession(): Promise<void> {
  const cookieStore = await cookies()
  const sessionToken = cookieStore.get(SESSION_COOKIE_NAME)?.value

  if (sessionToken) {
    const supabase = await createClient()
    if (supabase) {
      await supabase
        .from("admin_sessions")
        .delete()
        .eq("session_token", hashToken(sessionToken))
    }
  }

  cookieStore.delete(SESSION_COOKIE_NAME)
}

/**
 * Check if the current user is a superadmin
 */
export async function isSuperadmin(): Promise<boolean> {
  const admin = await getAdminUser()
  return admin?.role === "superadmin"
}

/**
 * Generate magic link token and set it for a user
 */
export async function generateMagicLink(email: string): Promise<{
  success: boolean
  token?: string
  error?: string
}> {
  const supabase = await createClient()
  if (!supabase) {
    return { success: false, error: "Database niet geconfigureerd" }
  }
  console.log("Generating magic link for:", email.toLowerCase());
  // Check if user exists
  const { data: admin, error: findError } = await supabase
    .from("admin_users")
    .select("id, invitation_accepted")
    .eq("email", email.toLowerCase())
    .single()

  if (findError || !admin) {
    return { success: false, error: "E-mailadres niet gevonden" }
  }

  // Check if user has accepted their invitation
  if (admin.invitation_accepted === false) {
    return { success: false, error: "Je uitnodiging is nog niet geaccepteerd. Klik op de link in de uitnodigingsmail." }
  }

  const token = generateToken()
  const hashedToken = hashToken(token)
  const expiresAt = new Date()
  expiresAt.setMinutes(expiresAt.getMinutes() + 15) // 15 minutes expiry

  const { error: updateError } = await supabase
    .from("admin_users")
    .update({
      magic_link_token: hashedToken,
      magic_link_expires: expiresAt.toISOString(),
      magic_link_used: false,
    })
    .eq("id", admin.id)

  if (updateError) {
    return { success: false, error: "Kon magic link niet aanmaken" }
  }

  return { success: true, token }
}

/**
 * Verify a magic link token and create a session
 */
export async function verifyMagicLink(
  token: string,
  userAgent?: string,
  ipAddress?: string
): Promise<{
  success: boolean
  admin?: AdminUser
  sessionToken?: string
  error?: string
}> {
  const supabase = await createClient()
  if (!supabase) {
    return { success: false, error: "Database niet geconfigureerd" }
  }
  
  const hashedToken = hashToken(token)

  // Find admin with this magic link
  const { data: admin, error: findError } = await supabase
    .from("admin_users")
    .select("*")
    .eq("magic_link_token", hashedToken)
    .single()

  if (findError || !admin) {
    return { success: false, error: "Ongeldige magic link" }
  }

  // Check if already used
  if (admin.magic_link_used) {
    return { success: false, error: "Deze magic link is al gebruikt" }
  }

  // Check if expired
  if (new Date(admin.magic_link_expires) < new Date()) {
    return { success: false, error: "Deze magic link is verlopen" }
  }

  // Mark magic link as used and update last login
  await supabase
    .from("admin_users")
    .update({
      magic_link_used: true,
      last_login: new Date().toISOString(),
    })
    .eq("id", admin.id)

  // Create session
  const sessionToken = await createSession(admin.id, userAgent, ipAddress)

  return {
    success: true,
    admin: {
      id: admin.id,
      email: admin.email,
      first_name: admin.first_name,
      last_name: admin.last_name,
      date_of_birth: admin.date_of_birth,
      college: admin.college,
      role: admin.role,
      last_login: new Date().toISOString(),
      created_at: admin.created_at,
    },
    sessionToken,
  }
}

/**
 * Generate invitation token for a new admin
 */
export async function generateInvitation(
  email: string,
  firstName: string,
  lastName: string,
  invitedById: string
): Promise<{
  success: boolean
  token?: string
  error?: string
}> {
  const supabase = await createClient()
  if (!supabase) {
    return { success: false, error: "Database niet geconfigureerd" }
  }
  
  // Check if user already exists
  const { data: existing } = await supabase
    .from("admin_users")
    .select("id")
    .eq("email", email.toLowerCase())
    .single()

  if (existing) {
    return { success: false, error: "Er bestaat al een account met dit e-mailadres" }
  }

  const token = generateToken()
  const hashedToken = hashToken(token)
  const expiresAt = new Date()
  expiresAt.setDate(expiresAt.getDate() + 7) // 7 days to accept invitation

  const { error: insertError } = await supabase.from("admin_users").insert({
    email: email.toLowerCase(),
    first_name: firstName,
    last_name: lastName,
    role: "admin",
    invitation_token: hashedToken,
    invitation_expires: expiresAt.toISOString(),
    invitation_accepted: false,
    invited_by: invitedById,
  })

  if (insertError) {
    console.error("Error creating invitation:", insertError)
    return { success: false, error: "Kon uitnodiging niet aanmaken" }
  }

  return { success: true, token }
}

/**
 * Verify and accept an invitation
 */
export async function acceptInvitation(
  token: string,
  dateOfBirth?: string,
  college?: string
): Promise<{
  success: boolean
  admin?: AdminUser
  error?: string
}> {
  const supabase = await createClient()
  if (!supabase) {
    return { success: false, error: "Database niet geconfigureerd" }
  }
  
  const hashedToken = hashToken(token)

  // Find admin with this invitation token
  const { data: admin, error: findError } = await supabase
    .from("admin_users")
    .select("*")
    .eq("invitation_token", hashedToken)
    .single()

  if (findError || !admin) {
    return { success: false, error: "Ongeldige uitnodigingslink" }
  }

  // Check if already accepted
  if (admin.invitation_accepted) {
    return { success: false, error: "Deze uitnodiging is al geaccepteerd" }
  }

  // Check if expired
  if (new Date(admin.invitation_expires) < new Date()) {
    return { success: false, error: "Deze uitnodiging is verlopen" }
  }

  // Accept invitation and update profile
  const { error: updateError } = await supabase
    .from("admin_users")
    .update({
      invitation_accepted: true,
      date_of_birth: dateOfBirth || null,
      college: college || null,
    })
    .eq("id", admin.id)

  if (updateError) {
    return { success: false, error: "Kon uitnodiging niet accepteren" }
  }

  return {
    success: true,
    admin: {
      id: admin.id,
      email: admin.email,
      first_name: admin.first_name,
      last_name: admin.last_name,
      date_of_birth: dateOfBirth || null,
      college: college || null,
      role: admin.role,
      last_login: null,
      created_at: admin.created_at,
    },
  }
}
