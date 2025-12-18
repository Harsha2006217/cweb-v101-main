"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Search, Filter, X, MapPin, Clock, Users } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface AdvancedSearchProps {
  onSearch: (filters: SearchFilters) => void
}

export interface SearchFilters {
  query: string
  location: string
  duration: string
  capacity: string
  category: string
}

export function AdvancedSearch({ onSearch }: AdvancedSearchProps) {
  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters] = useState<SearchFilters>({
    query: "",
    location: "all",
    duration: "all",
    capacity: "all",
    category: "all",
  })

  const handleFilterChange = (key: keyof SearchFilters, value: string) => {
    const newFilters = { ...filters, [key]: value }
    setFilters(newFilters)
    onSearch(newFilters)
  }

  const clearFilters = () => {
    const emptyFilters: SearchFilters = {
      query: "",
      location: "all",
      duration: "all",
      capacity: "all",
      category: "all",
    }
    setFilters(emptyFilters)
    onSearch(emptyFilters)
  }

  const hasActiveFilters = Object.values(filters).some((v) => v !== "all")

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <Input
            placeholder="Zoek een culturele instelling..."
            value={filters.query}
            onChange={(e) => handleFilterChange("query", e.target.value)}
            className="pl-12 h-14 text-lg bg-white shadow-md"
          />
        </div>
        <Button
          onClick={() => setShowFilters(!showFilters)}
          variant={showFilters ? "default" : "outline"}
          size="lg"
          className="h-14 px-6"
        >
          <Filter className="mr-2 h-5 w-5" />
          Filters
        </Button>
      </div>

      {showFilters && (
        <Card className="p-6 bg-white shadow-lg animate-in slide-in-from-top-2">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                Locatie
              </label>
              <Select value={filters.location} onValueChange={(v) => handleFilterChange("location", v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Alle locaties" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Alle locaties</SelectItem>
                  <SelectItem value="centrum">Centrum</SelectItem>
                  <SelectItem value="noord">Noord</SelectItem>
                  <SelectItem value="oost">Oost</SelectItem>
                  <SelectItem value="west">West</SelectItem>
                  <SelectItem value="zuid">Zuid</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Duur
              </label>
              <Select value={filters.duration} onValueChange={(v) => handleFilterChange("duration", v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Alle duren" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Alle duren</SelectItem>
                  <SelectItem value="60">60 minuten</SelectItem>
                  <SelectItem value="75">75 minuten</SelectItem>
                  <SelectItem value="90">90 minuten</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 flex items-center gap-2">
                <Users className="h-4 w-4" />
                Capaciteit
              </label>
              <Select value={filters.capacity} onValueChange={(v) => handleFilterChange("capacity", v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Alle capaciteiten" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Alle capaciteiten</SelectItem>
                  <SelectItem value="small">1-2 klassen</SelectItem>
                  <SelectItem value="medium">3-4 klassen</SelectItem>
                  <SelectItem value="large">5+ klassen</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Categorie</label>
              <Select value={filters.category} onValueChange={(v) => handleFilterChange("category", v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Alle categorieën" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Alle categorieën</SelectItem>
                  <SelectItem value="museum">Museum</SelectItem>
                  <SelectItem value="theater">Theater</SelectItem>
                  <SelectItem value="music">Muziek</SelectItem>
                  <SelectItem value="art">Kunst</SelectItem>
                  <SelectItem value="science">Wetenschap</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {hasActiveFilters && (
            <div className="mt-4 pt-4 border-t flex justify-between items-center">
              <span className="text-sm text-gray-600">
                {Object.values(filters).filter((v) => v !== "all").length} actieve filter(s)
              </span>
              <Button onClick={clearFilters} variant="ghost" size="sm">
                <X className="mr-2 h-4 w-4" />
                Wis alle filters
              </Button>
            </div>
          )}
        </Card>
      )}
    </div>
  )
}
