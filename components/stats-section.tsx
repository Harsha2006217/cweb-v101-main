import { AnimatedCounter } from "./animated-counter"
import { Building2, Users, Calendar, Heart } from "lucide-react"

export function StatsSection() {
  return (
    <section className="py-16 md:py-24 px-4 bg-linear-to-r from-purple-600 via-pink-500 to-blue-500 text-white">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-4xl md:text-5xl font-black text-center mb-16">Culturele INTROWEEK in cijfers</h2>

        <div className="grid md:grid-cols-4 gap-8 md:gap-12">
          <div className="text-center space-y-4">
            <Building2 className="h-12 w-12 md:h-16 md:w-16 mx-auto" />
            <AnimatedCounter end={60} suffix="+" />
            <p className="text-xl md:text-2xl font-bold">Culturele Instellingen</p>
          </div>

          <div className="text-center space-y-4">
            <Users className="h-12 w-12 md:h-16 md:w-16 mx-auto" />
            <AnimatedCounter end={2500} suffix="+" />
            <p className="text-xl md:text-2xl font-bold">Deelnemende Studenten</p>
          </div>

          <div className="text-center space-y-4">
            <Calendar className="h-12 w-12 md:h-16 md:w-16 mx-auto" />
            <AnimatedCounter end={5} />
            <p className="text-xl md:text-2xl font-bold">Dagen vol Cultuur</p>
          </div>

          <div className="text-center space-y-4">
            <Heart className="h-12 w-12 md:h-16 md:w-16 mx-auto" />
            <AnimatedCounter end={100} suffix="%" />
            <p className="text-xl md:text-2xl font-bold">Inspiratie & Plezier</p>
          </div>
        </div>
      </div>
    </section>
  )
}
