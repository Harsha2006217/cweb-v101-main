"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Shield, ArrowRight, UserPlus } from "lucide-react"
import Link from "next/link"

/**
 * Registration is no longer available via self-signup.
 * New admins must be invited by a superadmin.
 */
export default function AdminRegisterPage() {
  const router = useRouter()

  useEffect(() => {
    // Redirect to login after 5 seconds
    const timer = setTimeout(() => {
      router.push("/admin/login")
    }, 5000)

    return () => clearTimeout(timer)
  }, [router])

  return (
    <div className="flex min-h-screen w-full items-center justify-center p-6 bg-linear-to-br from-pink-50 via-purple-50 to-blue-50">
      <div className="w-full max-w-md">
        <Card className="border-4 border-pink-500 shadow-xl">
          <CardHeader className="bg-linear-to-r from-pink-500 to-purple-600 text-white">
            <div className="flex items-center gap-2">
              <Shield className="h-6 w-6" />
              <div>
                <CardTitle className="text-2xl font-black">Registratie</CardTitle>
                <CardDescription className="text-white/90">Niet meer beschikbaar</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <div className="text-center py-6">
              <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                <UserPlus className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Registratie via uitnodiging
              </h3>
              <p className="text-gray-600 mb-6">
                Zelfregistratie is niet meer mogelijk. Vraag een superadmin om je uit te nodigen als nieuwe admin. Je ontvangt dan een e-mail met een uitnodigingslink.
              </p>
              <Button asChild className="bg-pink-500 hover:bg-pink-600">
                <Link href="/admin/login">
                  <ArrowRight className="mr-2 h-4 w-4" />
                  Naar Login
                </Link>
              </Button>
              <p className="text-sm text-gray-400 mt-4">
                Je wordt automatisch doorgestuurd...
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
