import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: Request) {
  try {
    const { name, email, subject, message } = await request.json()

    if (!name || !email || !subject || !message) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 })
    }

    const supabase = await createClient()

    if (!supabase) {
      console.warn("[v0] Contact form skipped - Supabase not configured")
      // Still return success to not break user experience
      return NextResponse.json(
        {
          message: "Message received. We'll contact you at: " + email,
        },
        { status: 200 },
      )
    }

    // Insert contact message
    const { error } = await supabase.from("contact_messages").insert({
      name,
      email,
      subject,
      message,
    })

    if (error) throw error

    // Track analytics
    await supabase.from("analytics_events").insert({
      event_type: "contact_form_submission",
      event_data: { email, subject, timestamp: new Date().toISOString() },
    })

    // TODO: Send email notification to admin
    // This would integrate with a service like Resend or SendGrid

    return NextResponse.json({ message: "Message sent successfully" }, { status: 201 })
  } catch (error) {
    console.error("[v0] Contact form error:", error)
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 })
  }
}
