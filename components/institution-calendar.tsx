"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus, X } from "lucide-react"
import { useState } from "react"

interface InstitutionCalendarProps {
  availability: Record<string, string[]>
  onChange: (availability: Record<string, string[]>) => void
}

const DAYS = [
  { date: "2026-08-31", label: "Maandag 31 aug" },
  { date: "2026-09-01", label: "Dinsdag 1 sept" },
  { date: "2026-09-02", label: "Woensdag 2 sept" },
  { date: "2026-09-03", label: "Donderdag 3 sept" },
  { date: "2026-09-04", label: "Vrijdag 4 sept" },
]

const PRESET_TIME_SLOTS = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00"]

export function InstitutionCalendar({ availability, onChange }: InstitutionCalendarProps) {
  const [customTimes, setCustomTimes] = useState<Record<string, string>>({})

  const toggleSlot = (date: string, time: string) => {
    const daySlots = availability[date] || []
    const newSlots = daySlots.includes(time) ? daySlots.filter((t) => t !== time) : [...daySlots, time].sort()

    onChange({
      ...availability,
      [date]: newSlots,
    })
  }

  const removeSlot = (date: string, time: string) => {
    const daySlots = availability[date] || []
    const newSlots = daySlots.filter((t) => t !== time)

    onChange({
      ...availability,
      [date]: newSlots,
    })
  }

  const addCustomTime = (date: string) => {
    const customTime = customTimes[date]
    if (!customTime) return

    // Validate time format (HH:MM)
    const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/
    if (!timeRegex.test(customTime)) {
      alert("Voer een geldige tijd in (bijv. 09:45 of 14:30)")
      return
    }

    const daySlots = availability[date] || []
    if (daySlots.includes(customTime)) {
      alert("Deze tijd is al toegevoegd")
      return
    }

    const newSlots = [...daySlots, customTime].sort()
    onChange({
      ...availability,
      [date]: newSlots,
    })

    // Clear the input
    setCustomTimes((prev) => ({ ...prev, [date]: "" }))
  }

  const toggleAllDay = (date: string) => {
    const daySlots = availability[date] || []
    const allSelected = PRESET_TIME_SLOTS.every((time) => daySlots.includes(time))

    onChange({
      ...availability,
      [date]: allSelected ? [] : [...PRESET_TIME_SLOTS],
    })
  }

  return (
    <Card className="p-6 bg-white border-2 border-purple-200">
      <div className="space-y-6">
        {DAYS.map((day) => {
          const daySlots = availability[day.date] || []
          const allPresetSelected = PRESET_TIME_SLOTS.every((time) => daySlots.includes(time))

          return (
            <div key={day.date} className="space-y-3 pb-6 border-b last:border-b-0 last:pb-0">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-lg text-purple-900">{day.label}</h3>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => toggleAllDay(day.date)}
                  className="text-xs"
                >
                  {allPresetSelected ? "Deselecteer alles" : "Selecteer alles"}
                </Button>
              </div>

              {/* Preset time slots */}
              <div>
                <p className="text-sm text-gray-600 mb-2">Standaard tijdsloten:</p>
                <div className="grid grid-cols-4 md:grid-cols-8 gap-2">
                  {PRESET_TIME_SLOTS.map((time) => {
                    const isSelected = daySlots.includes(time)
                    return (
                      <button
                        key={time}
                        type="button"
                        onClick={() => toggleSlot(day.date, time)}
                        className={`px-3 py-2 text-sm font-medium rounded-lg border-2 transition-all ${
                          isSelected
                            ? "bg-pink-500 text-white border-pink-500 shadow-md"
                            : "bg-white text-gray-700 border-gray-300 hover:border-pink-400 hover:bg-pink-50"
                        }`}
                      >
                        {time}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="bg-purple-50 p-4 rounded-lg">
                <Label htmlFor={`custom-time-${day.date}`} className="text-sm font-semibold text-purple-900 mb-2 block">
                  Eigen tijdstip toevoegen:
                </Label>
                <div className="flex gap-2">
                  <Input
                    id={`custom-time-${day.date}`}
                    type="time"
                    value={customTimes[day.date] || ""}
                    onChange={(e) => setCustomTimes((prev) => ({ ...prev, [day.date]: e.target.value }))}
                    placeholder="09:45"
                    className="flex-1 border-2 border-purple-300 focus:border-pink-500"
                  />
                  <Button
                    type="button"
                    onClick={() => addCustomTime(day.date)}
                    className="bg-pink-500 hover:bg-pink-600 text-white"
                    size="sm"
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Toevoegen
                  </Button>
                </div>
                <p className="text-xs text-gray-600 mt-2">
                  Voer een eigen starttijd in (bijv. 09:45, 13:30) en klik op Toevoegen
                </p>
              </div>

              {daySlots.length > 0 && (
                <div>
                  <p className="text-sm font-semibold text-purple-900 mb-2">
                    Geselecteerde tijdsloten ({daySlots.length}):
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {daySlots.map((time) => (
                      <div
                        key={time}
                        className="inline-flex items-center gap-2 bg-pink-100 text-pink-800 px-3 py-1 rounded-full text-sm font-medium border border-pink-300"
                      >
                        <span>{time}</span>
                        <button
                          type="button"
                          onClick={() => removeSlot(day.date, time)}
                          className="hover:bg-pink-200 rounded-full p-0.5 transition-colors"
                          aria-label={`Verwijder ${time}`}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>

      <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <p className="text-sm text-blue-900">
          <strong>Let op:</strong> Selecteer de standaard tijdsloten of voeg eigen tijden toe. U kunt meerdere
          tijdsloten per dag selecteren. Programma's duren 60-90 minuten.
        </p>
      </div>
    </Card>
  )
}
