"use client"

import type React from "react"
import { Card } from "@/components/ui/card"
import { Check } from "lucide-react"

interface Step {
  id: string
  title: string
  description: string
}

interface MultiStepFormProps {
  steps: Step[]
  currentStep: number
  onStepChange: (step: number) => void
  children: React.ReactNode
}

export function MultiStepForm({ steps, currentStep, onStepChange, children }: MultiStepFormProps) {
  return (
    <div className="space-y-8">
      {/* Progress Indicator */}
      <div className="relative">
        <div className="flex items-center justify-between">
          {steps.map((step, index) => {
            const isCompleted = index < currentStep
            const isCurrent = index === currentStep
            const isUpcoming = index > currentStep

            return (
              <div key={step.id} className="flex flex-col items-center flex-1 relative">
                {/* Connector Line */}
                {index < steps.length - 1 && (
                  <div
                    className={`absolute top-5 left-1/2 w-full h-0.5 -z-10 transition-colors duration-300 ${
                      isCompleted ? "bg-pink-500" : "bg-gray-200"
                    }`}
                  />
                )}

                {/* Step Circle */}
                <button
                  type="button"
                  onClick={() => index < currentStep && onStepChange(index)}
                  disabled={index > currentStep}
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all duration-300 ${
                    isCompleted
                      ? "bg-pink-500 text-white cursor-pointer hover:bg-pink-600"
                      : isCurrent
                        ? "bg-pink-500 text-white ring-4 ring-pink-200"
                        : "bg-gray-200 text-gray-500 cursor-not-allowed"
                  }`}
                >
                  {isCompleted ? <Check className="h-5 w-5" /> : index + 1}
                </button>

                {/* Step Label */}
                <div className="mt-2 text-center">
                  <div
                    className={`text-sm font-medium ${isCurrent ? "text-pink-600" : isCompleted ? "text-gray-900" : "text-gray-500"}`}
                  >
                    {step.title}
                  </div>
                  <div className="text-xs text-gray-500 hidden md:block">{step.description}</div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Form Content */}
      <Card className="p-6">{children}</Card>
    </div>
  )
}
