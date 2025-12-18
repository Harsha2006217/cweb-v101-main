"use client"

import type React from "react"

import { Suspense, useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Shield, Loader2, CheckCircle, XCircle, User } from "lucide-react"
import Link from "next/link"

function AcceptInviteContent() {
  const [status, setStatus] = useState<"loading" | "form" | "success" | "error">("loading")
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [inviteData, setInviteData] = useState<{
    email: string
    firstName: string
    lastName: string
  } | null>(null)
  const [formData, setFormData] = useState({
    dateOfBirth: "",
    college: "",
  })
  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    const token = searchParams.get("token")

    if (!token) {
      setStatus("error")
      setError("Geen token gevonden in de URL")
      return
    }

    // Check if invitation is valid
    const checkInvitation = async () => {
      try {
        const response = await fetch(`/api/admin/auth/accept-invite?token=${token}`)
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.error || "Ongeldige uitnodiging")
        }

        setInviteData({
          email: data.email,
          firstName: data.firstName,
          lastName: data.lastName,
        })
        setStatus("form")
      } catch (error: unknown) {
        setStatus("error")
        setError(error instanceof Error ? error.message : "Er is een fout opgetreden")
      }
    }

    checkInvitation()
  }, [searchParams])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError(null)

    const token = searchParams.get("token")
    if (!token) {
      setError("Geen token gevonden")
      setIsSubmitting(false)
      return
    }

    try {
      const response = await fetch("/api/admin/auth/accept-invite", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          token,
          dateOfBirth: formData.dateOfBirth || null,
          college: formData.college || null,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Kon uitnodiging niet accepteren")
      }

      setStatus("success")
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "Er is een fout opgetreden")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center p-6 bg-linear-to-br from-pink-50 via-purple-50 to-blue-50">
      <div className="w-full max-w-md">
        <Card className="border-4 border-pink-500 shadow-xl">
          <CardHeader className="bg-linear-to-r from-pink-500 to-purple-600 text-white">
            <div className="flex items-center gap-2">
              <Shield className="h-6 w-6" />
              <div>
                <CardTitle className="text-2xl font-black">Uitnodiging Accepteren</CardTitle>
                <CardDescription className="text-white/90">Word een Admin</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            {status === "loading" && (
              <div className="text-center py-6">
                <div className="mx-auto w-16 h-16 bg-pink-100 rounded-full flex items-center justify-center mb-4">
                  <Loader2 className="h-8 w-8 text-pink-600 animate-spin" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Uitnodiging laden...
                </h3>
              </div>
            )}

            {status === "form" && inviteData && (
              <form onSubmit={handleSubmit}>
                <div className="flex flex-col gap-4">
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-2">
                    <div className="flex items-start gap-3">
                      <User className="h-5 w-5 text-green-600 mt-0.5" />
                      <div>
                        <p className="text-sm text-green-800 font-medium">
                          Welkom, {inviteData.firstName}!
                        </p>
                        <p className="text-sm text-green-600 mt-1">
                          Je account ({inviteData.email}) is klaar om geactiveerd te worden.
                          Vul optioneel extra gegevens in.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="dateOfBirth" className="font-semibold">
                      Geboortedatum <span className="text-gray-400 font-normal">(optioneel)</span>
                    </Label>
                    <Input
                      id="dateOfBirth"
                      type="date"
                      value={formData.dateOfBirth}
                      onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                      className="h-12"
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="college" className="font-semibold">
                      College/Instelling <span className="text-gray-400 font-normal">(optioneel)</span>
                    </Label>
                    <Input
                      id="college"
                      type="text"
                      placeholder="bijv. ROC van Amsterdam"
                      value={formData.college}
                      onChange={(e) => setFormData({ ...formData, college: e.target.value })}
                      className="h-12"
                    />
                  </div>

                  {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                      {error}
                    </div>
                  )}

                  <Button
                    type="submit"
                    className="w-full h-12 bg-pink-500 hover:bg-pink-600 text-white font-bold shadow-lg"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Bezig met activeren...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="mr-2 h-4 w-4" />
                        Account Activeren
                      </>
                    )}
                  </Button>
                </div>
              </form>
            )}

            {status === "success" && (
              <div className="text-center py-6">
                <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Account geactiveerd!
                </h3>
                <p className="text-gray-600 mb-6">
                  Je account is nu actief. Je kunt nu inloggen met een magic link.
                </p>
                <Button asChild className="bg-pink-500 hover:bg-pink-600">
                  <Link href="/admin/login">
                    Naar Login
                  </Link>
                </Button>
              </div>
            )}

            {status === "error" && (
              <div className="text-center py-6">
                <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                  <XCircle className="h-8 w-8 text-red-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Fout bij laden
                </h3>
                <p className="text-gray-600 mb-6">
                  {error}
                </p>
                <Button asChild className="bg-pink-500 hover:bg-pink-600">
                  <Link href="/admin/login">
                    Naar Login
                  </Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function AcceptInviteLoading() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center p-6 bg-linear-to-br from-pink-50 via-purple-50 to-blue-50">
      <div className="w-full max-w-md">
        <Card className="border-4 border-pink-500 shadow-xl">
          <CardHeader className="bg-linear-to-r from-pink-500 to-purple-600 text-white">
            <div className="flex items-center gap-2">
              <Shield className="h-6 w-6" />
              <div>
                <CardTitle className="text-2xl font-black">Uitnodiging Accepteren</CardTitle>
                <CardDescription className="text-white/90">Word een Admin</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <div className="text-center py-6">
              <div className="mx-auto w-16 h-16 bg-pink-100 rounded-full flex items-center justify-center mb-4">
                <Loader2 className="h-8 w-8 text-pink-600 animate-spin" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Laden...
              </h3>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default function AcceptInvitePage() {
  return (
    <Suspense fallback={<AcceptInviteLoading />}>
      <AcceptInviteContent />
    </Suspense>
  )
}
