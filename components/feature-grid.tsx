import { Card } from "@/components/ui/card"
import { ScrollReveal } from "./scroll-reveal"
import { Sparkles, Users, MapPin, BookOpen, Heart, Trophy, Calendar, Zap } from "lucide-react"

const features = [
  {
    icon: Sparkles,
    title: "Inspirerend Programma",
    description: "Een zorgvuldig samengesteld programma van meer dan 60 culturele instellingen.",
  },
  {
    icon: Users,
    title: "Netwerken",
    description: "Ontmoet mbo-studenten van andere scholen en breidt je netwerk uit.",
  },
  {
    icon: MapPin,
    title: "Ontdek Amsterdam",
    description: "Leer Amsterdam kennen via kunst, cultuur en ontdekking.",
  },
  {
    icon: BookOpen,
    title: "Leer Meer",
    description: "Verdiep je kennis van kunstvormen en culturele tradities.",
  },
  {
    icon: Heart,
    title: "Passie voor Cultuur",
    description: "Ontdek je passie voor kunst en culturele expressie.",
  },
  {
    icon: Trophy,
    title: "Certificaat",
    description: "Ontvang een certificaat van deelname aan de evenement.",
  },
  {
    icon: Calendar,
    title: "Flexibel Schema",
    description: "Kies uit verschillende tijdsloten die bij jou passen.",
  },
  {
    icon: Zap,
    title: "Energieke Sfeer",
    description: "Beleef een week vol energie, creativiteit en plezier.",
  },
]

export function FeatureGrid() {
  return (
    <section className="py-16 md:py-24 px-4 bg-white">
      <div className="max-w-7xl mx-auto">
        <ScrollReveal>
          <h2 className="text-4xl md:text-5xl font-black text-center mb-16 text-purple-900">
            Waarom Culturele INTROWEEK?
          </h2>
        </ScrollReveal>
        <div className="grid md:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <ScrollReveal key={index} className="h-full">
              <Card className="p-6 border-2 border-gray-200 hover:border-pink-500 hover:shadow-xl transition-all h-full">
                <feature.icon className="h-12 w-12 text-pink-500 mb-4" />
                <h3 className="text-lg font-bold mb-2 text-gray-900">{feature.title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{feature.description}</p>
              </Card>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  )
}
