import { NextRequest, NextResponse } from "next/server"
import { ServerClient } from "postmark"
import { generateMagicLink } from "@/lib/admin-auth"

// Initialize Postmark client
const postmarkClient = process.env.POSTMARK_API_KEY
  ? new ServerClient(process.env.POSTMARK_API_KEY)
  : null

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json()

    if (!email) {
      return NextResponse.json(
        { error: "E-mailadres is verplicht" },
        { status: 400 }
      )
    }

    // Generate magic link token
    const result = await generateMagicLink(email)

    if (!result.success || !result.token) {
      return NextResponse.json(
        { error: result.error || "Kon magic link niet aanmaken" },
        { status: 400 }
      )
    }

    // Build magic link URL
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || request.nextUrl.origin
    const magicLinkUrl = `${baseUrl}/admin/auth/verify?token=${result.token}`

    // Send email
    if (!postmarkClient) {
      console.warn("[Magic Link] Postmark not configured, logging magic link:")
      console.log(`Magic link for ${email}: ${magicLinkUrl}`)
      return NextResponse.json({
        success: true,
        message: "Magic link aangemaakt (e-mail niet verzonden - Postmark niet geconfigureerd)",
        // Only include the link in development
        ...(process.env.NODE_ENV === "development" && { debugLink: magicLinkUrl }),
      })
    }

    try {
      await postmarkClient.sendEmail({
        From: process.env.FROM_EMAIL || "noreply@cultuurconnect.nl",
        To: email,
        Subject: "🔐 Je inloglink voor Culturele INTROWEEK Admin",
        HtmlBody: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f5f5f5; padding: 20px; margin: 0;">
  <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
    <div style="background: linear-gradient(135deg, #ec4899 0%, #8b5cf6 100%); padding: 30px; text-align: center;">
      <h1 style="color: white; margin: 0; font-size: 24px;">🎭 Culturele INTROWEEK</h1>
      <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">Admin Panel</p>
    </div>
    <div style="padding: 30px;">
      <h2 style="color: #333; margin: 0 0 20px 0;">Inloggen</h2>
      <p style="color: #666; line-height: 1.6; margin: 0 0 25px 0;">
        Klik op de onderstaande knop om in te loggen bij het admin panel. 
        Deze link is 15 minuten geldig en kan maar één keer gebruikt worden.
      </p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="${magicLinkUrl}" 
           style="display: inline-block; background: linear-gradient(135deg, #ec4899 0%, #8b5cf6 100%); 
                  color: white; padding: 14px 35px; text-decoration: none; border-radius: 8px; 
                  font-weight: bold; font-size: 16px;">
          🔐 Inloggen
        </a>
      </div>
      <p style="color: #999; font-size: 14px; margin: 25px 0 0 0; text-align: center;">
        Als je deze e-mail niet hebt aangevraagd, kun je hem negeren.
      </p>
    </div>
    <div style="background: #f8f8f8; padding: 20px; text-align: center; border-top: 1px solid #eee;">
      <p style="color: #999; font-size: 12px; margin: 0;">
        Culturele INTROWEEK MBO 2026 - Amsterdam
      </p>
    </div>
  </div>
</body>
</html>
        `,
        TextBody: `
Inloggen bij Culturele INTROWEEK Admin

Klik op de onderstaande link om in te loggen bij het admin panel.
Deze link is 15 minuten geldig en kan maar één keer gebruikt worden.

${magicLinkUrl}

Als je deze e-mail niet hebt aangevraagd, kun je hem negeren.
        `,
        MessageStream: "outbound",
      })

      return NextResponse.json({
        success: true,
        message: "Magic link is verzonden naar je e-mailadres",
      })
    } catch (emailError) {
      console.error("[Magic Link] Error sending email:", emailError)
      return NextResponse.json(
        { error: "Kon e-mail niet verzenden" },
        { status: 500 }
      )
    }
  } catch (error) {
    console.error("[Magic Link] Error:", error)
    return NextResponse.json(
      { error: "Er is een fout opgetreden" },
      { status: 500 }
    )
  }
}
