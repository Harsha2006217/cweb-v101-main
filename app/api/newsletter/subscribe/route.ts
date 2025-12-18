import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: Request) {
  try {
    const { email } = await request.json()

    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Invalid email address" }, { status: 400 })
    }

    const supabase = await createClient()

    if (!supabase) {
      console.warn("[v0] Newsletter subscription skipped - Supabase not configured")
      return NextResponse.json(
        {
          message: "Newsletter feature temporarily unavailable. Please try again later.",
        },
        { status: 503 },
      )
    }

    // Check if already subscribed
    const { data: existing } = await supabase.from("newsletter_subscriptions").select("*").eq("email", email).single()

    if (existing) {
      if (existing.is_active) {
        return NextResponse.json({ message: "Already subscribed" }, { status: 200 })
      } else {
        // Reactivate subscription
        await supabase.from("newsletter_subscriptions").update({ is_active: true }).eq("email", email)
        return NextResponse.json({ message: "Subscription reactivated" }, { status: 200 })
      }
    }

    // Insert new subscription
    const { error } = await supabase.from("newsletter_subscriptions").insert({ email })

    if (error) throw error

    // Track analytics
    await supabase.from("analytics_events").insert({
      event_type: "newsletter_subscription",
      event_data: { email, timestamp: new Date().toISOString() },
    })

    return NextResponse.json({ message: "Successfully subscribed" }, { status: 201 })
  } catch (error) {
    console.error("[v0] Newsletter subscription error:", error)
    return NextResponse.json({ error: "Failed to subscribe" }, { status: 500 })
  }
}
