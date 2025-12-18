import { NextRequest, NextResponse } from "next/server"
import { createClient as createSupabaseClient } from "@supabase/supabase-js"

function decodeJwtPayload(jwt: string) {
  try {
    const parts = jwt.split('.')
    if (parts.length < 2) return null
    const payload = parts[1]
    const decoded = Buffer.from(payload, 'base64').toString('utf8')
    return JSON.parse(decoded)
  } catch (e) {
    return null
  }
}

export async function POST(request: NextRequest) {
  try {
    const { password, token, access_token, type, code} = await request.json()

    // Accept either `token` or `access_token` coming from the client
    const incomingToken = access_token || token || code

    if (!password || !incomingToken || !type || !code) {
      return NextResponse.json({ error: "Ontbrekende parameters" }, { status: 400 })
    }

    if (password.length < 8) {
      return NextResponse.json({ error: "Wachtwoord moet minimaal 8 tekens bevatten" }, { status: 400 })
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_SUPABASE_SERVICE_ROLE_KEY

    if (!supabaseUrl || !serviceRoleKey) {
      console.error('Missing Supabase URL or service role key')
      return NextResponse.json({ error: 'Server configuratie ontbreekt' }, { status: 500 })
    }

    let userId: string | undefined

    // If a code is provided (e.g. ?code=...), exchange it for a session at Supabase
    if (incomingToken && incomingToken.length && incomingToken.indexOf(" ") === -1 && !incomingToken.includes("eyJ")) {
      // treat as authorization code
      try {
        const tokenRes = await fetch(`${supabaseUrl}/auth/v1/token?grant_type=authorization_code`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${serviceRoleKey}`,
          },
          body: JSON.stringify({ code: incomingToken }),
        })

        const tokenData = await tokenRes.json()
        if (!tokenRes.ok) {
          console.error('Token exchange failed', tokenData)
          return NextResponse.json({ error: tokenData?.error_description || tokenData?.error || 'Token exchange failed' }, { status: 400 })
        }

        // tokenData should include `user` object
        userId = tokenData?.user?.id
        // Prefer access_token for JWT decoding if needed
      } catch (e: any) {
        console.error('Error exchanging code:', e)
        return NextResponse.json({ error: 'Token exchange mislukt' }, { status: 500 })
      }
    }

    // If we didn't get a userId from code exchange, try to decode incomingToken as JWT
    if (!userId) {
      const payload = decodeJwtPayload(incomingToken)
      userId = payload?.sub
    }

    if (!userId) {
      return NextResponse.json({ error: "Ongeldige token" }, { status: 400 })
    }

    const supabase = createSupabaseClient(supabaseUrl, serviceRoleKey)

    // Use admin API with service role to update the user's password by id
    const { error } = await supabase.auth.admin.updateUserById(userId, { password })

    if (error) {
      console.error("Supabase auth error:", error)
      return NextResponse.json({ error: error.message || "Kon wachtwoord niet bijwerken" }, { status: 400 })
    }

    return NextResponse.json({ success: true })
  } catch (err: any) {
    console.error("Reset password error:", err)
    return NextResponse.json({ error: err?.message || "Interne serverfout" }, { status: 500 })
  }
}
