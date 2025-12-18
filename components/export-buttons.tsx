"use client"

import { Button } from "@/components/ui/button"
import { FileSpreadsheet, FileText } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface ExportButtonsProps {
  data: any[]
  filename: string
  type: "institutions" | "teachers" | "schedule"
}

export function ExportButtons({ data, filename, type }: ExportButtonsProps) {
  const { toast } = useToast()

  const exportToCSV = () => {
    if (data.length === 0) {
      toast({
        title: "Geen data",
        description: "Er is geen data om te exporteren",
        variant: "destructive",
      })
      return
    }

    const headers = Object.keys(data[0]).join(",")
    const rows = data.map((row) => Object.values(row).join(","))
    const csv = [headers, ...rows].join("\n")

    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `${filename}.csv`
    link.click()

    toast({
      title: "Export succesvol",
      description: `${filename}.csv is gedownload`,
    })
  }

  const exportToPDF = () => {
    toast({
      title: "PDF Export",
      description: "PDF export functionaliteit wordt binnenkort toegevoegd",
    })
  }

  return (
    <div className="flex gap-2">
      <Button onClick={exportToCSV} variant="outline" size="sm">
        <FileSpreadsheet className="mr-2 h-4 w-4" />
        Export CSV
      </Button>
      <Button onClick={exportToPDF} variant="outline" size="sm">
        <FileText className="mr-2 h-4 w-4" />
        Export PDF
      </Button>
    </div>
  )
}
