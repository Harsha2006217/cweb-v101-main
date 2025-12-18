"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Heart } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface FavoritesSystemProps {
  institutionId: string
  institutionName: string
}

export function FavoritesSystem({ institutionId, institutionName }: FavoritesSystemProps) {
  const [isFavorite, setIsFavorite] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    const favorites = JSON.parse(localStorage.getItem("favorites") || "[]")
    setIsFavorite(favorites.includes(institutionId))
  }, [institutionId])

  const toggleFavorite = () => {
    const favorites = JSON.parse(localStorage.getItem("favorites") || "[]")

    if (isFavorite) {
      const newFavorites = favorites.filter((id: string) => id !== institutionId)
      localStorage.setItem("favorites", JSON.stringify(newFavorites))
      setIsFavorite(false)
      toast({
        title: "Verwijderd uit favorieten",
        description: `${institutionName} is verwijderd uit je favorieten`,
      })
    } else {
      favorites.push(institutionId)
      localStorage.setItem("favorites", JSON.stringify(favorites))
      setIsFavorite(true)
      toast({
        title: "Toegevoegd aan favorieten",
        description: `${institutionName} is toegevoegd aan je favorieten`,
      })
    }
  }

  return (
    <Button
      onClick={toggleFavorite}
      variant="ghost"
      size="icon"
      className={`transition-all ${isFavorite ? "text-pink-500 hover:text-pink-600" : "text-gray-400 hover:text-pink-500"}`}
    >
      <Heart className={`h-5 w-5 ${isFavorite ? "fill-current" : ""}`} />
    </Button>
  )
}
