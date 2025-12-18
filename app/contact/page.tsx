"use client";

import type React from "react";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Mail, Building2, ArrowLeft, Send, Loader2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Breadcrumbs } from "@/components/breadcrumbs";
import Footer from "@/components/footer";
import Image from "next/image";

/**
 * Cultuurcoördinatoren Data
 *
 * Deze lijst bevat alle cultuurcoördinatoren van de deelnemende MBO colleges
 * in Amsterdam en omgeving. Elke coördinator is verantwoordelijk voor de
 * culturele activiteiten binnen hun college tijdens de INTROWEEK MBO.
 */
const cultuurCoordinatoren = [
  {
    college: "MBO College Almere, Poort & Lelystad",
    name: "Jeroen Paape",
    email: "j.paape@rocvf.nl",
  },
  {
    college: "MBO College Amstelland",
    name: "Marieke Kruijssen",
    email: "m.kruijssen@rocva.nl",
  },
  {
    college: "MBO College Airport",
    name: "Jørgen van Waes",
    email: "j.vanwaes@rocva.nl",
  },
  {
    college: "MBO College Centrum",
    name: "Claudia van den Bos",
    email: "c.vandenbos@rocva.nl",
  },
  {
    college: "MBO College Hilversum",
    name: "Sandra Cossiga",
    email: "s.cossiga@rocva.nl",
  },
  {
    college: "Mediacollege Amsterdam",
    name: "Ernst Herstel",
    email: "e.herstel@ma-web.nl",
  },
  {
    college: "MBO College Noord",
    name: "Edwin Erich",
    email: "e.erich@rocva.nl",
  },
  {
    college: "MBO College West",
    name: "Jillis Slingerland",
    email: "j.slingerland@rocva.nl",
  },
  {
    college: "MBO College Westpoort",
    name: "Sevim Cecen",
    email: "s.cecen@rocva.nl",
  },
  {
    college: "MBO College Zuid",
    name: "Frie Trustfull & Lotte Bant",
    email: "f.trustfull@rocva.nl, l.bant@rocva.nl",
  },
  {
    college: "MBO College Zuidoost",
    name: "Charita Zandgrond & Lieke Koningen",
    email: "c.zandgrond@rocva.nl, l.koningen@rocva.nl",
  },
];

/**
 * Contact Page Component
 *
 * Deze pagina biedt twee hoofdfuncties:
 * 1. Contactformulier voor algemene vragen over de Culturele INTROWEEK MBO
 * 2. Overzicht van alle cultuurcoördinatoren per MBO college
 *
 * Features:
 * - Email verificatie (gebruiker moet email twee keer invoeren)
 * - Real-time validatie van formuliervelden
 * - Responsive design voor mobiel en desktop
 * - Direct contact met specifieke cultuurcoördinatoren
 *
 * @returns {JSX.Element} De complete contactpagina
 */
