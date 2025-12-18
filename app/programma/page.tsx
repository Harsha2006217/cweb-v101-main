"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MapPin, Clock, Users, ExternalLink, Search } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { BackToTop } from "@/components/back-to-top";
import Footer from "@/components/footer";

interface Institution {
  id: string;
  name: string;
  logo: string;
  address: string;
  description: string;
  activity: string;
  capacity: string;
  duration: string;
  website: string;
}

const mockInstitutions: Institution[] = [
  {
    id: "1",
    name: "Instelling 1",
    logo: "oog.png",
    address: "Straat, Postcode, Plaats",
    description:
      "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum.",
    activity:
      "Nunc non maximus ipsum. Suspendisse eleifend metus nec urna finibus suscipit. Fusce in viverra felis, id tempus odio. Etiam pharetra vehicula gravida. Aliquam tempus turpis sit amet tristique efficitur. Phasellus pulvinar sodales elit, eu congue arcu sodales eget. Sed a consectetur libero. Vestibulum lacinia ornare nunc, sit amet dignissim dolor.",
    capacity: "4 klassen per tijdslot",
    duration: "90 minuten",
    website: "#",
  },
  {
    id: "2",
    name: "Instelling 2",
    logo: "hand.png",
    address: "Straat, Postcode, Plaats",
    description:
      "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum.",
    activity:
      "Nunc non maximus ipsum. Suspendisse eleifend metus nec urna finibus suscipit. Fusce in viverra felis, id tempus odio. Etiam pharetra vehicula gravida. Aliquam tempus turpis sit amet tristique efficitur. Phasellus pulvinar sodales elit, eu congue arcu sodales eget. Sed a consectetur libero. Vestibulum lacinia ornare nunc, sit amet dignissim dolor.",
    capacity: "3 klassen per tijdslot",
    duration: "75 minuten",
    website: "#",
  },
  {
    id: "3",
    name: "Instelling 3",
    logo: "mond.png",
    address: "Straat, Postcode, Plaats",
    description:
      "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum.",
    activity:
      "Nunc non maximus ipsum. Suspendisse eleifend metus nec urna finibus suscipit. Fusce in viverra felis, id tempus odio. Etiam pharetra vehicula gravida. Aliquam tempus turpis sit amet tristique efficitur. Phasellus pulvinar sodales elit, eu congue arcu sodales eget. Sed a consectetur libero. Vestibulum lacinia ornare nunc, sit amet dignissim dolor.",
    capacity: "5 klassen per tijdslot",
    duration: "90 minuten",
    website: "#",
  },
  {
    id: "4",
    name: "Instelling 4",
    logo: "neus.png",
    address: "Straat, Postcode, Plaats",
    description:
      "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum.",
    activity:
      "Nunc non maximus ipsum. Suspendisse eleifend metus nec urna finibus suscipit. Fusce in viverra felis, id tempus odio. Etiam pharetra vehicula gravida. Aliquam tempus turpis sit amet tristique efficitur. Phasellus pulvinar sodales elit, eu congue arcu sodales eget. Sed a consectetur libero. Vestibulum lacinia ornare nunc, sit amet dignissim dolor.",
    capacity: "2 klassen per tijdslot",
    duration: "60 minuten",
    website: "#",
  },
  {
    id: "5",
    name: "Instelling 5",
    logo: "oor.png",
    address: "Straat, Postcode, Plaats",
    description:
      "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum.",
    activity:
      "Nunc non maximus ipsum. Suspendisse eleifend metus nec urna finibus suscipit. Fusce in viverra felis, id tempus odio. Etiam pharetra vehicula gravida. Aliquam tempus turpis sit amet tristique efficitur. Phasellus pulvinar sodales elit, eu congue arcu sodales eget. Sed a consectetur libero. Vestibulum lacinia ornare nunc, sit amet dignissim dolor.",
    capacity: "3 klassen per tijdslot",
    duration: "75 minuten",
    website: "#",
  },
  {
    id: "6",
    name: "Instelling 6",
    logo: "hand.png",
    address: "Straat, Postcode, Plaats",
    description:
      "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum.",
    activity:
      "Een verkenning van moderne en hedendaagse kunst waarbij studenten kennismaken met verschillende stromingen en kunstenaars, van De Stijl tot pop art.",
    capacity: "4 klassen per tijdslot",
    duration: "90 minuten",
    website: "#",
  },
];

