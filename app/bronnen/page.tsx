import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  Play,
  FileText,
  ImageIcon,
  Star,
  Download,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import Footer from "@/components/footer";
import { AnimatedStatsCard } from "@/components/animated-stats-card";

export default function BronnenPage() {
  return (
    <div className="max-w-full min-h-screen bg-linear-to-br from-pink-50 via-purple-50 to-blue-50 pt-6 sm:pt-12">
      <div className="max-w-7xl mx-auto pb-24 sm:pb-48 px-3 sm:px-4 md:px-6">
        <Button
          asChild
          variant="ghost"
          className="mb-4 sm:mb-6 text-sm sm:text-base"
        >
          <Link href="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Terug naar home
          </Link>
        </Button>

        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black mb-3 sm:mb-4 text-purple-900">
            Bronnen & Media
          </h1>
          <p className="text-lg text-gray-700">
            Bekijk video's, podcast, media-aandacht en evaluaties van de
            Culturele INTROWEEK MBO
          </p>
        </div>

        {/* Video Section */}
        <section className="mb-8 sm:mb-12">
          <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
            <Play className="h-5 w-5 sm:h-6 sm:w-6 text-pink-500" />
            <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-purple-900">
              Video's
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <Card className="overflow-hidden border-4 border-pink-500 shadow-xl">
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
              <div className="p-4 bg-white">
                <h3 className="font-bold text-lg mb-2">
                  Je eerste bezoek aan een culturele instelling
                </h3>
                <p className="text-sm text-gray-600">
                  Ontdek wat je kunt verwachten tijdens je eerste bezoek aan een
                  culturele instelling in Amsterdam
                </p>
              </div>
            </Card>

            <Card className="overflow-hidden border-4 border-yellow-400 shadow-xl">
              <div className="aspect-video">
                <iframe
                  width="100%"
                  height="100%"
                  src="https://www.youtube.com/embed/M7VNuI5jsek"
                  title="Aftermovie Culturele INTROWEEK MBO"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  loading="lazy"
                  className="w-full h-full"
                />
              </div>
              <div className="p-4 bg-white">
                <h3 className="font-bold text-lg mb-2">
                  Aftermovie Culturele INTROWEEK MBO
                </h3>
                <p className="text-sm text-gray-600">
                  Beleef de hoogtepunten van de vorige editie van de
                  CultureleINTROWEEK MBO
                </p>
              </div>
            </Card>

            <Card className="overflow-hidden border-4 border-blue-500 shadow-xl">
              <div className="aspect-video">
                <iframe
                  width="100%"
                  height="100%"
                  src="https://www.youtube.com/embed/l2C8KLfJL0I"
                  title="Interviews Culturele INTROWEEK MBO"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  loading="lazy"
                  className="w-full h-full"
                />
              </div>
              <div className="p-4 bg-white">
                <h3 className="font-bold text-lg mb-2">
                  Interviews met studenten en docenten
                </h3>
                <p className="text-sm text-gray-600">
                  Hoor wat studenten en docenten te vertellen hebben over hun
                  ervaringen
                </p>
              </div>
            </Card>

            <Card className="overflow-hidden border-4 border-purple-500 shadow-xl">
              <div className="aspect-video">
                <iframe
                  width="100%"
                  height="100%"
                  src="https://www.youtube.com/embed/QKqkY8t8g5s"
                  title="YouTube video player"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  loading="lazy"
                  className="w-full h-full"
                />
              </div>
              <div className="p-4 bg-white">
                <h3 className="font-bold text-lg mb-2">MuseumTram</h3>
                <p className="text-sm text-gray-600">
                  Krijg informatie over de MuseumTram die tijdens de Culturele
                  INTROWEEK MBO ingezet wordt
                </p>
              </div>
            </Card>
          </div>
        </section>

        {/* Podcast Section */}
        <section className="mb-12">
          <div className="flex items-center gap-3 mb-6">
            <Play className="h-6 w-6 text-pink-500" />
            <h2 className="text-2xl md:text-3xl font-black text-purple-900">
              Podcast
            </h2>
          </div>

          <Card className="p-6 border-4 border-pink-500 bg-white shadow-xl">
            <h3 className="text-xl font-bold mb-4">
              Culturele INTROWEEK MBO Podcast
            </h3>
            <p className="text-gray-700 mb-4">
              Luister naar de aflevering 'Andere ogen' van 'De stad' die
              speciaal voor de Culturele INTROWEEK gemaakt is
            </p>
            <iframe
              data-testid="embed-iframe"
              className="rounded-12px"
              src="https://open.spotify.com/embed/episode/7qzkvXw5tkrU77SHuIxoCz?utm_source=generator"
              width="100%"
              height="152"
              frameBorder="0"
              allowFullScreen={true}
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
            ></iframe>
          </Card>
        </section>

        {/* Media Links Section */}
        <section className="mb-12">
          <div className="flex items-center gap-3 mb-6">
            <FileText className="h-6 w-6 text-pink-500" />
            <h2 className="text-2xl md:text-3xl font-black text-purple-900">
              In de Media
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-4 space-y-4">
            <Card className="flex min-h-60 p-6 border-4 border-pink-500 hover:shadow-xl transition-shadow bg-white justify-between">
              <h3 className="text-lg font-bold mb-2">Red Light Jazz Radio</h3>
              <p className="text-gray-600 mb-4 text-sm">
                Culturele INTROWEEK bewijst: MBO-studenten horen óók in
                despotlight
              </p>
              <Button asChild variant="outline" size="sm">
                <a
                  href="https://www.redlightjazzradio.nl/uitzendingen/culturele-introweek-bewijst-mbo-studenten-horen-%C3%B3%C3%B3k-in-de-spotlight"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Lees artikel
                </a>
              </Button>
            </Card>

            <Card className="flex min-h-70 p-6 border-4 border-yellow-400 hover:shadow-xl transition-shadow bg-white justify-between">
              <h3 className="text-lg font-bold mb-2">NPO Radio 1</h3>
              <p className="text-gray-600 mb-4 text-sm">
                MBO-studenten hebben nu ook hun eigen (culturele)
                introductieweek in Amsterdam
              </p>
              <Button asChild variant="outline" size="sm">
                <a
                  href="https://www.nporadio1.nl/fragmenten/de-nacht-van/9cedb1bd-925b-45ac-b3b3-5fe91cce5a27/2024-09-04-mbo-studenten-hebben-nu-ook-hun-eigen-culturele-introductieweek-in-amsterdam"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Lees artikel
                </a>
              </Button>
            </Card>

            <Card className="flex min-h-70 p-6 border-4 border-blue-500 hover:shadow-xl transition-shadow bg-white justify-between">
              <h3 className="text-lg font-bold mb-2">Museumvereniging</h3>
              <p className="text-gray-600 mb-4 text-sm">
                22 Amsterdamse musea nemen deel aan tweede editie van de
                Culturele INTROWEEK MBO 2025
              </p>
              <Button asChild variant="outline" size="sm">
                <a
                  href="https://museumvereniging.nl/pers/22-amsterdamse-musea-nemen-deel-aan-tweede-editie-van-de-culturele-introweek-mbo-2025/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Lees artikel
                </a>
              </Button>
            </Card>

            <Card className="flex min-h-70 p-6 mb-4 border-4 border-purple-500 hover:shadow-xl transition-shadow bg-white justify-between">
              <h3 className="text-lg font-bold mb-2">Amsterdam Museum</h3>
              <p className="text-gray-600 mb-4 text-sm">
                Lancering culturele INTROWEEK MBO in het Amsterdam Museum
              </p>
              <Button asChild variant="outline" size="sm">
                <a
                  href="https://www.amsterdammuseum.nl/nieuws/lancering-culturele-introweek-mbo-in-het-amsterdam-museum/123384"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Lees artikel
                </a>
              </Button>
            </Card>
          </div>
        </section>

        {/* Evaluation Section */}
        <section className="mb-12">
          <div className="flex items-center gap-3 mb-6">
            <Star className="h-6 w-6 text-pink-500" />
            <h2 className="text-2xl md:text-3xl font-black text-purple-900">
              Evaluatie 2025
            </h2>
          </div>

          <Card className="p-6 md:p-8 border-4 border-pink-500 bg-white shadow-xl mb-6">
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

            <p className="text-gray-700 leading-relaxed mb-6">
              Na afloop van de Culturele INTROWEEK MBO 2025 hebben 399 studenten
              hun cultuuruitje via het CJP beoordeeld. De gemiddelde waardering
              voor de INTROWEEK is gemiddeld <strong>5.15 sterren</strong> (op
              een schaal van 1 tot 6), wat duidt op een positieve ontvangst.
              Instellingen noemen het initiatief waardevol en zien het als een
              kans om mbo-studenten op een laagdrempelige manier kennis te laten
              maken met kunst en cultuur.
            </p>

            <div className="grid md:grid-cols-2 gap-4 mb-6">
              <div className="border-l-4 border-pink-500 pl-4 py-2">
                <p className="text-sm text-gray-700 italic">
                  "Fantastische organisatie en initiatief. Veel groepen binnen
                  gehad. Wel wat learnings voor onszelf."
                </p>
              </div>
              <div className="border-l-4 border-blue-500 pl-4 py-2">
                <p className="text-sm text-gray-700 italic">
                  "Heel leuk om studenten van verschillende opleidingen te mogen
                  ontvangen."
                </p>
              </div>
              <div className="border-l-4 border-purple-500 pl-4 py-2">
                <p className="text-sm text-gray-700 italic">
                  "Fijne docenten en studenten, leuke doelgroep. Grappige
                  gesprekken en mogelijke connecties."
                </p>
              </div>
              <div className="border-l-4 border-yellow-500 pl-4 py-2">
                <p className="text-sm text-gray-700 italic">
                  "Goed geregeld, tijdige communicatie. De deelnemerslunch was
                  ook super lekker!"
                </p>
              </div>
            </div>

            <div className="bg-purple-50 p-6 rounded-xl border-2 border-purple-200">
              <h4 className="font-bold text-lg mb-3 text-purple-900">
                Belangrijkste bevindingen
              </h4>
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex gap-2">
                  <span className="text-pink-500 font-bold">•</span>
                  <span>
                    100% van de instellingen wil volgend jaar weer deelnemen
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="text-pink-500 font-bold">•</span>
                  <span>
                    De INTROWEEK wordt gezien als een inspirerende start van het
                    schooljaar
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="text-pink-500 font-bold">•</span>
                  <span>
                    Studenten waarderen vooral interactieve en herkenbare
                    activiteiten
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="text-pink-500 font-bold">•</span>
                  <span>
                    Docenten benadrukken het belang van goede voorbereiding en
                    duidelijke communicatie
                  </span>
                </li>
              </ul>
            </div>
            <div>
              <Button className="border-b-pink-500 border-2 bg-gray-50 hover:bg-gray-100 mt-6">
                <a
                  href="/files/Evaluatiedocument Culturele INTROWEEK.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center font-medium overflow-visible mx-auto p-2"
                  download={true}
                >
                  <Download className="text-gray-800 transition-colors" />{" "}
                  <span className=" text-base text-gray-800 pl-1">
                    Download volledig rapport
                  </span>
                </a>
              </Button>
            </div>
          </Card>
        </section>

        {/* Photos Section */}
        <section className="mb-12">
          <div className="flex items-center gap-3 mb-6">
            <ImageIcon className="h-6 w-6 text-pink-500" />
            <h2 className="text-2xl md:text-3xl font-black text-purple-900">
              Foto's van eerdere edities
            </h2>
          </div>

          <Card className="p-6 md:p-8 border-4 border-blue-500 text-center">
            <p className="text-gray-600 mb-4">
              Foto's van de Culturele INTROWEEK MBO worden binnenkort toegevoegd
            </p>
            <p className="text-sm text-gray-500">
              Heeft u foto's die u wilt delen? Neem contact op via{" "}
              <a
                href="mailto:cultureleintroweek@rocva.nl"
                className="text-pink-500 hover:underline font-medium"
              >
                cultureleintroweek@rocva.nl
              </a>
            </p>
          </Card>
        </section>
      </div>

      {/* GVB App Section */}
      <section className="bg-white pb-16 py-12">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6">
          <div className="bg-[rgb(231,246,255)] p-6 rounded-lg flex flex-col md:justify-between md:flex-row md:items-start md:space-x-6 overflow-clip">
            <span className="max-w-lg text-lg text-[#172b4d] mb-4 block">
              <h3 className="text-lg md:text-xl font-bold pb-1">
                GVB app Culturele INTROWEEK MBO
              </h3>
              Wist je dat er een speciale GVB app ter beschikking komt voor
              reizen met het OV tijdens de Culturele INTROWEEK MBO? De{" "}
              <span className="font-bold">‘culturele introweek’</span>{" "}
              verschijnt in de zoekbalk van de reguliere GVB app. <br /> Deel
              dit met studenten, zodat ze nog makkelijker de route vinden. de
              app download je gemakkelijk via deze link: <br />
              <span className="pt-2">
                <a
                  target="_blank"
                  rel="noopener noreferrer"
                  href="https://gvb.nl/reisinformatie/gvb-app"
                  className="text-pink-500 font-bold hover:underline"
                >
                  https://gvb.nl/reisinformatie/gvb-app
                </a>
              </span>
            </span>
            <a
              href="https://gvb.nl/reisinformatie/gvb-app"
              className="mx-auto overflow-visible -pb-100 max-h-86 group"
            >
              <Image
                width={300}
                height={300}
                alt="Instructie om de GVB app te downloaden"
                src={"/images/gvb-instructie.png"}
                className="m-auto pt-2 md:pt-0 md:m-0 z-10 relative group-hover:scale-105 transition-transform duration-250"
              />
              <img
                src="oog.png"
                alt=""
                className="relative z-auto -translate-y-50 -translate-x-56 w-100 opacity-25 group-hover:translate-x-38 transition-transform duration-300 delay-100"
              />
              <img
                src="neus.png"
                alt=""
                className="relative z-auto -translate-y-150 translate-x-66 w-48 opacity-25 group-hover:-translate-x-40 transition-transform duration-300 delay-100"
              />
            </a>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}