export default function ContactPage() {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    emailConfirm: "", // Tweede email veld voor verificatie
    subject: "",
    message: "",
  });

  const [emailError, setEmailError] = useState("");

  /**
   * Handelt input veranderingen af en valideert email matching
   *
   * @param {string} field - Het veld dat gewijzigd wordt
   * @param {string} value - De nieuwe waarde
   */
  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    if (field === "emailConfirm" || field === "email") {
      if (field === "emailConfirm" && value !== formData.email) {
        setEmailError("E-mailadressen komen niet overeen");
      } else if (
        field === "email" &&
        formData.emailConfirm &&
        value !== formData.emailConfirm
      ) {
        setEmailError("E-mailadressen komen niet overeen");
      } else {
        setEmailError("");
      }
    }
  };

  /**
   * Handelt het verzenden van het contactformulier af
   *
   * Valideert dat beide email velden overeenkomen voordat het formulier
   * wordt verzonden naar cultureleintroweek@rocva.nl
   *
   * @param {React.FormEvent} e - Het form submit event
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.email !== formData.emailConfirm) {
      setEmailError("E-mailadressen komen niet overeen");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          subject: formData.subject,
          message: formData.message,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Er is iets misgegaan");
      }

      toast({
        title: "Bericht verzonden!",
        description: "We nemen zo snel mogelijk contact met u op.",
      });

      setFormData({
        name: "",
        email: "",
        emailConfirm: "",
        subject: "",
        message: "",
      });
    } catch (error: any) {
      toast({
        title: "Fout bij verzenden",
        description: error?.message || "Er is iets misgegaan. Probeer het opnieuw.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-pink-50 via-purple-50 to-blue-50 pt-6 sm:pt-12">
      <div className="max-w-7xl mx-auto pb-12 sm:pb-16 px-3 sm:px-4">
        <Button asChild variant="ghost" className="mb-4 sm:mb-6 hover:bg-pink-100 text-sm sm:text-base">
          <Link href="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Terug naar home
          </Link>
        </Button>

        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black mb-3 sm:mb-4 text-purple-900">
            Contact
          </h1>
          <p className="text-sm sm:text-base md:text-lg text-gray-700">
            Neem contact op met de cultuurcoördinatoren of stuur een algemeen
            bericht
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 sm:gap-8">
          {/* Contactformulier Sectie */}
          <div>
            <Card className="p-4 sm:p-6 md:p-8 border-2 sm:border-4 border-pink-500 shadow-xl">
              <h2 className="text-xl sm:text-2xl font-black mb-4 sm:mb-6 text-purple-900">
                Stuur een bericht
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="name" className="font-semibold">
                    Naam *
                  </Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => handleInputChange("name", e.target.value)}
                    required
                    className="mt-1"
                    placeholder="Uw volledige naam"
                  />
                </div>

                <div>
                  <Label htmlFor="email" className="font-semibold">
                    E-mailadres *
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    required
                    className="mt-1"
                    placeholder="uw.email@voorbeeld.nl"
                  />
                </div>

                <div>
                  <Label htmlFor="emailConfirm" className="font-semibold">
                    Bevestig e-mailadres *
                  </Label>
                  <Input
                    id="emailConfirm"
                    type="email"
                    value={formData.emailConfirm}
                    onChange={(e) =>
                      handleInputChange("emailConfirm", e.target.value)
                    }
                    required
                    className={`mt-1 ${emailError ? "border-red-500" : ""}`}
                    placeholder="Herhaal uw e-mailadres"
                  />
                  {emailError && (
                    <p className="text-sm text-red-600 mt-1 font-medium">
                      {emailError}
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="subject" className="font-semibold">
                    Onderwerp *
                  </Label>
                  <Input
                    id="subject"
                    value={formData.subject}
                    onChange={(e) =>
                      handleInputChange("subject", e.target.value)
                    }
                    required
                    className="mt-1"
                    placeholder="Waar gaat uw bericht over?"
                  />
                </div>

                <div>
                  <Label htmlFor="message" className="font-semibold">
                    Bericht *
                  </Label>
                  <Textarea
                    id="message"
                    value={formData.message}
                    onChange={(e) =>
                      handleInputChange("message", e.target.value)
                    }
                    rows={6}
                    required
                    className="mt-1"
                    placeholder="Typ hier uw bericht..."
                  />
                </div>

                <Button
                  type="submit"
                  size="lg"
                  className="w-full bg-pink-500 hover:bg-pink-600 text-white font-bold shadow-lg"
                  disabled={!!emailError || isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Bezig met verzenden...
                    </>
                  ) : (
                    <>
                      <Send className="mr-2 h-5 w-5" />
                      Verstuur bericht
                    </>
                  )}
                </Button>

                <p className="text-xs text-gray-500 text-center">
                  Uw bericht wordt verzonden naar cultureleintroweek@rocva.nl
                </p>
              </form>
            </Card>
            <Card className="p-6 mt-6 bg-linear-to-br from-purple-100 to-pink-100 border-4 border-purple-300 shadow-xl">
              <h3 className="text-lg font-black mb-3 text-purple-900">
                Algemene vragen
              </h3>
              <p className="text-sm text-gray-700 mb-4 leading-relaxed">
                Voor algemene vragen over de Culturele INTROWEEK MBO:
              </p>
              <a
                href="mailto:cultureleintroweek@rocva.nl"
                className="flex items-center gap-2 text-pink-600 font-bold hover:underline text-lg"
              >
                <Mail className="h-5 w-5" />
                cultureleintroweek@rocva.nl
              </a>
            </Card>
          </div>

          {/* Cultuurcoördinatoren Sectie */}
          <div>
            {/* <h2 className="text-2xl font-black mb-6 text-purple-900">
              Cultuurcoördinatoren
            </h2> */}
            {/* <p className="text-sm text-gray-600 mb-4 leading-relaxed">
              Elke MBO college heeft een eigen cultuurcoördinator. Neem direct
              contact op met de coördinator van uw college voor specifieke
              vragen.
            </p> */}

            <div className="space-y-4 pr-2">
              {cultuurCoordinatoren.map((coordinator, index) => (
                <Card
                  key={index}
                  itemScope
                  itemType="https://schema.org/Person"
                  className="p-4 border-2 border-purple-200 hover:border-pink-500 hover:shadow-lg transition-all"
                >
                  <div className="flex items-start gap-3">
                    <div className="h-12 w-12 bg-linear-to-br from-pink-500 to-purple-600 rounded-xl flex items-center justify-center shrink-0 shadow-md">
                      <Building2 className="h-6 w-6 text-white" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-sm mb-1 text-gray-900" itemProp="affiliation">
                        {coordinator.college}
                      </h3>
                      <p className="text-sm text-gray-700 mb-2 font-medium flex flex-row flex-nowrap gap-8 items-center" itemProp="name">
                        {coordinator.name}{" "}
                        <a
                          href={`mailto:${coordinator.email}`}
                          className="flex gap-2 text-xs items-center text-pink-600 hover:text-pink-700 transition-colors"
                          itemProp="email"
                        >
                          {" "}
                          <Mail className="h-3 w-3 shrink-0" />{" "}
                          {coordinator.email}{" "}
                        </a>
                      </p>
                      {/* {coordinator.email && (
                        <a
                          href={`mailto:${coordinator.email}`}
                          className="flex items-center gap-2 text-xs text-pink-600 hover:text-pink-700 transition-colors break-all font-medium"
                        >
                          <Mail className="h-3 w-3 shrink-0" />
                          {coordinator.email}
                        </a>
                      )} */}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Interne Schip - Over ons */}
      <div className="max-w-7xl mx-auto mb-24 px-4 sm:px-6">
        <h2 className="mt-16 mb-8 text-5xl text-purple-900 font-black text-center">
          Ontwikkelaars
        </h2>
        <Card  className="p-8 md:p-12 border-4 border-pink-500 bg-white shadow-xl mb-8" itemScope itemType="https://schema.org/Organization">
          <div className="space-y-8">
            <div className="flex flex-row gap-8 items-center justify-start">
              <div className="flex justify-center">
                <div itemProp="logo" className="w-64 h-auto">
                  <Image
                    src="/images/interne_schip.jpeg"
                    alt="Team Logo"
                    width={400}
                    height={200}
                    className="w-full h-auto object-contain"
                  />
                </div>
              </div>

              <div className="space-y-4" itemProp="description">
                <h2 className="text-2xl font-black text-purple-900">
                  Wie zijn wij?
                </h2>
                <p className="text-gray-700 leading-relaxed">
                  Wij zijn een team van studenten van MBO College Amstelland die
                  werken aan Het Interne Schip project. Ons doel is om de
                  Culturele INTROWEEK MBO toegankelijk en inspirerend te maken
                  voor alle mbo-studenten in Amsterdam.
                </p>
                <p className="text-gray-700 leading-relaxed">
                  Als onderdeel van ons stage-programma hebben we deze website
                  ontwikkeld om culturele instellingen, docenten en studenten
                  samen te brengen tijdens de Culturele INTROWEEK MBO 2026.
                </p>
              </div>
            </div>

            <div className="flex flex-row gap-8 items-center justify-center bg-purple-50 p-6 rounded-xl border-2 border-purple-200">
              <div className="space-y-4" itemProp="about">
                <h3 className="text-xl font-bold mb-3 text-purple-900">
                  Ons Team
                </h3>
                <p className="text-gray-700 leading-relaxed wrap-break-words mb-4">
                  Met passie en toewijding werken we aan het succes van de
                  Culturele INTROWEEK MBO. Ons diverse team brengt verschillende
                  vaardigheden en perspectieven samen om een platform te creëren
                  dat echt werkt voor iedereen.
                </p>
                <h3 className="text-xl font-bold mb-3 text-purple-900">
                  Contact
                </h3>
                <p className="text-gray-700">
                  Heeft u vragen over Het Interne Schip of wilt u meer weten
                  over ons werk?
                </p>
                <p className="text-gray-700 mt-2">
                  Neem contact op via:{" "}
                  <a
                    href="mailto:"
                    className="text-purple-600 hover:underline font-medium"
                  >
                    Komt nog
                  </a>
                </p>
              </div>

              <div className="flex justify-center">
                <div className="w-full min-w-120 h-64 bg-linear-to-br from-purple-100 to-pink-100 rounded-lg flex items-center justify-center border-2 border-purple-200">
                  <p className="text-gray-500 text-center px-4" itemProp="image">
                    Groepsfoto komt binnenkort beschikbaar
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Card>

        <Card  className="p-6 bg-linear-to-r from-pink-50 to-purple-50 border-2 border-pink-300" itemScope itemType="https://schema.org/Organization">
          <h3 className="text-lg font-bold mb-2 text-purple-900">Volg ons</h3>
          <div itemProp="keywords" className="flex flex-wrap gap-2 text-sm">
            <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full font-medium">
              #cultureleintroweek
            </span>
            <span className="px-3 py-1 bg-pink-100 text-pink-700 rounded-full font-medium">
              #cultureleintroweekmbo
            </span>
            <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full font-medium">
              #cultuureducatie
            </span>
            <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full font-medium">
              #cultureleintroweekamsterdam
            </span>
          </div>
        </Card>
      </div>
      <Footer />
    </div>
  );
}
