"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Mail, Loader2, CheckCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export function NewsletterSection() {
  const [email, setEmail] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500))

    toast({
      title: "Succesvol ingeschreven!",
      description: "U ontvangt updates over de Culturele INTROWEEK MBO 2026.",
    })

    setIsSuccess(true)
    setEmail("")
    setIsSubmitting(false)

    setTimeout(() => setIsSuccess(false), 3000)
  }

  return (
    <section className="pb-8 md:pb-20 px-4 ">
      <div className="max-w-3xl mx-auto">
        <Card className="p-8 md:p-12 bg-transparent border-0 shadow-none">
          <div className="text-center mb-8">
            {/* <Mail className="h-16 w-16 text-pink-500 mx-auto mb-4" /> */}
            <h2 className="text-3xl md:text-4xl font-black mb-4 text-white">Blijf op de hoogte</h2>
            <p className="text-lg text-white">Ontvang updates over de Culturele INTROWEEK MBO 2026 en mis niets!</p>
          </div>

          {isSuccess ? (
            <div className="text-center py-8">
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
              <p className="text-xl font-bold text-green-600">Bedankt voor uw inschrijving!</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4">
              <Input
                type="email"
                placeholder="uw.email@voorbeeld.nl"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="flex-1 h-14 text-lg border-2 text-white border-white placeholder:text-gray-200 focus:border-pink-500"
                disabled={isSubmitting}
              />
              <Button
                type="submit"
                size="lg"
                className="bg-pink-500 hover:bg-pink-600 text-white font-bold h-14 px-8"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Bezig...
                  </>
                ) : (
                  "Inschrijven"
                )}
              </Button>
            </form>
          )}

          <p className="text-sm text-gray-200 text-center mt-4">
            We respecteren uw privacy en sturen alleen relevante updates.
          </p>
        </Card>
      </div>
    </section>
  )
}
