"use client"

import { useEffect, useState } from "react"
import { Check, Loader2, Cloud } from "lucide-react"

interface AutoSaveIndicatorProps {
  isSaving: boolean
  lastSaved: Date | null
}

export function AutoSaveIndicator({ isSaving, lastSaved }: AutoSaveIndicatorProps) {
  const [timeAgo, setTimeAgo] = useState("")

  useEffect(() => {
    if (!lastSaved) return

    const updateTimeAgo = () => {
      const seconds = Math.floor((Date.now() - lastSaved.getTime()) / 1000)
      if (seconds < 60) {
        setTimeAgo("zojuist")
      } else if (seconds < 3600) {
        const minutes = Math.floor(seconds / 60)
        setTimeAgo(`${minutes} ${minutes === 1 ? "minuut" : "minuten"} geleden`)
      } else {
        const hours = Math.floor(seconds / 3600)
        setTimeAgo(`${hours} ${hours === 1 ? "uur" : "uur"} geleden`)
      }
    }

    updateTimeAgo()
    const interval = setInterval(updateTimeAgo, 10000)
    return () => clearInterval(interval)
  }, [lastSaved])

  return (
    <div className="flex items-center gap-2 text-sm text-gray-600">
      {isSaving ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
          <span>Opslaan...</span>
        </>
      ) : lastSaved ? (
        <>
          <Check className="h-4 w-4 text-green-500" />
          <span>Opgeslagen {timeAgo}</span>
        </>
      ) : (
        <>
          <Cloud className="h-4 w-4 text-gray-400" />
          <span>Niet opgeslagen</span>
        </>
      )}
    </div>
  )
}