export default function ProgrammaPage() {
  const [institutions, setInstitutions] = useState<Institution[]>(mockInstitutions);
  const [selectedInstitution, setSelectedInstitution] = useState<Institution | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchInstitutions() {
      try {
        const response = await fetch("/api/programma");
        if (!response.ok) throw new Error("Failed to fetch");
        const data = await response.json();
        
        if (data && Array.isArray(data) && data.length > 0) {
          const mappedInstitutions = data.map((inst: any) => {
            // Handle bezoekadres which can be either a string or JSONB object
            let address = "Adres onbekend";
            if (inst.bezoekadres) {
              if (typeof inst.bezoekadres === "string") {
                address = inst.bezoekadres;
              } else if (typeof inst.bezoekadres === "object") {
                const ba = inst.bezoekadres;
                address = `${ba.visitStreet || ""} ${ba.visitNumber || ""}, ${ba.visitPostcode || ""} ${ba.visitCity || ""}`.trim();
              }
            }
            
            return {
              id: inst.id,
              name: inst.naam_instelling,
              logo: inst.logo_url || "/images/placeholder.svg",
              address,
              description: inst.beschrijving_instelling || "",
              activity: inst.beschrijving_activiteit || "",
              capacity: `${inst.aantal_klassen_per_tijdslot || 1} klassen per tijdslot`,
              duration: `${inst.tijdsduur_minuten || 60} minuten`,
              website: inst.website || "#",
            };
          });
          setInstitutions(mappedInstitutions);
        }
      } catch (error) {
        console.error("Error fetching programma data:", error);
        // Keep using mock data on error
      } finally {
        setIsLoading(false);
      }
    }

    fetchInstitutions();
  }, []);

  const filteredInstitutions = institutions.filter(
    (institution) =>
      institution.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      institution.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      institution.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-linear-to-br from-purple-100 via-purple-50 to-pink-50">
      {/* Hero Section */}
      <section className="py-8 sm:py-12 md:py-16 px-3 sm:px-4 bg-linear-to-r from-purple-600 to-pink-600 text-white animate-fadeInDown">
        <div className="max-w-7xl mx-auto text-center space-y-3 sm:space-y-4">
          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black mb-3 sm:mb-4 animate-scaleIn">
            Programma 2026
          </h1>
          <p className="text-base sm:text-lg md:text-xl lg:text-2xl mb-2 text-purple-50">
            31 augustus - 4 september 2026
          </p>
          <p className="text-sm sm:text-base md:text-lg text-purple-100 max-w-3xl mx-auto mb-4 sm:mb-6 px-3">
            Ontdek het volledige aanbod van meer dan 65 culturele instellingen
            tijdens de Culturele INTROWEEK MBO
          </p>
        </div>
      </section>

      {/* Info Banner */}
      <section className="py-6 sm:py-8 px-3 sm:px-4 bg-white border-b animate-fadeInUp">
        <div className="max-w-7xl mx-auto">
          <Card className="p-4 sm:p-6 bg-purple-50 border-purple-200 hover:shadow-lg transition-shadow">
            <h2 className="text-xl font-semibold mb-2 text-purple-900">
              Voor docenten
            </h2>
            <p className="text-gray-700">
              Het programma voor uw aangemelde klas(sen) ontvangt u per email
              rond 1 juni 2026. Heeft u nog geen klas aangemeld?{" "}
              <Link
                href="/docenten/aanmelden"
                className="text-purple-600 font-medium hover:underline"
              >
                Meld u hier aan
              </Link>
              .
            </p>
          </Card>
        </div>
      </section>

      <section className="py-6 px-4 bg-white border-b">
        <div className="max-w-7xl mx-auto">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <Input
              type="text"
              placeholder="Zoek op naam, beschrijving of adres..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-12 text-base border-2 border-purple-200 focus:border-purple-400"
            />
          </div>
          {searchQuery && (
            <p className="text-sm text-gray-600 mt-2">
              {filteredInstitutions.length}{" "}
              {filteredInstitutions.length === 1 ? "resultaat" : "resultaten"}{" "}
              gevonden
            </p>
          )}
        </div>
      </section>

      {/* Institutions Grid */}
      <section className="py-8 px-4 pb-16">
        <div className="max-w-7xl mx-auto">
          {filteredInstitutions.length === 0 ? (
            <Card className="p-12 text-center bg-white">
              <p className="text-gray-600 text-lg">
                Geen instellingen gevonden voor "{searchQuery}"
              </p>
              <Button
                onClick={() => setSearchQuery("")}
                variant="outline"
                className="mt-4"
              >
                Wis zoekopdracht
              </Button>
            </Card>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {filteredInstitutions.map((institution, index) => (
                <Card
                  key={institution.id}
                  className="overflow-hidden hover:shadow-xl transition-all hover:-translate-y-1 cursor-pointer group bg-white"
                  itemScope
                  itemType="https://schema.org/Organization"
                  style={{
                    animation: `fadeInUp 0.6s ease-out ${index * 0.1}s both`,
                  }}
                  onClick={() => setSelectedInstitution(institution)}
                >
                  <div className="aspect-video bg-linear-to-br from-purple-100 via-pink-100 to-blue-100 flex items-center justify-center p-8">
                    <Image
                      src={institution.logo || "/placeholder.svg"}
                      alt={institution.name}
                      width={150}
                      height={150}
                      itemProp="logo"
                      className="max-w-[150px] max-h-[150px] object-contain group-hover:scale-110 transition-transform duration-300 drop-shadow-2xl mix-blend-multiply"
                    />
                  </div>
                  <div className="p-6">
                    <h3
                      itemProp="name"
                      className="text-xl font-black mb-2 group-hover:text-purple-600 transition-colors"
                    >
                      {institution.name}
                    </h3>
                    <div
                      itemProp="address"
                      className="flex items-start gap-2 text-sm text-gray-600 mb-3"
                    >
                      <MapPin className="h-4 w-4 mt-0.5 shrink-0" />
                      <span itemProp="address">{institution.address}</span>
                    </div>
                    <p
                      itemProp="description"
                      className="text-sm text-gray-700 line-clamp-3 mb-4"
                    >
                      {institution.description}
                    </p>
                    <Button className="w-full bg-purple-600 hover:bg-purple-700 transition-all hover:shadow-lg">
                      Meer Informatie
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Culture Coordinators */}
      <section className="py-16 px-4 bg-linear-to-br from-purple-50 to-pink-50 animate-fadeInUp">
        <div className="max-w-7xl mx-auto text-center space-y-6">
          <div>
            <h2 className="text-3xl font-black mb-4 text-purple-900">
              Cultuurcoördinatoren
            </h2>
            <p className="text-gray-700 text-lg">
              Heeft u vragen over de Culturele INTROWEEK MBO? Neem contact op
              met de cultuurcoördinator van uw college.
            </p>
          </div>
          <Button
            asChild
            size="lg"
            className="bg-purple-600 hover:bg-purple-700 transition-all hover:shadow-lg"
          >
            <Link href="/contact">Contactgegevens</Link>
          </Button>
        </div>
      </section>

      <BackToTop />

      {/* Institution Detail Dialog */}
      {selectedInstitution && (
        <div
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedInstitution(null)}
        >
          <Card
            itemScope
            itemType="https://schema.org/Organization"
            className="max-w-3xl w-full max-h-[90vh] overflow-y-auto bg-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 space-y-6">
              <div className="flex items-center justify-between">
                <h2
                  itemProp="name"
                  className="text-2xl font-black text-purple-900"
                >
                  {selectedInstitution.name}
                </h2>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setSelectedInstitution(null)}
                >
                  ✕
                </Button>
              </div>

              <div className="aspect-video bg-linear-to-br from-purple-100 via-pink-100 to-blue-100 flex items-center justify-center p-8 rounded-lg">
                <Image
                  itemProp="logo"
                  src={selectedInstitution.logo || "/placeholder.svg"}
                  alt={selectedInstitution.name}
                  width={200}
                  height={200}
                  className="max-w-[200px] max-h-[200px] object-contain drop-shadow-2xl mix-blend-multiply"
                />
              </div>

              <div>
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-purple-600" />
                  Locatie
                </h3>
                <p className="text-gray-700" itemProp="address">
                  {selectedInstitution.address}
                </p>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Over de Instelling</h3>
                <p className="text-gray-700" itemProp="description">
                  {selectedInstitution.description}
                </p>
              </div>

              <div>
                <h3 className="font-semibold mb-2">
                  Activiteit tijdens de INTROWEEK
                </h3>
                <p className="text-gray-700" itemProp="event">
                  {selectedInstitution.activity}
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-4 p-4 bg-purple-50 rounded-lg">
                <div>
                  <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                    <Users className="h-4 w-4" />
                    Capaciteit
                  </div>
                  <div className="font-medium">
                    {selectedInstitution.capacity}
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                    <Clock className="h-4 w-4" />
                    Duur
                  </div>
                  <div className="font-medium">
                    {selectedInstitution.duration}
                  </div>
                </div>
              </div>
              <Button
                asChild
                className="w-full bg-purple-600 hover:bg-purple-700"
              >
                <a
                  itemProp="url"
                  href={selectedInstitution.website}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink className="mr-2 h-4 w-4" />
                  Bezoek Website
                </a>
              </Button>
            </div>
          </Card>
        </div>
      )}
      <Footer />
    </div>
  );
}
