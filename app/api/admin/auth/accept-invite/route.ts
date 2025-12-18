import { NextRequest, NextResponse } from "next/server"
import { acceptInvitation } from "@/lib/admin-auth"
import { createClient } from "@/lib/supabase/server"

// GET: Check if invitation token is valid
export async function GET(request: NextRequest) {
  try {
    const token = request.nextUrl.searchParams.get("token")

    if (!token) {
      return NextResponse.json(
        { error: "Token is verplicht" },
        { status: 400 }
      )
    }

    const supabase = await createClient()
    if (!supabase) {
      return NextResponse.json(
        { error: "Database niet geconfigureerd" },
        { status: 500 }
      )
    }
    
    // Hash the token
    const crypto = await import("crypto")
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex")

    // Find admin with this invitation token
    const { data: admin, error } = await supabase
      .from("admin_users")
      .select("email, first_name, last_name, invitation_accepted, invitation_expires")
      .eq("invitation_token", hashedToken)
      .single()

    if (error || !admin) {
      return NextResponse.json(
        { error: "Ongeldige uitnodigingslink" },
        { status: 400 }
      )
    }

    if (admin.invitation_accepted) {
      return NextResponse.json(
        { error: "Deze uitnodiging is al geaccepteerd" },
        { status: 400 }
      )
    }

    if (new Date(admin.invitation_expires) < new Date()) {
      return NextResponse.json(
        { error: "Deze uitnodiging is verlopen" },
        { status: 400 }
      )
    }

    return NextResponse.json({
      success: true,
      email: admin.email,
      firstName: admin.first_name,
      lastName: admin.last_name,
    })
  } catch (error) {
    console.error("[Accept Invite] GET Error:", error)
    return NextResponse.json(
      { error: "Er is een fout opgetreden" },
      { status: 500 }
    )
  }
}

// POST: Accept the invitation
export async function POST(request: NextRequest) {
  try {
    const { token, dateOfBirth, college } = await request.json()

    if (!token) {
      return NextResponse.json(
        { error: "Token is verplicht" },
        { status: 400 }
      )
    }

    const result = await acceptInvitation(token, dateOfBirth, college)

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || "Kon uitnodiging niet accepteren" },
        { status: 400 }
      )
    }

    return NextResponse.json({
      success: true,
      admin: result.admin,
      message: "Account geactiveerd! Je kunt nu inloggen met een magic link.",
    })
  } catch (error) {
    console.error("[Accept Invite] POST Error:", error)
    return NextResponse.json(
      { error: "Er is een fout opgetreden" },
      { status: 500 }
    )
  }
}
