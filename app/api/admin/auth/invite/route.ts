import { NextRequest, NextResponse } from "next/server"
import { ServerClient } from "postmark"
import { generateInvitation, getAdminUser, isSuperadmin } from "@/lib/admin-auth"

// Initialize Postmark client
const postmarkClient = process.env.POSTMARK_API_KEY
  ? new ServerClient(process.env.POSTMARK_API_KEY)
  : null

export async function POST(request: NextRequest) {
  try {
    // Check if user is superadmin
    const currentAdmin = await getAdminUser()
    if (!currentAdmin) {
      return NextResponse.json(
        { error: "Niet ingelogd" },
        { status: 401 }
      )
    }

    if (currentAdmin.role !== "superadmin") {
      return NextResponse.json(
        { error: "Alleen superadmins kunnen nieuwe admins uitnodigen" },
        { status: 403 }
      )
    }

    const { email, firstName, lastName } = await request.json()

    if (!email || !firstName || !lastName) {
      return NextResponse.json(
        { error: "E-mailadres, voornaam en achternaam zijn verplicht" },
        { status: 400 }
      )
    }

    // Generate invitation
    const result = await generateInvitation(
      email,
      firstName,
      lastName,
      currentAdmin.id
    )

    if (!result.success || !result.token) {
      return NextResponse.json(
        { error: result.error || "Kon uitnodiging niet aanmaken" },
        { status: 400 }
      )
    }

    // Build invitation URL
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || request.nextUrl.origin
    const inviteUrl = `${baseUrl}/admin/auth/accept-invite?token=${result.token}`

    // Send email
    if (!postmarkClient) {
      console.warn("[Invite] Postmark not configured, logging invite link:")
      console.log(`Invite link for ${email}: ${inviteUrl}`)
      return NextResponse.json({
        success: true,
        message: "Uitnodiging aangemaakt (e-mail niet verzonden - Postmark niet geconfigureerd)",
        ...(process.env.NODE_ENV === "development" && { debugLink: inviteUrl }),
      })
    }

    try {
      await postmarkClient.sendEmail({
        From: process.env.FROM_EMAIL || "noreply@cultuurconnect.nl",
        To: email,
        Subject: "🎉 Je bent uitgenodigd als Admin voor Culturele INTROWEEK",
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
      <h2 style="color: #333; margin: 0 0 20px 0;">Hallo ${firstName}! 👋</h2>
      <p style="color: #666; line-height: 1.6; margin: 0 0 15px 0;">
        Je bent uitgenodigd door <strong>${currentAdmin.first_name} ${currentAdmin.last_name}</strong> 
        om admin te worden van het Culturele INTROWEEK platform.
      </p>
      <p style="color: #666; line-height: 1.6; margin: 0 0 25px 0;">
        Klik op de onderstaande knop om je account te activeren. 
        Deze uitnodiging is 7 dagen geldig.
      </p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="${inviteUrl}" 
           style="display: inline-block; background: linear-gradient(135deg, #ec4899 0%, #8b5cf6 100%); 
                  color: white; padding: 14px 35px; text-decoration: none; border-radius: 8px; 
                  font-weight: bold; font-size: 16px;">
          🚀 Account Activeren
        </a>
      </div>
      <p style="color: #999; font-size: 14px; margin: 25px 0 0 0; text-align: center;">
        Als je deze uitnodiging niet verwachtte, kun je deze e-mail negeren.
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
Hallo ${firstName}!

Je bent uitgenodigd door ${currentAdmin.first_name} ${currentAdmin.last_name} om admin te worden van het Culturele INTROWEEK platform.

Klik op de onderstaande link om je account te activeren.
Deze uitnodiging is 7 dagen geldig.

${inviteUrl}

Als je deze uitnodiging niet verwachtte, kun je deze e-mail negeren.
        `,
        MessageStream: "outbound",
      })

      return NextResponse.json({
        success: true,
        message: `Uitnodiging verzonden naar ${email}`,
      })
    } catch (emailError) {
      console.error("[Invite] Error sending email:", emailError)
      return NextResponse.json(
        { error: "Kon uitnodigingsmail niet verzenden" },
        { status: 500 }
      )
    }
  } catch (error) {
    console.error("[Invite] Error:", error)
    return NextResponse.json(
      { error: "Er is een fout opgetreden" },
      { status: 500 }
    )
  }
}
