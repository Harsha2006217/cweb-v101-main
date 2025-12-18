"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight, Quote } from "lucide-react"

interface Testimonial {
  name: string
  role: string
  institution: string
  quote: string
}

const testimonials: Testimonial[] = [
  {
    name: "Sarah de Vries",
    role: "Docent",
    institution: "ROC van Amsterdam",
    quote:
      "De Culturele INTROWEEK was een geweldige manier om mijn studenten kennis te laten maken met Amsterdam. Ze waren enthousiast en gemotiveerd!",
  },
  {
    name: "Ahmed Hassan",
    role: "Student",
    institution: "Mediacollege Amsterdam",
    quote:
      "Ik had nog nooit van sommige musea gehoord. Nu wil ik er vaker naartoe! Het was echt inspirerend en ik heb nieuwe vrienden gemaakt.",
  },
  {
    name: "Lisa Jansen",
    role: "Coördinator",
    institution: "Van Gogh Museum",
    quote:
      "Het is fantastisch om jonge mensen te verwelkomen en hun passie voor kunst te zien groeien. De energie die ze meebrengen is aanstekelijk.",
  },
  {
    name: "Marcus Bakker",
    role: "Student",
    institution: "Hout en Meubileringscollege",
    quote:
      "Ik dacht dat musea saai waren, maar dit was echt gaaf! De workshops waren hands-on en we leerden veel over Amsterdam.",
  },
  {
    name: "Fatima El Amrani",
    role: "Docent",
    institution: "ROC van Amsterdam",
    quote:
      "Perfect georganiseerd! Mijn klas heeft zoveel geleerd en het was een mooie start van het schooljaar. Volgend jaar doen we weer mee!",
  },
]

export function TestimonialsSection() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isAutoPlaying, setIsAutoPlaying] = useState(true)

  useEffect(() => {
    if (!isAutoPlaying) return

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % testimonials.length)
    }, 5000)

    return () => clearInterval(interval)
  }, [isAutoPlaying])

  const goToPrevious = () => {
    setIsAutoPlaying(false)
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length)
  }

  const goToNext = () => {
    setIsAutoPlaying(false)
    setCurrentIndex((prev) => (prev + 1) % testimonials.length)
  }

  const current = testimonials[currentIndex]

  return (
    <section className="py-16 md:py-24 px-4 bg-linear-to-br from-purple-50 via-pink-50 to-blue-50">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-4xl md:text-5xl font-black text-center mb-12 text-purple-900">Wat zeggen deelnemers?</h2>

        <Card className="p-8 md:p-12 border-4 border-pink-500 bg-white shadow-xl relative">
          <Quote className="h-16 w-16 text-pink-200 absolute top-4 left-4" />

          <div className="relative z-10 text-center space-y-6">
            <p className="text-xl md:text-2xl text-gray-800 leading-relaxed italic font-medium">"{current.quote}"</p>

            <div>
              <p className="text-lg font-bold text-purple-900">{current.name}</p>
              <p className="text-gray-600">
                {current.role} - {current.institution}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-4 mt-8">
            <Button
              variant="outline"
              size="icon"
              onClick={goToPrevious}
              className="border-2 border-pink-500 hover:bg-pink-50 bg-transparent"
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>

            <div className="flex gap-2">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setIsAutoPlaying(false)
                    setCurrentIndex(index)
                  }}
                  className={`h-2 rounded-full transition-all ${
                    index === currentIndex ? "w-8 bg-pink-500" : "w-2 bg-gray-300"
                  }`}
                  aria-label={`Go to testimonial ${index + 1}`}
                />
              ))}
            </div>

            <Button
              variant="outline"
              size="icon"
              onClick={goToNext}
              className="border-2 border-pink-500 hover:bg-pink-50 bg-transparent"
            >
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>
        </Card>
      </div>
    </section>
  )
}
