import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: Request) {
  try {
    const { event_type, event_data } = await request.json()

    if (!event_type) {
      return NextResponse.json({ error: "Event type is required" }, { status: 400 })
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    if (!supabaseUrl || !supabaseAnonKey) {
      // Return success but log that analytics is disabled
      console.debug("[v0] Analytics tracking skipped - Supabase not configured")
      return NextResponse.json({ message: "Analytics disabled" }, { status: 200 })
    }

    const supabase = await createClient()

    const { error } = await supabase.from("analytics_events").insert({
      event_type,
      event_data: { ...event_data, timestamp: new Date().toISOString() },
    })

    if (error) throw error

    return NextResponse.json({ message: "Event tracked" }, { status: 201 })
  } catch (error) {
    console.error("[v0] Analytics tracking error:", error)
    // Return 200 instead of 500 to prevent breaking the UI
    return NextResponse.json({ message: "Analytics unavailable" }, { status: 200 })
  }
}
