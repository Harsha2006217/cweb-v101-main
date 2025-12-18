"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { ChevronDown } from "lucide-react"

interface FAQItem {
  question: string
  answer: string
}

const faqs: FAQItem[] = [
  {
    question: "Wat is de Culturele INTROWEEK MBO?",
    answer:
      "De Culturele INTROWEEK MBO is een jaarlijks evenement waarbij meer dan 60 culturele instellingen in Amsterdam hun deuren openen voor mbo-studenten. Het vindt plaats in de eerste week van september en biedt studenten de kans om elkaar beter te leren kennen en Amsterdam te ontdekken door kunst en cultuur.",
  },
  {
    question: "Wanneer vindt de Culturele INTROWEEK MBO 2026 plaats?",
    answer: "De derde editie vindt plaats van 31 augustus tot en met 4 september 2026 (week 36).",
  },
  {
    question: "Wie kan deelnemen?",
    answer:
      "Alle mbo-studenten in Amsterdam kunnen deelnemen. Docenten melden hun klas aan via het aanmeldformulier op deze website.",
  },
  {
    question: "Wat zijn de kosten?",
    answer:
      "De Culturele INTROWEEK MBO is gratis voor alle deelnemende studenten. De culturele instellingen openen hun deuren kosteloos.",
  },
  {
    question: "Hoe meld ik mijn instelling aan?",
    answer:
      "Culturele instellingen kunnen zich aanmelden via het aanmeldformulier op deze website. De deadline voor aanmelding is 1 maart 2026.",
  },
  {
    question: "Hoe meld ik mijn klas aan als docent?",
    answer:
      "Docenten kunnen hun klas aanmelden via het docentenformulier. U kunt kiezen uit meer dan 60 culturele instellingen. De deadline is 1 maart 2026.",
  },
  {
    question: "Wanneer is het programma beschikbaar?",
    answer:
      "Het volledige programma met alle deelnemende instellingen en activiteiten wordt gepubliceerd op 1 juni 2026.",
  },
  {
    question: "Hoeveel studenten kunnen per tijdslot deelnemen?",
    answer:
      "Dit verschilt per instelling. Gemiddeld kunnen instellingen 4 klassen per tijdslot ontvangen, wat neerkomt op ongeveer 100 studenten (25 studenten per klas).",
  },
]

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  return (
    <section className="py-16 md:py-24 px-4 bg-white">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-4xl md:text-5xl font-black text-center mb-12 text-purple-900">Veelgestelde Vragen</h2>
        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <Card
              key={index}
              className="border-2 border-gray-200 hover:border-pink-500 transition-colors overflow-hidden"
            >
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="w-full p-6 text-left flex items-center justify-between gap-4 hover:bg-pink-50 transition-colors"
              >
                <h3 className="text-lg md:text-xl font-bold text-gray-900">{faq.question}</h3>
                <ChevronDown
                  className={`h-6 w-6 text-pink-500 flex-shrink-0 transition-transform ${
                    openIndex === index ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openIndex === index && (
                <div className="px-6 pb-6">
                  <p className="text-gray-700 leading-relaxed">{faq.answer}</p>
                </div>
              )}
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
