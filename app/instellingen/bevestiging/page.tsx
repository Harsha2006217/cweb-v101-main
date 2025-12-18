"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Calendar, CheckCircle2, Home, Loader2, Mail } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

export default function ConfirmationContent() {
  const FROM_EMAIL = process.env.FROM_EMAIL || "";

  // const [loading, setLoading] = useState(true);
  
  // if (loading) {
  //   return (
  //     <div className="flex items-center justify-center min-h-screen">
  //       <Loader2 className="h-8 w-8 animate-spin text-pink-500" />
  //     </div>
  //   );
  // }

  return (
    <div className="min-h-screen bg-linear-to-br from-pink-50 via-yellow-50 to-blue-50 py-6 sm:py-12 px-3 sm:px-4">
      <div className="max-w-3xl mx-auto">
        <Card className="p-4 sm:p-6 md:p-8">
          <div className="text-center mb-6 sm:mb-8">
            <CheckCircle2 className="h-12 w-12 sm:h-16 sm:w-16 text-green-500 mx-auto mb-3 sm:mb-4" />
            <h1 className="text-2xl sm:text-3xl font-bold mb-2">
              Aanmelding Succesvol!
            </h1>
            <p className="text-gray-600">
              Bedankt voor uw aanmelding voor de Culturele INTROWEEK MBO 2026
            </p>
          </div>

          <div className="space-y-6 mb-8">
            <div className="bg-pink-50 p-6 rounded-lg border-2 border-pink-200">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Mail className="h-5 w-5 text-pink-500" />
                Wat gebeurt er nu?
              </h2>
              <ul className="space-y-2 text-gray-700">
                <li className="flex items-start gap-2">
                  <span className="text-pink-500 font-bold">1.</span>
                  <span>
                    U ontvangt binnen enkele minuten een bevestigingsmail met
                    een overzicht van uw aanmelding.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-pink-500 font-bold">2.</span>
                  <span>
                    In deze email vindt u een unieke link om uw gegevens aan te
                    passen
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-pink-500 font-bold">3.</span>
                  <span>
                    U kunt uw gegevens wijzigen tot de deadline van{" "}
                    <strong>1 mei 2026</strong>
                  </span>
                </li>
              </ul>
              <div className="flex items-start gap-3">
                <Calendar className="h-5 w-5 text-purple-600 mt-0.5 shrink-0" />
                <div>
                  <h3 className="font-semibold text-gray-900">Programma</h3>
                  <p className="text-sm text-gray-600">
                    Het definitieve programma voor uw klas(sen) wordt vanaf{" "}
                    <strong>1 juni 2026</strong> per e-mail verzonden.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6 text-left">
              <p className="text-sm text-amber-800">
                <strong>Geen mail ontvangen?</strong> Controleer uw
                spam/ongewenste e-mail map of neem contact met ons op via het
                contactformulier.
              </p>
            </div>

            {/* <div className="bg-white p-6 rounded-lg border">
              <h3 className="font-bold mb-4">Uw Aanmelding:</h3>
              <dl className="space-y-3">
                <div>
                  <dd className="font-medium">
                    {institution.logo_url ? (
                      <img
                        src={institution.logo_url}
                        alt={`${institution.naam_instelling} logo`}
                        className="mx-auto h-16"
                      />
                    ) : (
                      "Geen logo beschikbaar"
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-500">Instelling</dt>
                  <dd className="font-medium">{institution.naam_instelling}</dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-500">Contactpersoon</dt>
                  <dd className="font-medium">
                    {institution.naam_contactpersoon}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-500">Email</dt>
                  <dd className="font-medium">
                    {institution.email_contactpersoon}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-500">Adres</dt>
                  <dd className="font-medium">{institution.bezoekadres.visitStreet} {institution.bezoekadres.visitNumber}, {institution.bezoekadres.visitPostcode} {institution.bezoekadres.visitCity}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-500">Capaciteit</dt>
                  <dd className="font-medium">
                    {institution.aantal_klassen_per_tijdslot} klassen per
                    tijdslot
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-500">
                    Activiteit beschrijving
                  </dt>
                  <dd className="font-medium">
                    {institution.beschrijving_activiteit}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-500">Programma duur</dt>
                  <dd className="font-medium">
                    {institution.tijdsduur_minuten} minuten
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-500">Laatst geupdate</dt>
                  <dd className="font-medium">
                    {new Date(institution.updated_at).toLocaleDateString(
                      "nl-NL",
                      {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      }
                    )}{" "}
                    {" om "}
                    {new Date(institution.updated_at).toLocaleTimeString(
                      "nl-NL",
                      {
                        hour: "2-digit",
                        minute: "2-digit",
                      }
                    )}
                  </dd>
                </div>
              </dl>
            </div> */}
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <Button asChild variant="outline" size="lg">
              <Link href="/contact">
                <Mail className="mr-2 h-4 w-4" />
                Contact
              </Link>
            </Button>
            <Button asChild variant="outline" className="flex-1 bg-transparent">
              <Link href="/">
              <Home className="mr-2 h-4 w-4" />
              Terug naar Home</Link>
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}

// export default function BevestigingPage() {
//   return (
//     <Suspense
//       fallback={
//         <div className="flex items-center justify-center min-h-screen">
//           <Loader2 className="h-8 w-8 animate-spin text-pink-500" />
//         </div>
//       }
//     >
//       <ConfirmationContent />
//     </Suspense>
//   );
// }
