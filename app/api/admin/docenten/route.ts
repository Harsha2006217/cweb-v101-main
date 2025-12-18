import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { getAdminUser } from "@/lib/admin-auth"

// GET: List all teacher registrations
export async function GET(request: NextRequest) {
  try {
    // Verify admin is logged in
    const admin = await getAdminUser()
    if (!admin) {
      return NextResponse.json(
        { error: "Niet ingelogd" },
        { status: 401 }
      )
    }

    const supabase = await createClient()
    if (!supabase) {
      return NextResponse.json(
        { error: "Database niet geconfigureerd" },
        { status: 500 }
      )
    }

    const { data, error } = await supabase
      .from("docenten_aanmeldingen")
      .select("*")
      .order("created_at", { ascending: false })

    if (error) throw error

    return NextResponse.json({ data })
  } catch (error) {
    console.error("[Admin Docenten] GET Error:", error)
    return NextResponse.json(
      { error: "Kon docenten niet ophalen" },
      { status: 500 }
    )
  }
}

// PUT: Update a teacher registration
export async function PUT(request: NextRequest) {
  try {
    // Verify admin is logged in
    const admin = await getAdminUser()
    if (!admin) {
      return NextResponse.json(
        { error: "Niet ingelogd" },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { id, ...updateData } = body

    if (!id) {
      return NextResponse.json(
        { error: "ID is verplicht" },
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

    const { data, error } = await supabase
      .from("docenten_aanmeldingen")
      .update(updateData)
      .eq("id", id)
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ data })
  } catch (error) {
    console.error("[Admin Docenten] PUT Error:", error)
    return NextResponse.json(
      { error: "Kon docent niet bijwerken" },
      { status: 500 }
    )
  }
}

// DELETE: Delete teacher registration(s)
export async function DELETE(request: NextRequest) {
  try {
    // Verify admin is logged in
    const admin = await getAdminUser()
    if (!admin) {
      return NextResponse.json(
        { error: "Niet ingelogd" },
        { status: 401 }
      )
    }

    const { ids } = await request.json()

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json(
        { error: "Geen IDs opgegeven" },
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

    const { error } = await supabase
      .from("docenten_aanmeldingen")
      .delete()
      .in("id", ids)

    if (error) throw error

    return NextResponse.json({ success: true, deletedCount: ids.length })
  } catch (error) {
    console.error("[Admin Docenten] DELETE Error:", error)
    return NextResponse.json(
      { error: "Kon docent(en) niet verwijderen" },
      { status: 500 }
    )
  }
}
