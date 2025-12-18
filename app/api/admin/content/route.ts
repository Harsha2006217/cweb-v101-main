import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { getAdminUser } from "@/lib/admin-auth"

// GET: List all site content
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
      .from("site_content")
      .select("*")
      .order("section", { ascending: true })

    if (error) throw error

    return NextResponse.json({ data })
  } catch (error) {
    console.error("[Admin Content] GET Error:", error)
    return NextResponse.json(
      { error: "Kon content niet ophalen" },
      { status: 500 }
    )
  }
}

// PUT: Update site content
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

    const { id, content } = await request.json()

    if (!id) {
      return NextResponse.json(
        { error: "ID is verplicht" },
        { status: 400 }
      )
    }

    if (content === undefined) {
      return NextResponse.json(
        { error: "Content is verplicht" },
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
      .from("site_content")
      .update({ 
        content,
        updated_by: admin.id,
        updated_at: new Date().toISOString()
      })
      .eq("id", id)
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ data })
  } catch (error) {
    console.error("[Admin Content] PUT Error:", error)
    return NextResponse.json(
      { error: "Kon content niet bijwerken" },
      { status: 500 }
    )
  }
}

// POST: Create new site content
export async function POST(request: NextRequest) {
  try {
    // Verify admin is logged in
    const admin = await getAdminUser()
    if (!admin) {
      return NextResponse.json(
        { error: "Niet ingelogd" },
        { status: 401 }
      )
    }

    const { key, content, section } = await request.json()

    if (!key || !content || !section) {
      return NextResponse.json(
        { error: "Key, content en section zijn verplicht" },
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
      .from("site_content")
      .insert({
        key,
        content,
        section,
        updated_by: admin.id
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ data })
  } catch (error) {
    console.error("[Admin Content] POST Error:", error)
    return NextResponse.json(
      { error: "Kon content niet aanmaken" },
      { status: 500 }
    )
  }
}
