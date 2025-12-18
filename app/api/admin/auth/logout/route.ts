import { NextRequest, NextResponse } from "next/server"
import { clearSession } from "@/lib/admin-auth"

export async function POST(request: NextRequest) {
  try {
    await clearSession()

    return NextResponse.json({
      success: true,
      message: "Succesvol uitgelogd",
    })
  } catch (error) {
    console.error("[Logout] Error:", error)
    return NextResponse.json(
      { error: "Er is een fout opgetreden bij het uitloggen" },
      { status: 500 }
    )
  }
}
