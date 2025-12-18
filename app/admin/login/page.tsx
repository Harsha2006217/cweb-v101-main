"use client"

import type React from "react"

import { useState, useEffect, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Shield, Loader2, Mail, CheckCircle, AlertCircle } from "lucide-react"

function AdminLoginContent() {
  const [email, setEmail] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()

  // Check for error in URL (from failed magic link verification)
  useEffect(() => {
    const errorParam = searchParams.get("error")
    if (errorParam) {
      setError(decodeURIComponent(errorParam))
    }
  }, [searchParams])

  const handleSendMagicLink = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    setSuccess(null)

    try {
      const response = await fetch("/api/admin/auth/send-magic-link", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Er is een fout opgetreden")
      }

      setSuccess("Magic link is verzonden! Controleer je e-mail en klik op de link om in te loggen.")
      setEmail("")
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "Er is een fout opgetreden")
    } finally {
      setIsLoading(false)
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
                <CardTitle className="text-2xl font-black">Admin Login</CardTitle>
                <CardDescription className="text-white/90">Toegang voor beheerders</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            {success ? (
              <div className="text-center py-6">
                <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  E-mail verzonden!
                </h3>
                <p className="text-gray-600 mb-6">
                  {success}
                </p>
                <Button
                  variant="outline"
                  onClick={() => setSuccess(null)}
                  className="border-pink-300 text-pink-600 hover:bg-pink-50"
                >
                  Opnieuw proberen
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSendMagicLink}>
                <div className="flex flex-col gap-4">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-2">
                    <div className="flex items-start gap-3">
                      <Mail className="h-5 w-5 text-blue-600 mt-0.5" />
                      <div>
                        <p className="text-sm text-blue-800 font-medium">
                          Inloggen met Magic Link
                        </p>
                        <p className="text-sm text-blue-600 mt-1">
                          Vul je e-mailadres in en we sturen je een link waarmee je direct kunt inloggen. Geen wachtwoord nodig!
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="email" className="font-semibold">
                      E-mailadres
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="admin@rocva.nl"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="h-12"
                    />
                  </div>

                  {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm flex items-start gap-2">
                      <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                      <span>{error}</span>
                    </div>
                  )}

                  <Button
                    type="submit"
                    className="w-full h-12 bg-pink-500 hover:bg-pink-600 text-white font-bold shadow-lg"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Bezig met verzenden...
                      </>
                    ) : (
                      <>
                        <Mail className="mr-2 h-4 w-4" />
                        Stuur Magic Link
                      </>
                    )}
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>

        <p className="text-center text-sm text-gray-500 mt-6">
          Geen account? Vraag een superadmin om je uit te nodigen.
        </p>
      </div>
    </div>
  )
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="h-8 w-8 animate-spin text-pink-500" />
        </div>
      }
    >
      <AdminLoginContent />
    </Suspense>
  )
}
