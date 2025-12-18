"use client"

import { useState, useEffect } from "react"
import Image from "next/image"

interface Sense {
  id: string
  label: string
  images: string[]
}

const senses: Sense[] = [
  {
    id: "eye",
    label: "Oog - Zien",
    images: [
      "oog.png",
      "neus.png",
      "mond.png",
    ],
  },
  {
    id: "mouth",
    label: "Mond - Proeven",
    images: [
      "mond.png",
      "hand.png",
      "neus.png",
    ],
  },
  {
    id: "nose",
    label: "Neus - Ruiken",
    images: [
      "neus.png",
      "oor.png",
      "mond.png",
    ],
  },
  {
    id: "hand",
    label: "Hand - Voelen",
    images: [
      "hand.png",
      "oog.png",
      "oor.png",
    ],
  },
  {
    id: "ear",
    label: "Oor - Horen",
    images: [
      "oor.png",
      "mond.png",
      "oog.png",
    ],
  },
]

// Mapping of image filenames to their corresponding labels
const imageToLabel: Record<string, string> = {
  "oog.png": "Zie wat je nooit zag",
  "mond.png": "Proef het moment",
  "neus.png": "Ruik de sfeer",
  "hand.png": "Voel wat je raakt",
  "oor.png": "Hoor wat nog niet gezegd is",
}

export function SensesCarousel() {
  const [imageIndices, setImageIndices] = useState<Record<string, number>>({})

  // Initialize image indices
  useEffect(() => {
    const initialIndices: Record<string, number> = {}
    senses.forEach((sense) => {
      initialIndices[sense.id] = 0
    })
    setImageIndices(initialIndices)
  }, [])

  // Cycle through images for each sense
  useEffect(() => {
    const interval = setInterval(() => {
      setImageIndices((prev) => {
        const updated = { ...prev }
        senses.forEach((sense) => {
          updated[sense.id] = (updated[sense.id] + 1) % sense.images.length
        })
        return updated
      })
    }, 2500)

    return () => clearInterval(interval)
  }, [])

  return (
    <section className="bg-linear-to-r from-purple-600 via-pink-500 to-blue-500 overflow-hidden overflow-y-visible">
      <style>{`
        @keyframes infiniteScroll {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }

        .scroll-container {
          display: flex;
          animation: infiniteScroll 30s linear infinite;
        }

        .scroll-container:hover {
          animation-play-state: paused;
        }

        .sense-item {
          flex-shrink: 0;
          margin-right: 6rem;
        }

        @keyframes fadeInOut {
          0% {
            opacity: 1;
          }
          33% {
            opacity: 1;
          }
          34% {
            opacity: 0;
          }
          66% {
            opacity: 0;
          }
          67% {
            opacity: 1;
          }
          100% {
            opacity: 1;
          }
        }
      `}</style>

      <div className="max-w-full max-h-full mx-auto">
        <div className="relative overflow-hidden py-20">
          
          <div className="scroll-container overflow-visible">
            {senses.map((sense) => {
              const currentImage = sense.images[imageIndices[sense.id] || 0]
              const currentLabel = imageToLabel[currentImage] || sense.label
              
              return (
                <div
                  key={`${sense.id}-1`}
                  className="sense-item w-20 h-20 md:w-28 md:h-28 relative flex items-center justify-center shrink-0"
                >
                  <div className="relative w-full h-full transform hover:scale-150 transition-transform group">
                    <div className="image-cycle w-full h-full relative">
                      <Image
                        src={currentImage}
                        alt={currentLabel}
                        width={112}
                        height={112}
                        className="w-full h-full object-contain mix-blend-multiply"
                      />
                    </div>
                    <div className="absolute translate-y-5 inset-0 flex items-end justify-center opacity-0 group-hover:opacity-100 transition-opacity delay-150 duration-300">
                      <span className="text-white text-xs font-bold text-center px-2 whitespace-nowrap">{currentLabel}</span>
                    </div>
                  </div>
                </div>
              )
            })}

            {/* Duplicate set for seamless loop */}
            {senses.map((sense) => {
              const currentImage = sense.images[imageIndices[sense.id] || 0]
              const currentLabel = imageToLabel[currentImage] || sense.label
              
              return (
                <div
                  key={`${sense.id}-2`}
                  className="sense-item w-20 h-20 md:w-28 md:h-28 relative flex items-center justify-center shrink-0"
                >
                  <div className="relative w-full h-full transform hover:scale-150 transition-transform group">
                    <div className="image-cycle w-full h-full relative">
                      <Image
                        src={currentImage}
                        alt={currentLabel}
                        width={112}
                        height={112}
                        className="w-full h-full object-contain mix-blend-multiply"
                      />
                    </div>
                    <div className="absolute translate-y-5 inset-0 flex items-end justify-center opacity-0 group-hover:opacity-100 transition-opacity delay-150 duration-300">
                      <span className="text-white text-xs font-bold text-center px-2 whitespace-nowrap">{currentLabel}</span>
                    </div>
                  </div>
                </div>
              )
            })}

            {/* Third set for extra seamless effect */}
            {senses.map((sense) => {
              const currentImage = sense.images[imageIndices[sense.id] || 0]
              const currentLabel = imageToLabel[currentImage] || sense.label
              
              return (
                <div
                  key={`${sense.id}-3`}
                  className="sense-item w-20 h-20 md:w-28 md:h-28 relative flex items-center justify-center shrink-0"
                >
                  <div className="relative w-full h-full transform hover:scale-150 transition-transform group">
                    <div className="image-cycle w-full h-full relative">
                      <Image
                        src={currentImage}
                        alt={currentLabel}
                        width={112}
                        height={112}
                        className="w-full h-full object-contain drop-shadow-2xl mix-blend-multiply"
                      />
                    </div>
                    <div className="absolute translate-y-5 inset-0 flex items-end justify-center opacity-0 group-hover:opacity-100 transition-opacity delay-150 duration-300">
                      <span className="text-white text-xs font-bold text-center px-2 whitespace-nowrap">{currentLabel}</span>
                    </div>
                  </div>
                </div>
              )
            })}
            
            {/* Fourth set for extra seamless effect */}
            {senses.map((sense) => {
              const currentImage = sense.images[imageIndices[sense.id] || 0]
              const currentLabel = imageToLabel[currentImage] || sense.label
              
              return (
                <div
                  key={`${sense.id}-3`}
                  className="sense-item w-20 h-20 md:w-28 md:h-28 relative flex items-center justify-center shrink-0"
                >
                  <div className="relative w-full h-full transform hover:scale-150 transition-transform group">
                    <div className="image-cycle w-full h-full relative">
                      <Image
                        src={currentImage}
                        alt={currentLabel}
                        width={112}
                        height={112}
                        className="w-full h-full object-contain drop-shadow-2xl mix-blend-multiply"
                      />
                    </div>
                    <div className="absolute translate-y-5 inset-0 flex items-end justify-center opacity-0 group-hover:opacity-100 transition-opacity delay-150 duration-300">
                      <span className="text-white text-xs font-bold text-center px-2 whitespace-nowrap">{currentLabel}</span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
