"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Sparkles, Loader2, Mail, MapPin, Clock, Users, Building2, AlertCircle, CheckCircle2, RefreshCw } from "lucide-react"
import { toast } from "@/components/ui/use-toast"

interface ScheduleResult {
  success: boolean
  generationId?: string
  stats?: {
    totalDocenten: number
    totalClasses: number
    totalInstitutions: number
    assignedActivities: number
    unassignedActivities: number
    averageTravelTimeMinutes: number
    diversityScore: number
  }
  conflicts?: string[]
  assignedCount?: number
  docentSchedulesCount?: number
  instellingSchedulesCount?: number
  error?: string
}

interface EmailStatus {
  docenten: { total: number; sent: number; pending: number }
  instellingen: { total: number; sent: number; pending: number }
}

export default function AdminPlanningPage() {
  const [isGenerating, setIsGenerating] = useState(false)
  const [isSendingEmails, setIsSendingEmails] = useState(false)
  const [result, setResult] = useState<ScheduleResult | null>(null)
  const [emailStatus, setEmailStatus] = useState<EmailStatus | null>(null)

  // Fetch email status on load and after operations
  const fetchEmailStatus = async () => {
    try {
      const response = await fetch("/api/admin/planning/send-schedules")
      if (response.ok) {
        const data = await response.json()
        setEmailStatus(data)
      }
    } catch (error) {
      console.error("Failed to fetch email status:", error)
    }
  }

  useEffect(() => {
    fetchEmailStatus()
  }, [])

  const handleGenerateSchedule = async () => {
    setIsGenerating(true)
    try {
      const response = await fetch("/api/admin/planning", {
        method: "POST"
      })
      
      const data: ScheduleResult = await response.json()
      setResult(data)
      
      if (data.success) {
        toast({
          title: "Programma gegenereerd!",
          description: `${data.assignedCount} activiteiten toegewezen met gemiddeld ${data.stats?.averageTravelTimeMinutes || 0} min reistijd`
        })
        // Refresh email status
        await fetchEmailStatus()
      } else {
        toast({
          title: "Fout",
          description: data.error || "Kon programma niet genereren",
          variant: "destructive"
        })
      }
    } catch (error) {
      toast({
        title: "Fout",
        description: "Kon programma niet genereren",
        variant: "destructive"
      })
    } finally {
      setIsGenerating(false)
    }
  }

  const handleSendEmails = async (type: 'docent' | 'instelling' | 'all') => {
    setIsSendingEmails(true)
    try {
      const response = await fetch("/api/admin/planning/send-schedules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          type: type === 'all' ? undefined : type,
          sendAll: type === 'all'
        })
      })
      
      const data = await response.json()
      
      if (data.success) {
        toast({
          title: "Emails verzonden!",
          description: data.message
        })
        // Refresh email status
        await fetchEmailStatus()
      } else {
        toast({
          title: "Fout",
          description: data.error || "Kon emails niet verzenden",
          variant: "destructive"
        })
      }
    } catch (error) {
      toast({
        title: "Fout",
        description: "Kon emails niet verzenden",
        variant: "destructive"
      })
    } finally {
      setIsSendingEmails(false)
    }
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 via-purple-50 to-pink-50 py-12 px-4">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-4xl font-black bg-linear-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            Programma Planning
          </h1>
          <p className="text-gray-600 mt-2">Genereer en verstuur het programma voor de Culturele INTROWEEK MBO 2026</p>
        </div>

        {/* Main Actions */}
        <Card className="p-8 border-4 border-purple-500">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h2 className="text-2xl font-bold mb-2">Programma Genereren</h2>
              <p className="text-gray-600 max-w-xl">
                Genereer een geoptimaliseerd programma op basis van reistijden (OV), 
                beschikbaarheid en voorkeuren. Gebruikt Google Maps voor nauwkeurige reistijden.
              </p>
            </div>
            <Button
              onClick={handleGenerateSchedule}
              disabled={isGenerating}
              size="lg"
              className="bg-linear-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-8 py-6 text-lg"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="mr-2 h-6 w-6 animate-spin" />
                  Bezig met genereren...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-6 w-6" />
                  Programma Genereren
                </>
              )}
            </Button>
          </div>
        </Card>

        {/* Results */}
        {result && result.success && (
          <Card className="p-8 border-2 border-green-300 bg-green-50">
            <div className="flex items-center gap-3 mb-6">
              <CheckCircle2 className="h-8 w-8 text-green-600" />
              <h2 className="text-2xl font-bold text-green-800">Programma Gegenereerd!</h2>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-white rounded-lg p-4 text-center">
                <Users className="h-8 w-8 mx-auto mb-2 text-purple-600" />
                <div className="text-3xl font-bold text-gray-900">{result.stats?.totalDocenten || 0}</div>
                <div className="text-sm text-gray-600">Docenten</div>
              </div>
              <div className="bg-white rounded-lg p-4 text-center">
                <Building2 className="h-8 w-8 mx-auto mb-2 text-pink-600" />
                <div className="text-3xl font-bold text-gray-900">{result.stats?.totalInstitutions || 0}</div>
                <div className="text-sm text-gray-600">Instellingen</div>
              </div>
              <div className="bg-white rounded-lg p-4 text-center">
                <CheckCircle2 className="h-8 w-8 mx-auto mb-2 text-green-600" />
                <div className="text-3xl font-bold text-gray-900">{result.stats?.assignedActivities || 0}</div>
                <div className="text-sm text-gray-600">Toegewezen</div>
              </div>
              <div className="bg-white rounded-lg p-4 text-center">
                <MapPin className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                <div className="text-3xl font-bold text-gray-900">~{result.stats?.averageTravelTimeMinutes || 0} min</div>
                <div className="text-sm text-gray-600">Gem. Reistijd (OV)</div>
              </div>
            </div>

            {result.stats?.unassignedActivities && result.stats.unassignedActivities > 0 && (
              <div className="bg-yellow-100 border border-yellow-300 rounded-lg p-4 mb-6">
                <div className="flex items-center gap-2 text-yellow-800">
                  <AlertCircle className="h-5 w-5" />
                  <span className="font-medium">{result.stats.unassignedActivities} activiteiten konden niet worden toegewezen</span>
                </div>
              </div>
            )}

            {result.conflicts && result.conflicts.length > 0 && (
              <div className="bg-white rounded-lg p-4">
                <h3 className="font-bold mb-2 text-gray-700">Conflicten ({result.conflicts.length}):</h3>
                <ul className="text-sm text-gray-600 space-y-1 max-h-40 overflow-y-auto">
                  {result.conflicts.map((conflict, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-yellow-500">⚠️</span>
                      {conflict}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Card>
        )}

        {/* Email Section */}
        <Card className="p-8 border-2 border-blue-300">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Mail className="h-8 w-8 text-blue-600" />
              <h2 className="text-2xl font-bold">Programma Verzenden</h2>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={fetchEmailStatus}
              className="gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              Vernieuw
            </Button>
          </div>

          {emailStatus && (
            <div className="grid md:grid-cols-2 gap-6 mb-6">
              {/* Docenten */}
              <div className="bg-purple-50 rounded-lg p-6">
                <h3 className="font-bold text-purple-800 mb-4 flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Docenten
                </h3>
                <div className="space-y-2 text-sm mb-4">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Totaal schedules:</span>
                    <span className="font-medium">{emailStatus.docenten.total}</span>
                  </div>
                  <div className="flex justify-between text-green-600">
                    <span>Verzonden:</span>
                    <span className="font-medium">{emailStatus.docenten.sent}</span>
                  </div>
                  <div className="flex justify-between text-yellow-600">
                    <span>Te verzenden:</span>
                    <span className="font-medium">{emailStatus.docenten.pending}</span>
                  </div>
                </div>
                <Button
                  onClick={() => handleSendEmails('docent')}
                  disabled={isSendingEmails || emailStatus.docenten.pending === 0}
                  className="w-full bg-purple-600 hover:bg-purple-700"
                >
                  {isSendingEmails ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Mail className="mr-2 h-4 w-4" />
                  )}
                  Verstuur naar Docenten ({emailStatus.docenten.pending})
                </Button>
              </div>

              {/* Instellingen */}
              <div className="bg-pink-50 rounded-lg p-6">
                <h3 className="font-bold text-pink-800 mb-4 flex items-center gap-2">
                  <Building2 className="h-5 w-5" />
                  Instellingen
                </h3>
                <div className="space-y-2 text-sm mb-4">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Totaal schedules:</span>
                    <span className="font-medium">{emailStatus.instellingen.total}</span>
                  </div>
                  <div className="flex justify-between text-green-600">
                    <span>Verzonden:</span>
                    <span className="font-medium">{emailStatus.instellingen.sent}</span>
                  </div>
                  <div className="flex justify-between text-yellow-600">
                    <span>Te verzenden:</span>
                    <span className="font-medium">{emailStatus.instellingen.pending}</span>
                  </div>
                </div>
                <Button
                  onClick={() => handleSendEmails('instelling')}
                  disabled={isSendingEmails || emailStatus.instellingen.pending === 0}
                  className="w-full bg-pink-600 hover:bg-pink-700"
                >
                  {isSendingEmails ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Mail className="mr-2 h-4 w-4" />
                  )}
                  Verstuur naar Instellingen ({emailStatus.instellingen.pending})
                </Button>
              </div>
            </div>
          )}

          {/* Send All Button */}
          {emailStatus && (emailStatus.docenten.pending > 0 || emailStatus.instellingen.pending > 0) && (
            <div className="border-t pt-6">
              <Button
                onClick={() => handleSendEmails('all')}
                disabled={isSendingEmails}
                size="lg"
                className="w-full bg-linear-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white"
              >
                {isSendingEmails ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Emails verzenden...
                  </>
                ) : (
                  <>
                    <Mail className="mr-2 h-5 w-5" />
                    Verstuur Alle Programma's ({emailStatus.docenten.pending + emailStatus.instellingen.pending} emails)
                  </>
                )}
              </Button>
            </div>
          )}
        </Card>

        {/* Info Box */}
        <Card className="p-6 bg-blue-50 border-blue-200">
          <h3 className="font-bold text-blue-800 mb-3 flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Planning Informatie
          </h3>
          <ul className="text-sm text-blue-700 space-y-2">
            <li>• <strong>Dagindeling:</strong> 09:00 - 16:30 met verplichte pauze van 12:00 - 13:00</li>
            <li>• <strong>Activiteiten:</strong> 60-90 minuten per bezoek, max 2 per dag per docent</li>
            <li>• <strong>Reistijden:</strong> Berekend via Google Maps met openbaar vervoer</li>
            <li>• <strong>Prioriteit:</strong> Docenten worden toegewezen aan dichtstbijzijnde instellingen</li>
            <li>• <strong>Diversiteit:</strong> Mix van verschillende scholen bij elke instelling</li>
          </ul>
        </Card>
      </div>
    </div>
  )
}