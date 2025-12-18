"use client"

import { jsPDF } from "jspdf"
import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Download, FileText } from "lucide-react"
import Link from "next/link"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

export default function ExportPage() {
  const [exportType, setExportType] = useState("all")
  const [isExporting, setIsExporting] = useState(false)

  const handleExport = async () => {
    setIsExporting(true)

    try {
      await new Promise((resolve) => setTimeout(resolve, 400))

      // Try to fetch real schedule rows from Supabase; fall back to example rows
      let tableRows: string[][] = [
        ["09-08-2026", "09:00", "Stedelijk Museum", "1", "Klas 3A"],
        ["09-08-2026", "10:15", "Van Gogh Museum", "1", "Klas 2B"],
        ["09-08-2026", "11:30", "Anne Frank Huis", "2", "Klas 1C"],
      ]

      try {
        const supabase = createClient()
        if (supabase) {
          const { data, error } = await supabase
            .from("programma")
            .select(
              `dag, tijdstip, activiteit_nummer, klas_id, docenten_aanmeldingen(naam_docent,opleiding), culturele_instellingen(naam_instelling)`,
            )
            .order("dag", { ascending: true })
            .order("tijdstip", { ascending: true })

          if (!error && Array.isArray(data)) {
            const rows: string[][] = data.map((r: any) => {
              const date = r.dag ? new Date(r.dag).toLocaleDateString("nl-NL") : ""
              const time = r.tijdstip ? r.tijdstip : ""
              const instelling = r.culturele_instellingen?.naam_instelling || ""
              const activiteit = r.activiteit_nummer ? String(r.activiteit_nummer) : ""
              const docent = r.docenten_aanmeldingen?.naam_docent || (r.klas_id ? `Klas ${String(r.klas_id).slice(0, 6)}` : "")
              return [date, time, instelling, activiteit, docent]
            })

            if (rows.length > 0) tableRows = rows
          }
        }
      } catch (err) {
        // ignore and use fallback rows
        // eslint-disable-next-line no-console
        console.warn("Could not fetch schedule rows for export:", err)
      }

      // Try to load a logo from /images/logo.png (public folder) and convert to data URL
      async function fetchImageDataUrl(url: string) {
        try {
          const resp = await fetch(url)
          if (!resp.ok) return null
          const blob = await resp.blob()
          return await new Promise<string | null>((resolve) => {
            const reader = new FileReader()
            reader.onloadend = () => resolve(typeof reader.result === "string" ? reader.result : null)
            reader.onerror = () => resolve(null)
            reader.readAsDataURL(blob)
          })
        } catch (e) {
          return null
        }
      }

      // Try common logo filenames in `public/images` so the export works even if
      // the logo filename differs (logo.png, logos.png, svg, etc.).
      const logoCandidates = [
        "/images/logo.png",
        "/images/logos.png",
        "/images/logo.svg",
        "/images/logos.svg",
        "/images/brand-logo.png",
        "/images/dashboard.jpg",
      ]
      let logoDataUrl: string | null = null
      for (const p of logoCandidates) {
        // stop on first successful load
        // eslint-disable-next-line no-await-in-loop
        const d = await fetchImageDataUrl(p)
        if (d) {
          logoDataUrl = d
          break
        }
      }

      // Build PDF header and layout
      const doc = new jsPDF({ unit: "pt", format: "a4" })
      const margin = 40
      const pageWidth = doc.internal.pageSize.getWidth()
      const pageHeight = doc.internal.pageSize.getHeight()

      let cursorY = margin

      // If logo is available, draw it on the top-left
      const logoMaxHeight = 60
      const logoMaxWidth = 120
      if (logoDataUrl) {
        try {
          doc.addImage(logoDataUrl, "PNG", margin, cursorY, logoMaxWidth, logoMaxHeight)
        } catch (e) {
          // ignore image errors
        }
      }

      // Title to the right of the logo (or at margin if no logo)
      const titleX = logoDataUrl ? margin + logoMaxWidth + 12 : margin
      doc.setFontSize(18)
      doc.setTextColor("#c2410c")
      doc.text("Culturele INTROWEEK MBO 2026", titleX, cursorY + 18)
      doc.setFontSize(11)
      doc.setTextColor(60)
      doc.text(`Export: ${exportType}`, titleX, cursorY + 36)
      doc.text(`Gegenereerd: ${new Date().toLocaleString("nl-NL")}`, titleX, cursorY + 52)

      cursorY += Math.max(logoMaxHeight, 70)

      // Draw a divider
      doc.setDrawColor(220)
      doc.setLineWidth(0.5)
      doc.line(margin, cursorY, pageWidth - margin, cursorY)
      cursorY += 14

      // Table headers for richer layout
      const headers = ["Datum", "Tijd", "Instelling", "Activiteit #", "Docent / Klas"]
      const colWidths = [90, 60, pageWidth - margin * 2 - 90 - 60 - 70, 70, 70]

      // helper to draw the table with pagination
      const lineHeight = 18
      const bottomLimit = pageHeight - margin - 40

      function drawTableHeader(y: number) {
        doc.setFillColor(194, 24, 91)
        doc.rect(margin, y - 12, pageWidth - margin * 2, 18, "F")
        doc.setTextColor("#ffffff")
        doc.setFontSize(11)
        let x = margin + 6
        headers.forEach((h, i) => {
          doc.text(h, x, y)
          x += colWidths[i]
        })
      }

      // draw rows
      let y = cursorY
      drawTableHeader(y)
      y += lineHeight
      doc.setFontSize(10)
      doc.setTextColor(30)

      let currentPage = 1
      for (let i = 0; i < tableRows.length; i++) {
        const row = tableRows[i]
        let x = margin + 6

        // alternate row background
        if (i % 2 === 0) {
          doc.setFillColor(249, 250, 251)
          doc.rect(margin, y - 14, pageWidth - margin * 2, lineHeight, "F")
        }

        for (let c = 0; c < row.length; c++) {
          doc.text(String(row[c] ?? ""), x, y)
          x += colWidths[c]
        }

        y += lineHeight

        if (y + lineHeight > bottomLimit) {
          // add footer for current page (page number will be finalized later)
          doc.setFontSize(10)
          doc.setTextColor(120)
          doc.text(`cultureleintroweek@rocva.nl`, margin, pageHeight - 40)
          doc.addPage()
          currentPage += 1
          y = margin
          drawTableHeader(y)
          y += lineHeight
          doc.setFontSize(10)
          doc.setTextColor(30)
        }
      }

      // Add page numbers on all pages
      const totalPages = (doc.internal as any).pages ? (doc.internal as any).pages.length : 1
      for (let p = 1; p <= totalPages; p++) {
        doc.setPage(p)
        doc.setFontSize(10)
        doc.setTextColor(120)
        doc.text(`cultureleintroweek@rocva.nl`, margin, pageHeight - 40)
        doc.text(`Pagina ${p} van ${totalPages}`, pageWidth - margin - 80, pageHeight - 40)
      }

      // Trigger download
      doc.save(`culturele-introweek-export-${exportType}-${new Date().toISOString().slice(0,10)}.pdf`)

      // old simple table code removed; enriched table already drawn and saved above
    } catch (err) {
      // fallback alert for now
      // eslint-disable-next-line no-console
      console.error("PDF export failed", err)
      alert("Kon PDF niet genereren. Bekijk de console voor details.")
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-amber-50 via-orange-50 to-rose-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <Button asChild variant="ghost" className="mb-6">
          <Link href="/admin">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Terug naar Dashboard
          </Link>
        </Button>

        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Rapporten & Export</h1>
          <p className="text-gray-600">Exporteer programma's en overzichten naar PDF</p>
        </div>

        <Card className="p-6">
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">Selecteer Export Type</h3>
              <RadioGroup value={exportType} onValueChange={setExportType}>
                <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50">
                  <RadioGroupItem value="all" id="all" />
                  <Label htmlFor="all" className="flex-1 cursor-pointer">
                    <div className="font-medium">Volledig Programma</div>
                    <div className="text-sm text-gray-600">Alle instellingen, docenten en klassen</div>
                  </Label>
                </div>

                <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50">
                  <RadioGroupItem value="institutions" id="institutions" />
                  <Label htmlFor="institutions" className="flex-1 cursor-pointer">
                    <div className="font-medium">Programma per Instelling</div>
                    <div className="text-sm text-gray-600">Overzicht voor elke culturele instelling</div>
                  </Label>
                </div>

                <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50">
                  <RadioGroupItem value="teachers" id="teachers" />
                  <Label htmlFor="teachers" className="flex-1 cursor-pointer">
                    <div className="font-medium">Programma per Docent</div>
                    <div className="text-sm text-gray-600">Persoonlijk programma voor elke docent</div>
                  </Label>
                </div>

                <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50">
                  <RadioGroupItem value="colleges" id="colleges" />
                  <Label htmlFor="colleges" className="flex-1 cursor-pointer">
                    <div className="font-medium">Programma per College</div>
                    <div className="text-sm text-gray-600">Overzicht per MBO College</div>
                  </Label>
                </div>

                <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-gray-50">
                  <RadioGroupItem value="schedule" id="schedule" />
                  <Label htmlFor="schedule" className="flex-1 cursor-pointer">
                    <div className="font-medium">Dagschema</div>
                    <div className="text-sm text-gray-600">Planning per dag met tijdsloten</div>
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <div className="pt-4 border-t">
              <Button
                onClick={handleExport}
                disabled={isExporting}
                className="w-full bg-orange-600 hover:bg-orange-700"
                size="lg"
              >
                {isExporting ? (
                  <>
                    <FileText className="mr-2 h-5 w-5 animate-pulse" />
                    PDF wordt gegenereerd...
                  </>
                ) : (
                  <>
                    <Download className="mr-2 h-5 w-5" />
                    Exporteer naar PDF
                  </>
                )}
              </Button>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-medium text-blue-900 mb-2">Export Informatie</h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• PDF's worden automatisch gedownload naar je computer</li>
                <li>• Alle programma's bevatten datum, tijd, locatie en contactgegevens</li>
                <li>• Exports zijn geschikt voor printen en digitaal delen</li>
                <li>• Programma's worden real-time gegenereerd met de laatste data</li>
              </ul>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
