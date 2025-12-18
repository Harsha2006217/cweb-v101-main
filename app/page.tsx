import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Calendar, Building2, GraduationCap, ArrowRight } from "lucide-react";
import { SensesCarousel } from "@/components/senses-carousel";
import { InstagramEmbed } from "@/components/instagram-embed";
import Footer from "@/components/footer";
import { AnimatedStatsCard } from "@/components/animated-stats-card";
import { Star } from "lucide-react";

/**
 * Home Page Component - Culturele INTROWEEK MBO 2026
 *
 * Dit is de hoofdpagina van de Culturele INTROWEEK MBO website.
 * De pagina bevat alle essentiële informatie over het evenement en
 * biedt directe toegang tot aanmeldingsformulieren voor instellingen en docenten.
 *
 * Secties:
 * - Hero: Hoofdbanner met belangrijkste informatie
 * - Zintuigen: Visuele representatie van de 5 zintuigen
 * - Features: Belangrijkste kenmerken van het evenement
 * - Video: Introductievideo over culturele instellingen
 * - Hoe werkt het: Uitleg voor instellingen, docenten en programma
 * - Testimonials: Ervaringen van eerdere deelnemers
 * - Newsletter: Aanmelding voor updates
 * - Partners: Organisatie en samenwerkingspartners
 *
 * @returns {JSX.Element} De complete homepage
 */

