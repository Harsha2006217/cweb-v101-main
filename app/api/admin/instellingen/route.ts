import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { getAdminUser } from "@/lib/admin-auth"

// GET: List all cultural institutions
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
      .from("culturele_instellingen")
      .select("*")
      .order("created_at", { ascending: false })

    if (error) throw error

    return NextResponse.json({ data })
  } catch (error) {
    console.error("[Admin Instellingen] GET Error:", error)
    return NextResponse.json(
      { error: "Kon instellingen niet ophalen" },
      { status: 500 }
    )
  }
}

// PUT: Update a cultural institution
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
      .from("culturele_instellingen")
      .update(updateData)
      .eq("id", id)
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ data })
  } catch (error) {
    console.error("[Admin Instellingen] PUT Error:", error)
    return NextResponse.json(
      { error: "Kon instelling niet bijwerken" },
      { status: 500 }
    )
  }
}

// DELETE: Delete cultural institution(s)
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
      .from("culturele_instellingen")
      .delete()
      .in("id", ids)

    if (error) throw error

    return NextResponse.json({ success: true, deletedCount: ids.length })
  } catch (error) {
    console.error("[Admin Instellingen] DELETE Error:", error)
    return NextResponse.json(
      { error: "Kon instelling(en) niet verwijderen" },
      { status: 500 }
    )
  }
}
