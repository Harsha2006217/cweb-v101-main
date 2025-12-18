"use client"

import { useEffect, useState, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Shield, Loader2, CheckCircle, XCircle } from "lucide-react"
import Link from "next/link"

function VerifyMagicLinkContent() {
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading")
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    const token = searchParams.get("token")

    if (!token) {
      setStatus("error")
      setError("Geen token gevonden in de URL")
      return
    }

    // Verify the magic link
    const verifyToken = async () => {
      try {
        const response = await fetch("/api/admin/auth/verify-magic-link", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ token }),
        })

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.error || "Verificatie mislukt")
        }

        setStatus("success")
        
        // Redirect to admin dashboard after a short delay
        setTimeout(() => {
          router.push("/admin")
        }, 1500)
      } catch (error: unknown) {
        setStatus("error")
        setError(error instanceof Error ? error.message : "Er is een fout opgetreden")
      }
    }

    verifyToken()
  }, [searchParams, router])

  return (
    <div className="flex min-h-screen w-full items-center justify-center p-6 bg-linear-to-br from-pink-50 via-purple-50 to-blue-50">
      <div className="w-full max-w-md">
        <Card className="border-4 border-pink-500 shadow-xl">
          <CardHeader className="bg-linear-to-r from-pink-500 to-purple-600 text-white">
            <div className="flex items-center gap-2">
              <Shield className="h-6 w-6" />
              <div>
                <CardTitle className="text-2xl font-black">Magic Link</CardTitle>
                <CardDescription className="text-white/90">Verificatie</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <div className="text-center py-6">
              {status === "loading" && (
                <>
                  <div className="mx-auto w-16 h-16 bg-pink-100 rounded-full flex items-center justify-center mb-4">
                    <Loader2 className="h-8 w-8 text-pink-600 animate-spin" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Magic link wordt geverifieerd...
                  </h3>
                  <p className="text-gray-600">
                    Even geduld alsjeblieft.
                  </p>
                </>
              )}

              {status === "success" && (
                <>
                  <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                    <CheckCircle className="h-8 w-8 text-green-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Succesvol ingelogd!
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Je wordt doorgestuurd naar het admin panel...
                  </p>
                  <Loader2 className="h-5 w-5 text-pink-600 animate-spin mx-auto" />
                </>
              )}

              {status === "error" && (
                <>
                  <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                    <XCircle className="h-8 w-8 text-red-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Verificatie mislukt
                  </h3>
                  <p className="text-gray-600 mb-6">
                    {error}
                  </p>
                  <Button asChild className="bg-pink-500 hover:bg-pink-600">
                    <Link href="/admin/login">
                      Terug naar login
                    </Link>
                  </Button>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default function VerifyMagicLinkPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="h-8 w-8 animate-spin text-pink-500" />
        </div>
      }
    >
      <VerifyMagicLinkContent />
    </Suspense>
  )
}
