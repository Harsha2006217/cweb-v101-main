"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { X, MapPin, Clock, Users, ExternalLink } from "lucide-react"

interface Institution {
  id: string
  name: string
  logo: string
  address: string
  description: string
  capacity: string
  duration: string
  website: string
}

interface ComparisonToolProps {
  institutions: Institution[]
}

export function ComparisonTool({ institutions }: ComparisonToolProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [showComparison, setShowComparison] = useState(false)

  const toggleSelection = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((i) => i !== id))
    } else if (selectedIds.length < 3) {
      setSelectedIds([...selectedIds, id])
    }
  }

  const selectedInstitutions = institutions.filter((i) => selectedIds.includes(i.id))

  return (
    <>
      <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 z-40">
        {selectedIds.length > 0 && (
          <Card className="p-4 shadow-2xl bg-white animate-in slide-in-from-bottom-4">
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium">
                {selectedIds.length} instelling{selectedIds.length > 1 ? "en" : ""} geselecteerd
              </span>
              {selectedIds.length >= 2 && (
                <Button onClick={() => setShowComparison(true)} size="sm" className="bg-pink-500 hover:bg-pink-600">
                  Vergelijk
                </Button>
              )}
              <Button onClick={() => setSelectedIds([])} variant="ghost" size="sm">
                <X className="h-4 w-4" />
              </Button>
            </div>
          </Card>
        )}
      </div>

      <Dialog open={showComparison} onOpenChange={setShowComparison}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl">Vergelijk Instellingen</DialogTitle>
          </DialogHeader>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {selectedInstitutions.map((inst) => (
              <Card key={inst.id} className="p-6">
                <div className="aspect-video bg-gray-100 flex items-center justify-center p-4 rounded-lg mb-4">
                  <img
                    src={inst.logo || "/placeholder.svg"}
                    alt={inst.name}
                    className="max-w-full max-h-full object-contain"
                  />
                </div>
                <h3 className="font-bold text-lg mb-3">{inst.name}</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex items-start gap-2">
                    <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0 text-gray-500" />
                    <span className="text-gray-700">{inst.address}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-gray-500" />
                    <span className="text-gray-700">{inst.capacity}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-gray-500" />
                    <span className="text-gray-700">{inst.duration}</span>
                  </div>
                </div>
                <Button asChild className="w-full mt-4 bg-orange-600 hover:bg-orange-700" size="sm">
                  <a href={inst.website} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="mr-2 h-4 w-4" />
                    Website
                  </a>
                </Button>
              </Card>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
