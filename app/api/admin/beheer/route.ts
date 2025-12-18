import { NextRequest, NextResponse } from "next/server"
import { getAdminUser } from "@/lib/admin-auth"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest) {
  try {
    // Check if user is logged in
    const currentAdmin = await getAdminUser()
    if (!currentAdmin) {
      return NextResponse.json(
        { error: "Niet ingelogd" },
        { status: 401 }
      )
    }

    const supabase = await createClient()

    // Fetch all admins
    const { data: admins, error } = await supabase
      .from("admin_users")
      .select("id, email, first_name, last_name, date_of_birth, college, role, invitation_accepted, last_login, created_at")
      .order("created_at", { ascending: false })

    if (error) {
      console.error("[Admin Beheer] Error fetching admins:", error)
      return NextResponse.json(
        { error: "Kon admins niet ophalen" },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      admins: admins || [],
    })
  } catch (error) {
    console.error("[Admin Beheer] Error:", error)
    return NextResponse.json(
      { error: "Er is een fout opgetreden" },
      { status: 500 }
    )
  }
}