const partners = [
  {
    name: "ROC van Amsterdam en Flevoland",
    url: "https://www.rocva.nl",
    logo: "/images/rocvfa-logo.png",
  },
  {
    name: "Mediacollege Amsterdam",
    url: "https://www.ma-web.nl",
    logo: "/images/mca-logo.png",
  },
  {
    name: "Hout en Meubileringscollege",
    url: "https://hmcollege.nl/",
    logo: "/images/hmc-logo.svg",
  },
  {
    name: "Stichting Museumnacht Amsterdam",
    url: "https://museumnacht.amsterdam/",
    logo: "/images/mna-logo.svg",
  },
  {
    name: "Museum Vereniging",
    url: "https://www.museumvereniging.nl",
    logo: "/images/mv-logo.svg",
  },
  { name: "GVB", url: "https://www.gvb.nl", logo: "/images/gvb-logo.svg" },
  {
    name: "MOCCA Expertisecentrum",
    url: "https://www.mocca-amsterdam.nl",
    logo: "/images/mec-logo.png",
  },
  { name: "CJP", url: "https://www.cjp.nl", logo: "/images/cjp-logo.svg" },
];

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section - Hoofdbanner met belangrijkste informatie */}
      <section className="relative overflow-hidden bg-linear-to-br from-purple-50 via-pink-50 to-blue-50">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 py-8 sm:py-12 md:pb-20 md:pt-8">
          <div className="grid md:grid-cols-2 gap-6 sm:gap-8 md:gap-12 items-center">
            <div className="space-y-4 sm:space-y-6 md:space-y-8 animate-fadeInUp">
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black leading-tight">
                <span className="text-black-900">Culturele</span>
                <br />
                <span className="text-black-900">INTROWEEK</span>
                <br />
                <span className="text-black-900">MBO</span>
              </h1>

              <div className="inline-block px-4 sm:px-6 py-2 sm:py-3 bg-purple-600 text-white rounded-full text-xs sm:text-sm font-bold shadow-xl animate-scaleIn">
                31 AUGUSTUS - 4 SEPTEMBER 2026
              </div>

              <p className="text-sm sm:text-base md:text-lg text-gray-800 font-medium leading-relaxed">
                Hoe en waar kun je het nieuwe collegejaar beter beginnen dan in
                inspirerend Amsterdam? In week 36 van 31 augustus t/m 4
                september 2026 opent de cultuursector in Amsterdam haar deuren
                voor alle mbo-studenten in Amsterdam.
              </p>

              <p className="text-sm sm:text-base text-gray-700 leading-relaxed">
                Ook deze derde editie van de Culturele INTROWEEK MBO brengt
                mbo-studenten in contact met de stad door middel van kunst en
                cultuur. Studenten leren elkaar beter kennen, ontdekken
                Amsterdam en maken kennis met het brede culturele aanbod van de
                stad.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-2 sm:pt-4">
                <Button
                  asChild
                  size="lg"
                  className="bg-pink-500 hover:bg-pink-600 text-white font-bold text-sm sm:text-base h-12 sm:h-14 px-6 sm:px-8 shadow-lg group transition-all hover:shadow-xl hover:-translate-y-1"
                >
                  <Link href="/instellingen/aanmelden">
                    <Building2 className="mr-2 h-5 w-5" />
                    Aanmelden als Instelling
                    <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-0.5 transition" />
                  </Link>
                </Button>

                <Button
                  asChild
                  size="lg"
                  className="bg-yellow-400 hover:bg-yellow-500 text-black font-bold text-base group h-14 px-8 shadow-lg transition-all hover:shadow-xl hover:-translate-y-1"
                >
                  <Link href="/docenten/aanmelden">
                    <GraduationCap className="mr-2 h-5 w-5" />
                    Aanmelden als Docent
                    <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-0.5 transition" />
                  </Link>
                </Button>
              </div>
            </div>

            <div className="relative animate-slideInRight mt-6 md:mt-0">
              <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl border-2 sm:border-4 border-white hover:shadow-3xl transition-all duration-500">
                <Image
                  fetchPriority="high"
                  src="images/hero-banner.jpg"
                  alt="Culturele INTROWEEK MBO - Prikkels je zintuigen"
                  width={800}
                  height={450}
                  className="w-full h-auto object-cover"
                  priority
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Zintuigen Section - Infinite scrolling with image cycling */}
      <section className="py-3 sm:py-4 bg-purple-100">
        <h2 className="flex text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black my-4 sm:my-6 text-purple-900 justify-center px-3 text-center">
          Prikkel je zintuigen
        </h2>
        <SensesCarousel />
        <h2 className="flex text-4xl md:text-5xl font-black my-6 text-purple-900 justify-center">
          Cultuur begint waar je het voelt
        </h2>
      </section>

      {/* Video Section */}
      <section className="py-8 sm:py-12 md:py-16 lg:py-24 px-3 sm:px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black mb-4 sm:mb-6 text-purple-900">
              Culturele INTROWEEK MBO
            </h2>
            <p className="text-sm sm:text-base md:text-lg lg:text-xl text-gray-700 max-w-3xl mx-auto leading-relaxed px-3">
              Ontdek wat je kunt verwachten tijdens je eerste bezoek aan een
              culturele instelling in Amsterdam
            </p>
          </div>

          <Card className="overflow-hidden border-2 sm:border-4 border-pink-500 shadow-2xl">
            <div className="aspect-video">
              <iframe
                width="100%"
                height="100%"
                src="https://www.youtube.com/embed/pNj8QdObrtI"
                title="Je eerste bezoek aan een culturele instelling"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                loading="lazy"
                className="w-full h-full"
              />
            </div>
          </Card>

          <div className="text-center mt-8">
            <Button
              asChild
              variant="outline"
              size="lg"
              className="font-bold bg-transparent border-2 border-pink-500 text-pink-600 transition hover:bg-pink-500 hover:text-white delay-25 hover:scale-105"
            >
              <Link href="/bronnen">Bekijk meer video's en bronnen</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-8 sm:py-12 md:py-16 lg:py-20 px-3 sm:px-4 bg-linear-to-br from-pink-50 via-purple-50 to-blue-50">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-center mb-8 sm:mb-12 md:mb-16 text-gray-900">
            Hoe werkt het?
          </h2>
          <div className="grid md:grid-cols-3 gap-4 sm:gap-6 md:gap-8 lg:gap-10">
            <Link href="/instellingen/aanmelden">
              <Card className="min-h-full p-6 sm:p-8 md:p-10 justify-between border-2 sm:border-4 border-pink-500 hover:shadow-2xl transition-all hover:-translate-y-2 bg-white">
                <div className="h-14 w-14 sm:h-16 sm:w-16 md:h-20 md:w-20 bg-pink-500 rounded-2xl flex items-center justify-center mb-4 sm:mb-6 shadow-lg">
                  <Building2 className="h-8 w-8 md:h-10 md:w-10 text-white" />
                </div>
                <h3 className="text-lg sm:text-xl md:text-2xl font-black mb-2 sm:mb-3 text-pink-500">
                  Culturele Instellingen
                </h3>
                <p className="text-gray-700 mb-6 text-base leading-relaxed">
                  Meld je instelling aan en open je deuren voor de toekomst van
                  Amsterdam. Ontvang studenten en laat ze kennismaken met jouw
                  culturele aanbod.
                </p>
                <Button
                  asChild
                  className="bg-pink-500 text-white px-4 py-2 rounded-lg font-bold inline-block text-sm hover:bg-pink-600 hover:scale-105 transition"
                >
                  <span>Deadline: 1 maart 2026</span>
                </Button>
              </Card>
            </Link>

            <Link href="/docenten/aanmelden">
              <Card className="min-h-full p-8 md:p-10 justify-between border-4 border-yellow-400 hover:shadow-2xl transition-all hover:-translate-y-2 bg-white">
                <div className="h-16 w-16 md:h-20 md:w-20 bg-yellow-400 rounded-2xl flex items-center justify-center mb-6 shadow-lg">
                  <GraduationCap className="h-8 w-8 md:h-10 md:w-10 text-black" />
                </div>
                <h3 className="text-xl md:text-2xl font-black mb-3 text-yellow-600">
                  Docenten
                </h3>
                <p className="text-gray-700 mb-6 text-base leading-relaxed">
                  Meld je klas aan voor een inspirerende culturele ervaring in
                  Amsterdam. Kies uit meer dan 60 culturele instellingen.
                </p>
                <Button
                  asChild
                  className="bg-yellow-400 text-black px-4 py-2 rounded-lg font-bold inline-block text-sm hover:bg-yellow-500 hover:scale-105 transition"
                >
                  <span>Deadline: 1 mei 2026</span>
                </Button>
              </Card>
            </Link>

            <Link href="/programma">
              <Card className="min-h-full p-8 md:p-10 justify-between border-4 border-blue-500 hover:shadow-2xl transition-all hover:-translate-y-2 bg-white">
                <div className="h-16 w-16 md:h-20 md:w-20 bg-blue-500 rounded-2xl flex items-center justify-center mb-6 shadow-lg">
                  <Calendar className="h-8 w-8 md:h-10 md:w-10 text-white" />
                </div>
                <h3 className="text-xl md:text-2xl font-black mb-3 text-blue-500">
                  Programma
                </h3>
                <p className="text-gray-700 mb-6 text-base leading-relaxed">
                  Bekijk het volledige programma van de Culturele INTROWEEK MBO
                  2026. Ontdek alle deelnemende instellingen en activiteiten.
                </p>
                <Button
                  asChild
                  className="bg-blue-500 text-white px-4 py-2 rounded-lg font-bold inline-block text-sm hover:bg-blue-600 hover:scale-105 transition"
                >
                  <span>Beschikbaar: 1 juni 2026</span>
                </Button>
              </Card>
            </Link>
          </div>
        </div>
      </section>

      {/* Evaluatie 2025 Section */}
      <section className="py-16 md:py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center gap-3 mb-8">
            <Star className="h-8 w-8 text-pink-500" />
            <h2 className="text-4xl md:text-5xl font-black text-purple-900">
              Evaluatie 2025
            </h2>
          </div>

          <Card className="p-6 md:p-10 border-4 border-pink-500 bg-linear-to-br from-pink-50 to-purple-50 shadow-2xl mb-8">
            <h3 className="text-2xl md:text-3xl font-black mb-6 text-purple-900 text-center">
              Resultaten en inzichten
            </h3>

            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <AnimatedStatsCard
                targetValue={5}
                label="Gemiddelde waardering"
                color="text-pink-600"
                borderColor="border-pink-300"
                showStars={true}
                starCount={5}
                duration={2500}
              />

              <AnimatedStatsCard
                targetValue={12500}
                label="Deelnemende studenten"
                color="text-blue-600"
                borderColor="border-blue-300"
                suffix="+"
                duration={3000}
              />

              <AnimatedStatsCard
                targetValue={65}
                label="Culturele instellingen"
                color="text-purple-600"
                borderColor="border-purple-300"
                suffix="+"
                duration={2000}
              />
            </div>

            <div className="bg-white p-6 md:p-8 rounded-2xl border-2 border-purple-200 mb-8 shadow-lg">
              <p className="text-gray-800 leading-relaxed mb-6 text-base md:text-lg">
                Na afloop van de Culturele INTROWEEK MBO 2025 hebben 399
                studenten hun cultuuruitje via het CJP beoordeeld. De gemiddelde
                waardering voor de INTROWEEK is gemiddeld{" "}
                <strong className="text-pink-600">5.15 sterren</strong> (op een
                schaal van 1 tot 6), wat duidt op een positieve ontvangst.
                Instellingen noemen het initiatief waardevol en zien het als een
                kans om mbo-studenten op een laagdrempelige manier kennis te
                laten maken met kunst en cultuur.
              </p>

              <div className="grid md:grid-cols-2 gap-4 mb-6">
                <div className="border-l-4 border-pink-500 pl-4 py-2 bg-pink-50 rounded-r">
                  <p className="text-sm text-gray-700 italic leading-relaxed">
                    "Fantastische organisatie en initiatief. Veel groepen binnen
                    gehad. Wel wat learnings voor onszelf."
                  </p>
                </div>
                <div className="border-l-4 border-blue-500 pl-4 py-2 bg-blue-50 rounded-r">
                  <p className="text-sm text-gray-700 italic leading-relaxed">
                    "Heel leuk om studenten van verschillende opleidingen te
                    mogen ontvangen."
                  </p>
                </div>
                <div className="border-l-4 border-purple-500 pl-4 py-2 bg-purple-50 rounded-r">
                  <p className="text-sm text-gray-700 italic leading-relaxed">
                    "Fijne docenten en studenten, leuke doelgroep. Grappige
                    gesprekken en mogelijke connecties."
                  </p>
                </div>
                <div className="border-l-4 border-yellow-500 pl-4 py-2 bg-yellow-50 rounded-r">
                  <p className="text-sm text-gray-700 italic leading-relaxed">
                    "Goed geregeld, tijdige communicatie. De deelnemerslunch was
                    ook super lekker!"
                  </p>
                </div>
              </div>

              <div className="bg-linear-to-br from-purple-100 to-blue-100 p-6 rounded-xl border-2 border-purple-300">
                <h4 className="font-black text-lg mb-4 text-purple-900">
                  Belangrijkste bevindingen
                </h4>
                <ul className="space-y-3 text-sm md:text-base text-gray-800">
                  <li className="flex gap-3 items-start">
                    <span className="text-pink-500 font-black text-xl">•</span>
                    <span className="leading-relaxed">
                      <strong>100%</strong> van de instellingen wil volgend jaar
                      weer deelnemen
                    </span>
                  </li>
                  <li className="flex gap-3 items-start">
                    <span className="text-pink-500 font-black text-xl">•</span>
                    <span className="leading-relaxed">
                      De INTROWEEK wordt gezien als een inspirerende start van
                      het schooljaar
                    </span>
                  </li>
                  <li className="flex gap-3 items-start">
                    <span className="text-pink-500 font-black text-xl">•</span>
                    <span className="leading-relaxed">
                      Studenten waarderen vooral interactieve en herkenbare
                      activiteiten
                    </span>
                  </li>
                  <li className="flex gap-3 items-start">
                    <span className="text-pink-500 font-black text-xl">•</span>
                    <span className="leading-relaxed">
                      Docenten benadrukken het belang van goede voorbereiding en
                      duidelijke communicatie
                    </span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="text-center mt-4">
              <Button
                asChild
                size="lg"
                className="bg-pink-500 hover:bg-pink-600 hover:scale-105 group text-white font-bold shadow-lg"
              >
                <Link href="/bronnen">
                  Bekijk volledige evaluatie & bronnen
                  <Star className="ml-2 h-5 w-5 group-hover:fill-yellow-400 group-hover:text-yellow-400 group-hover:scale-150 group-hover:animate-bounce group-hover:duration-200" />
                </Link>
              </Button>
            </div>
          </Card>

          {/* Hashtags Section */}
          <div className="text-center mt-8">
            <p className="text-gray-600 text-sm md:text-base font-medium whitespace-break-spaces">
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="https://www.instagram.com/explore/search/keyword/?q=%23cultureleintroweek"
                className="hover:text-gray-400 transition-colors duration-200"
              >
                #cultureleintroweek{" "}
              </a>
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="https://www.instagram.com/explore/search/keyword/?q=%23cultureleintroweekmbo"
                className="hover:text-gray-400 transition-colors duration-200"
              >
                #cultureleintroweekmbo{" "}
              </a>
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="https://www.instagram.com/explore/search/keyword/?q=%23cultuureducatie"
                className="hover:text-gray-400 transition-colors duration-200"
              >
                #cultuureducatie{" "}
              </a>
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="https://www.instagram.com/explore/search/keyword/?q=%23cultureleintroweekamsterdam"
                className="hover:text-gray-400 transition-colors duration-200"
              >
                #cultureleintroweekamsterdam{" "}
              </a>
            </p>
          </div>

          {/* Instagram Embed */}
          <div className="flex flex-row justify-between items-center overflow-scroll gap-6 mt-8 pb-4 nowrap">
            <InstagramEmbed postUrl="https://www.instagram.com/p/C_m4vyMtdV4/" />
            <InstagramEmbed postUrl="https://www.instagram.com/p/DODW068DMV9/" />
            <InstagramEmbed postUrl="https://www.instagram.com/p/DOJZ3klEeCk/" />
          </div>
        </div>
      </section>

      {/* Partners Section */}
      <section className="py-16 md:py-20 px-4 bg-linear-to-br from-pink-50 via-purple-50 to-blue-50">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-black text-center mb-12 text-purple-900">
            Organisaties & Partners
          </h2>
          <div className="max-w-7xl mx-auto mb-16">
            <div
              itemScope
              itemType="https://schema.org/Organization"
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
            >
              {partners.map((partner, index) => (
                <a
                  itemProp="url"
                  key={partner.name}
                  href={partner.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center p-4 border rounded-lg hover:border-purple-400 hover:shadow-md transition-all group"
                  style={{
                    animation: `fadeInUp 0.6s ease-out ${index * 0.05}s both`,
                  }}
                >
                  <span className="text-sm text-center group-hover:text-purple-600 transition-colors font-medium">
                    {partner.logo ? (
                      <Image
                        itemProp="logo"
                        src={partner.logo}
                        alt={partner.name}
                        width={150}
                        height={75}
                        className="max-h-12 object-contain"
                      />
                    ) : (
                      <span itemProp="name">{partner.name}</span>
                    )}
                  </span>
                </a>
              ))}
            </div>
          </div>
          <Card className="p-8 md:p-12 border-4 border-pink-500 bg-white shadow-xl">
            <p className="text-base md:text-lg text-gray-800 leading-relaxed text-center mb-8">
              Culturele INTROWEEK MBO 2026 is een initiatief van de{" "}
              <strong>Cultuurcoördinatoren</strong> van het ROC van Amsterdam en
              Flevoland, Mediacollege Amsterdam en Hout en Meubileringscollege
              Amsterdam. De Culturele INTROWEEK MBO 2026 wordt georganiseerd
              door het <strong>Amsterdams Platform Cultuureducatie MBO</strong>,
              Stichting Museumnacht Amsterdam, Museum Vereniging, GVB, MOCCA
              Expertisecentrum Cultuuronderwijs en CJP.
            </p>
            <p className="text-base md:text-lg text-gray-800 leading-relaxed text-center font-medium">
              Veel dank aan alle culturele instellingen van Amsterdam die
              meedoen met de derde editie van de Culturele INTROWEEK MBO voor
              het openen van hun deuren voor de toekomst van de stad.
            </p>
            <div className="mt-10 flex flex-col items-center gap-6">
              <div className="w-48 h-auto">
                <Image
                  src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Screenshot%202025-10-30%20112914-JjxcfejBp08QAtloZZ51mAuMYzZ8ke.png"
                  alt="Team CUCO Logo"
                  width={400}
                  height={200}
                  className="w-full h-auto object-contain"
                />
              </div>
              <p className="text-sm text-gray-600 italic text-center">
                Mede mogelijk gemaakt door studenten van Amstelland
                (Interneschip Amstelland)
              </p>
            </div>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <Footer />
    </div>
  );
}
