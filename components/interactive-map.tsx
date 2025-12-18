"use client"

import { Card } from "@/components/ui/card"
import { MapPin } from "lucide-react"

export function InteractiveMap() {
  return (
    <Card className="overflow-hidden border-4 border-pink-500">
      <div className="aspect-video bg-linear-to-br from-pink-100 to-purple-100 flex items-center justify-center relative">
        <div className="absolute inset-0 flex items-center justify-center">
          <MapPin className="h-16 w-16 text-pink-600 animate-bounce" />
        </div>
        <div className="relative z-10 text-center p-8">
          <h3 className="text-2xl font-bold text-purple-900 mb-2">Amsterdam Centrum</h3>
          <p className="text-gray-700">Culturele INTROWEEK MBO</p>
          <p className="text-sm text-gray-600 mt-2">60+ culturele instellingen door heel Amsterdam</p>
        </div>
      </div>
      <div className="p-4 bg-white">
        <p className="text-sm text-gray-600 text-center">
          Interactieve kaart met alle deelnemende instellingen wordt binnenkort toegevoegd
        </p>
      </div>
    </Card>
  )
}
