"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { CheckCircle, Home, Mail, Calendar } from "lucide-react"
import Link from "next/link"

export default function DocentenBevestigingPage() {
  return (
    <div className="min-h-screen bg-linear-to-br from-purple-100 via-purple-50 to-pink-50 py-12 px-4 flex items-center justify-center">
      <Card className="max-w-2xl w-full p-8 border-4 border-purple-400 bg-white text-center">
        <div className="mb-6">
          <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="h-12 w-12 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Aanmelding Ontvangen!</h1>
          <p className="text-gray-600">
            Bedankt voor uw aanmelding voor de Culturele INTROWEEK MBO 2026.
          </p>
        </div>

        <div className="bg-gray-50 rounded-lg p-6 mb-6 text-left space-y-4">
          <div className="flex items-start gap-3">
            <Mail className="h-5 w-5 text-purple-600 mt-0.5 shrink-0" />
            <div>
              <h3 className="font-semibold text-gray-900">Bevestigingsmail</h3>
              <p className="text-sm text-gray-600">
                U ontvangt binnen enkele minuten een bevestigingsmail met een overzicht van uw aanmelding.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Calendar className="h-5 w-5 text-purple-600 mt-0.5 shrink-0" />
            <div>
              <h3 className="font-semibold text-gray-900">Programma</h3>
              <p className="text-sm text-gray-600">
                Het definitieve programma voor uw klas(sen) wordt vanaf <strong>1 juni 2026</strong> per e-mail verzonden.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6 text-left">
          <p className="text-sm text-amber-800">
            <strong>Geen mail ontvangen?</strong> Controleer uw spam/ongewenste e-mail map of neem contact met ons op via het contactformulier.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button asChild variant="outline" size="lg">
            <Link href="/contact">
              <Mail className="mr-2 h-4 w-4" />
              Contact
            </Link>
          </Button>
          <Button asChild size="lg" className="bg-purple-600 hover:bg-purple-700">
            <Link href="/">
              <Home className="mr-2 h-4 w-4" />
              Terug naar home
            </Link>
          </Button>
        </div>
      </Card>
    </div>
  )
}
