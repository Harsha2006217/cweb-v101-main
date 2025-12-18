"use client"

import { Button } from "@/components/ui/button"
import { FileDown, Loader2 } from "lucide-react"
import { useState } from "react"
import { useToast } from "@/hooks/use-toast"

interface ExportPDFButtonProps {
  data: unknown
  filename: string
  title: string
}

export function ExportPDFButton({ data, filename, title }: ExportPDFButtonProps) {
  const [isExporting, setIsExporting] = useState(false)
  const { toast } = useToast()

  const handleExport = async () => {
    setIsExporting(true)

    try {
      // Create a simple HTML document for PDF export
      const htmlContent = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <title>${title}</title>
            <style>
              body {
                font-family: Arial, sans-serif;
                padding: 40px;
                color: #333;
              }
              h1 {
                color: #c2185b;
                border-bottom: 3px solid #c2185b;
                padding-bottom: 10px;
              }
              table {
                width: 100%;
                border-collapse: collapse;
                margin-top: 20px;
              }
              th, td {
                border: 1px solid #ddd;
                padding: 12px;
                text-align: left;
              }
              th {
                background-color: #c2185b;
                color: white;
              }
              tr:nth-child(even) {
                background-color: #f9f9f9;
              }
              .footer {
                margin-top: 40px;
                text-align: center;
                color: #666;
                font-size: 12px;
              }
            </style>
          </head>
          <body>
            <h1>${title}</h1>
            <p>Gegenereerd op: ${new Date().toLocaleDateString("nl-NL")}</p>
            <pre>${JSON.stringify(data, null, 2)}</pre>
            <div class="footer">
              <p>Culturele INTROWEEK MBO 2026 | cultureleintroweek@rocva.nl</p>
            </div>
          </body>
        </html>
      `

      // Create a blob and download
      const blob = new Blob([htmlContent], { type: "text/html" })
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `${filename}.html`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)

      toast({
        title: "Export succesvol!",
        description: "Het bestand is gedownload. Open het in een browser en print naar PDF.",
      })
    } catch (error) {
      toast({
        title: "Export mislukt",
        description: "Er is een fout opgetreden bij het exporteren.",
        variant: "destructive",
      })
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <Button
      onClick={handleExport}
      disabled={isExporting}
      className="bg-green-600 hover:bg-green-700 text-white font-bold"
    >
      {isExporting ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Exporteren...
        </>
      ) : (
        <>
          <FileDown className="mr-2 h-4 w-4" />
          Exporteer naar PDF
        </>
      )}
    </Button>
  )
}
