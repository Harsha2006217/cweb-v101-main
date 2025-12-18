import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ArrowRight, Building2, GraduationCap } from "lucide-react"

export function CTASection() {
  return (
    <section className="py-16 md:py-20 px-4 bg-linear-to-br from-purple-900 to-pink-900 text-white relative overflow-hidden">
      <div className="absolute top-0 left-0 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />

      <div className="max-w-6xl mx-auto relative z-10">
        <h2 className="text-4xl md:text-6xl font-black text-center mb-4">Klaar om te starten?</h2>
        <p className="text-xl md:text-2xl text-center mb-12 text-white/90 max-w-2xl mx-auto">
          Meld je aan vóór 1 maart 2026 en wees deel van een unieke culturele ervaring.
        </p>

        <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
          <Card className="bg-white/10 border-2 border-white/20 backdrop-blur-md p-8 hover:border-pink-400 transition-colors">
            <Building2 className="h-12 w-12 mb-4 text-pink-300" />
            <h3 className="text-2xl font-bold mb-3">Culturele Instelling</h3>
            <p className="text-white/80 mb-6">Open je deuren en inspireer de toekomst.</p>
            <Button asChild className="w-full bg-pink-500 hover:bg-pink-600 text-white font-bold">
              <Link href="/instellingen/aanmelden">
                Aanmelden als Instelling
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </Card>

          <Card className="bg-white/10 border-2 border-white/20 backdrop-blur-md p-8 hover:border-yellow-400 transition-colors">
            <GraduationCap className="h-12 w-12 mb-4 text-yellow-300" />
            <h3 className="text-2xl font-bold mb-3">Docent / School</h3>
            <p className="text-white/80 mb-6">Breng je klas op een cultuuravontuur.</p>
            <Button asChild className="w-full bg-yellow-400 hover:bg-yellow-500 text-black font-bold">
              <Link href="/docenten/aanmelden">
                Aanmelden als Docent
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </Card>
        </div>
      </div>
    </section>
  )
}
