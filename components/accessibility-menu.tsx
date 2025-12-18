"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Eye, Ear, Contrast, ZoomIn, ZoomOut, Volume2, VolumeX, Pause, Play, X } from "lucide-react"
import { usePathname } from "next/navigation"

export function AccessibilityMenu() {
  const [isOpen, setIsOpen] = useState(false)
  const [fontSize, setFontSize] = useState(100)
  const [highContrast, setHighContrast] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const [paused, setPaused] = useState(false)
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
  const [selectedVoice, setSelectedVoice] = useState("")
  const [rate, setRate] = useState(1)
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const pathname = usePathname()

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside)
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [isOpen])

  const increaseFontSize = () => {
    const newSize = Math.min(fontSize + 10, 150)
    setFontSize(newSize)
    document.documentElement.style.fontSize = `${newSize}%`
  }

  const decreaseFontSize = () => {
    const newSize = Math.max(fontSize - 10, 80)
    setFontSize(newSize)
    document.documentElement.style.fontSize = `${newSize}%`
  }

  const toggleHighContrast = () => {
    setHighContrast(!highContrast)
    document.documentElement.classList.toggle("high-contrast")
  }

  const resetSettings = () => {
    setFontSize(100)
    setHighContrast(false)
    document.documentElement.style.fontSize = "100%"
    document.documentElement.classList.remove("high-contrast")
  }

  // Build readable text from selection or main content
  const collectText = (): string => {
    if (typeof window === "undefined") return ""
    const selection = window.getSelection()
    if (selection && selection.toString().trim().length > 0) {
      return selection.toString().trim()
    }
    const main = document.querySelector("main")
    const target = main || document.body
    // Remove script/style/nav/footer text
    const clone = target.cloneNode(true) as HTMLElement
    clone.querySelectorAll("script,style,nav,footer,button,input,select,textarea").forEach(el => el.remove())
    const text = clone.innerText.replace(/\s+/g, " ").trim()
    // Limit extremely long pages
    return text.slice(0, 20000)
  }

  const startSpeech = () => {
    if (speaking) return
    if (!("speechSynthesis" in window)) return
    window.speechSynthesis.cancel()
    const text = collectText()
    if (!text) return
    const utterance = new SpeechSynthesisUtterance(text)
    // Voice selection
    const voice = voices.find(v => v.name === selectedVoice) || voices.find(v => v.lang.startsWith("nl")) || voices[0]
    if (voice) {
      utterance.voice = voice
      utterance.lang = voice.lang
    } else {
      utterance.lang = "nl-NL"
    }
    utterance.rate = rate
    utterance.onend = () => {
      setSpeaking(false)
      setPaused(false)
      utteranceRef.current = null
    }
    utterance.onerror = () => {
      setSpeaking(false)
      setPaused(false)
      utteranceRef.current = null
    }
    utteranceRef.current = utterance
    window.speechSynthesis.speak(utterance)
    setSpeaking(true)
  }

  const stopSpeech = () => {
    if (!("speechSynthesis" in window)) return
    window.speechSynthesis.cancel()
    utteranceRef.current = null
    setSpeaking(false)
    setPaused(false)
  }

  const togglePause = () => {
    if (!speaking || !("speechSynthesis" in window)) return
    if (paused) {
      window.speechSynthesis.resume()
      setPaused(false)
    } else {
      window.speechSynthesis.pause()
      setPaused(true)
    }
  }

  // Load available voices
  useEffect(() => {
    if (!("speechSynthesis" in window)) return
    const loadVoices = () => {
      const v = window.speechSynthesis.getVoices()
      if (v.length) {
        setVoices(v)
        // Set default selection if not yet chosen
        if (!selectedVoice) {
          const nl = v.find(vo => vo.lang.startsWith("nl"))
          setSelectedVoice(nl?.name || v[0].name)
        }
      }
    }
    loadVoices()
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices)
    return () => window.speechSynthesis.removeEventListener("voiceschanged", loadVoices)
  }, [selectedVoice])

  const handleVoiceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newVoice = e.target.value
    setSelectedVoice(newVoice)
    if (speaking) {
      stopSpeech()
      // Restart with new voice
      setTimeout(startSpeech, 100)
    }
  }

  const handleRateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newRate = parseFloat(e.target.value)
    setRate(newRate)
    if (speaking) {
      stopSpeech()
      setTimeout(startSpeech, 100)
    }
  }

  // Cancel reading on route change
  useEffect(() => {
    stopSpeech()
  }, [pathname])

  // Ensure state sync if user manually interacts with system controls
  useEffect(() => {
    if (typeof window === "undefined") return
    const interval = setInterval(() => {
      const sysSpeaking = window.speechSynthesis.speaking
      if (!sysSpeaking && speaking) {
        setSpeaking(false)
        setPaused(false)
      }
    }, 1000)
    return () => clearInterval(interval)
  }, [speaking])

  return (
    <div className="fixed bottom-4 right-4 z-50" ref={menuRef}>
      {isOpen && (
        <Card className="mb-2 p-4 shadow-2xl border-2 border-purple-500 bg-white">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-purple-900">Toegankelijkheid</h3>
            <Button
              onClick={() => setIsOpen(false)}
              size="sm"
              variant="ghost"
              className="h-6 w-6 p-0 hover:bg-purple-100"
              aria-label="Sluit menu"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Button onClick={decreaseFontSize} size="sm" variant="outline" className="flex-1 bg-transparent">
                <ZoomOut className="h-4 w-4 mr-1" />
                A-
              </Button>
              <Button onClick={increaseFontSize} size="sm" variant="outline" className="flex-1 bg-transparent">
                <ZoomIn className="h-4 w-4 mr-1" />
                A+
              </Button>
            </div>
            <Button
              onClick={toggleHighContrast}
              size="sm"
              variant={highContrast ? "default" : "outline"}
              className="w-full"
            >
              <Contrast className="h-4 w-4 mr-2" />
              Hoog Contrast
            </Button>
            <Button onClick={resetSettings} size="sm" variant="outline" className="w-full bg-transparent">
              Reset
            </Button>
            {"speechSynthesis" in globalThis && (
              <div className="space-y-3 border-t pt-3 mt-1">
                <div className="flex gap-2">
                  <Button
                    onClick={speaking ? stopSpeech : startSpeech}
                    size="sm"
                    variant={speaking ? "default" : "outline"}
                    className="flex-1"
                    aria-pressed={speaking}
                    aria-label={speaking ? "Stop voorlezen" : "Start voorlezen"}
                  >
                    {speaking ? <VolumeX className="h-4 w-4 mr-2" /> : <Volume2 className="h-4 w-4 mr-2" />}
                    {speaking ? "Stop" : "Voorlezen"}
                  </Button>
                  <Button
                    onClick={togglePause}
                    size="sm"
                    variant={paused ? "default" : "outline"}
                    disabled={!speaking}
                    className="flex-1"
                    aria-label={paused ? "Hervat voorlezen" : "Pauzeer voorlezen"}
                  >
                    {paused ? <Play className="h-4 w-4 mr-2" /> : <Pause className="h-4 w-4 mr-2" />}
                    {paused ? "Hervat" : "Pauze"}
                  </Button>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-purple-900" htmlFor="tts-voice">
                    Stem
                  </label>
                  <select
                    id="tts-voice"
                    value={selectedVoice}
                    onChange={handleVoiceChange}
                    className="w-full rounded border px-2 py-1 text-sm focus:outline-none focus:ring focus:ring-purple-500"
                    aria-label="Kies voorleesstem"
                  >
                    {voices.map(v => (
                      <option key={v.name} value={v.name}>{`${v.name} (${v.lang})`}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label htmlFor="speech-rate" className="text-xs font-semibold text-purple-900">
                    Snelheid ({rate.toFixed(2)})
                  </label>
                  <input
                    id="speech-rate"
                    type="range"
                    min={0.5}
                    max={1.5}
                    step={0.05}
                    value={rate}
                    onChange={handleRateChange}
                    aria-valuemin={0.5}
                    aria-valuemax={1.5}
                    aria-valuenow={rate}
                    aria-label="Voorleessnelheid"
                    className="w-full accent-purple-600"
                  />
                </div>
              </div>
            )}
          </div>
        </Card>
      )}
      <Button
        onClick={() => setIsOpen(!isOpen)}
        size="lg"
        className="rounded-full h-14 w-14 shadow-2xl bg-purple-600 hover:bg-purple-700"
        aria-label="Toegankelijkheid menu"
      >
        <Eye className="h-16 w-16" /><span className="-m-2 text-3xl/0.5">/</span>
        <Ear className="h-16 w-16" />
      </Button>
    </div>
  )
}
