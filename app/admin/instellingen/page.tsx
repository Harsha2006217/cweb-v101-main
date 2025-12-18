"use client"

import { useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ArrowLeft, Loader2, Eye, Pencil, Trash2, X, Check, Search, Download, ChevronUp, ChevronDown, ChevronsUpDown } from "lucide-react"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Checkbox } from "@/components/ui/checkbox"

interface Institution {
  id: string
  naam_instelling: string
  naam_contactpersoon: string
  email_contactpersoon: string
  algemeen_email: string | null
  website: string | null
  logo_url: string | null
  postadres: string | null
  bezoekadres: string | null
  beschrijving_instelling: string
  beschrijving_activiteit: string
  aantal_klassen_per_tijdslot: number
  tijdsduur_minuten: number
  beschikbaarheid: any
  opmerkingen: string | null
  status: string
  edit_token: string | null
  created_at: string
  updated_at: string
}

const STATUS_OPTIONS = [
  { value: "pending", label: "In behandeling", color: "bg-yellow-100 text-yellow-700" },
  { value: "approved", label: "Goedgekeurd", color: "bg-green-100 text-green-700" },
  { value: "rejected", label: "Afgewezen", color: "bg-red-100 text-red-700" },
]

export default function AdminInstellingenPage() {
  const { toast } = useToast()
  const [institutions, setInstitutions] = useState<Institution[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [sortColumn, setSortColumn] = useState<string | null>("created_at")
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc")
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [currentPage, setCurrentPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const itemsPerPage = 10

  // Modal states
  const [viewingInstitution, setViewingInstitution] = useState<Institution | null>(null)
  const [editingInstitution, setEditingInstitution] = useState<Institution | null>(null)
  const [deletingInstitution, setDeletingInstitution] = useState<Institution | null>(null)
  const [bulkDeleteConfirm, setBulkDeleteConfirm] = useState(false)
  const [saving, setSaving] = useState(false)

  const fetchInstitutions = useCallback(async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/admin/instellingen")
      const result = await response.json()

      if (!response.ok) throw new Error(result.error)
      setInstitutions(result.data || [])
    } catch (error) {
      console.error("Error fetching institutions:", error)
      toast({
        title: "Fout",
        description: "Kon instellingen niet ophalen",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }, [toast])

  useEffect(() => {
    fetchInstitutions()
  }, [fetchInstitutions])

  // Filter and sort data
  const filteredData = institutions.filter((item) => {
    const matchesSearch = [
      item.naam_instelling,
      item.naam_contactpersoon,
      item.email_contactpersoon,
      item.algemeen_email,
      item.bezoekadres,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(searchQuery.toLowerCase())

    const matchesStatus = statusFilter === "all" || item.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const sortedData = [...filteredData].sort((a, b) => {
    if (!sortColumn) return 0
    const aValue = a[sortColumn as keyof Institution]
    const bValue = b[sortColumn as keyof Institution]
    if (aValue === bValue) return 0
    const comparison = (aValue ?? "") > (bValue ?? "") ? 1 : -1
    return sortDirection === "asc" ? comparison : -comparison
  })

  const totalPages = Math.ceil(sortedData.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedData = sortedData.slice(startIndex, startIndex + itemsPerPage)

  const handleSort = (columnKey: string) => {
    if (sortColumn === columnKey) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      setSortColumn(columnKey)
      setSortDirection("asc")
    }
  }

  const toggleSelectAll = () => {
    if (selectedIds.size === paginatedData.length) {
      setSelectedIds(new Set())
    } else {
      setSelectedIds(new Set(paginatedData.map((item) => item.id)))
    }
  }

  const toggleSelect = (id: string) => {
    const newSelected = new Set(selectedIds)
    if (newSelected.has(id)) {
      newSelected.delete(id)
    } else {
      newSelected.add(id)
    }
    setSelectedIds(newSelected)
  }

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      const response = await fetch("/api/admin/instellingen", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: newStatus }),
      })
      const result = await response.json()

      if (!response.ok) throw new Error(result.error)

      setInstitutions((prev) =>
        prev.map((inst) => (inst.id === id ? { ...inst, status: newStatus } : inst))
      )

      toast({
        title: "Status bijgewerkt",
        description: `Status gewijzigd naar ${STATUS_OPTIONS.find((s) => s.value === newStatus)?.label}`,
      })
    } catch (error) {
      console.error("Error updating status:", error)
      toast({
        title: "Fout",
        description: "Kon status niet bijwerken",
        variant: "destructive",
      })
    }
  }

  const handleSaveEdit = async () => {
    if (!editingInstitution) return

    setSaving(true)
    try {
      const response = await fetch("/api/admin/instellingen", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingInstitution.id,
          naam_instelling: editingInstitution.naam_instelling,
          naam_contactpersoon: editingInstitution.naam_contactpersoon,
          email_contactpersoon: editingInstitution.email_contactpersoon,
          algemeen_email: editingInstitution.algemeen_email,
          website: editingInstitution.website,
          postadres: editingInstitution.postadres,
          bezoekadres: editingInstitution.bezoekadres,
          beschrijving_instelling: editingInstitution.beschrijving_instelling,
          beschrijving_activiteit: editingInstitution.beschrijving_activiteit,
          aantal_klassen_per_tijdslot: editingInstitution.aantal_klassen_per_tijdslot,
          tijdsduur_minuten: editingInstitution.tijdsduur_minuten,
          opmerkingen: editingInstitution.opmerkingen,
          status: editingInstitution.status,
        }),
      })
      const result = await response.json()

      if (!response.ok) throw new Error(result.error)

      setInstitutions((prev) =>
        prev.map((inst) => (inst.id === editingInstitution.id ? editingInstitution : inst))
      )

      toast({
        title: "Opgeslagen",
        description: "Instelling is bijgewerkt",
      })
      setEditingInstitution(null)
    } catch (error) {
      console.error("Error saving institution:", error)
      toast({
        title: "Fout",
        description: "Kon instelling niet opslaan",
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch("/api/admin/instellingen", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: [id] }),
      })
      const result = await response.json()

      if (!response.ok) throw new Error(result.error)

      setInstitutions((prev) => prev.filter((inst) => inst.id !== id))
      toast({
        title: "Verwijderd",
        description: "Instelling is verwijderd",
      })
    } catch (error) {
      console.error("Error deleting institution:", error)
      toast({
        title: "Fout",
        description: "Kon instelling niet verwijderen",
        variant: "destructive",
      })
    } finally {
      setDeletingInstitution(null)
    }
  }

  const handleBulkDelete = async () => {
    try {
      const response = await fetch("/api/admin/instellingen", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: Array.from(selectedIds) }),
      })
      const result = await response.json()

      if (!response.ok) throw new Error(result.error)

      setInstitutions((prev) => prev.filter((inst) => !selectedIds.has(inst.id)))
      setSelectedIds(new Set())
      toast({
        title: "Verwijderd",
        description: `${selectedIds.size} instelling(en) verwijderd`,
      })
    } catch (error) {
      console.error("Error bulk deleting:", error)
      toast({
        title: "Fout",
        description: "Kon instellingen niet verwijderen",
        variant: "destructive",
      })
    } finally {
      setBulkDeleteConfirm(false)
    }
  }

  const handleExport = () => {
    const csvContent = [
      ["Naam", "Contactpersoon", "Email", "Algemeen Email", "Website", "Bezoekadres", "Capaciteit", "Duur", "Status", "Aangemeld op"].join(","),
      ...filteredData.map((inst) =>
        [
          `"${inst.naam_instelling}"`,
          `"${inst.naam_contactpersoon}"`,
          `"${inst.email_contactpersoon}"`,
          `"${inst.algemeen_email || ""}"`,
          `"${inst.website || ""}"`,
          `"${inst.bezoekadres || ""}"`,
          inst.aantal_klassen_per_tijdslot,
          inst.tijdsduur_minuten,
          inst.status,
          new Date(inst.created_at).toLocaleDateString("nl-NL"),
        ].join(",")
      ),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    link.href = URL.createObjectURL(blob)
    link.download = `instellingen-${new Date().toISOString().split("T")[0]}.csv`
    link.click()
  }

  const formatAvailability = (beschikbaarheid: any) => {
    if (!beschikbaarheid) return "Geen beschikbaarheid opgegeven"
    if (Array.isArray(beschikbaarheid)) {
      return beschikbaarheid
        .map((slot: any) => `${slot.date}: ${slot.start_time} - ${slot.end_time}`)
        .join(", ")
    }
    if (typeof beschikbaarheid === "object") {
      return Object.entries(beschikbaarheid)
        .map(([date, times]) => `${date}: ${(times as string[]).join(", ")}`)
        .join("; ")
    }
    return String(beschikbaarheid)
  }

  const SortButton = ({ columnKey, children }: { columnKey: string; children: React.ReactNode }) => (
    <button
      onClick={() => handleSort(columnKey)}
      className="flex items-center gap-1 hover:text-pink-600 transition-colors font-semibold"
    >
      {children}
      {sortColumn === columnKey ? (
        sortDirection === "asc" ? (
          <ChevronUp className="h-4 w-4" />
        ) : (
          <ChevronDown className="h-4 w-4" />
        )
      ) : (
        <ChevronsUpDown className="h-4 w-4 text-gray-400" />
      )}
    </button>
  )

  if (loading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-amber-50 via-orange-50 to-rose-50 py-12 px-4 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-pink-500" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-amber-50 via-orange-50 to-rose-50 py-6 sm:py-12 px-3 sm:px-4">
      <div className="max-w-7xl mx-auto">
        <Button asChild variant="ghost" className="mb-6">
          <Link href="/admin/dashboard">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Terug naar Dashboard
          </Link>
        </Button>

        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">Instellingen Beheren</h1>
          <p className="text-gray-600">
            Overzicht van alle aangemelde culturele instellingen ({institutions.length} totaal)
          </p>
        </div>

        {/* Toolbar */}
        <Card className="p-4 mb-4">
          <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
            <div className="flex flex-col sm:flex-row gap-4 flex-1">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Zoek op naam, contactpersoon of email..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value)
                    setCurrentPage(1)
                  }}
                  className="pl-10"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value)
                  setCurrentPage(1)
                }}
                className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="all">Alle statussen</option>
                {STATUS_OPTIONS.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-2">
              {selectedIds.size > 0 && (
                <Button
                  variant="outline"
                  onClick={() => setBulkDeleteConfirm(true)}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Verwijder ({selectedIds.size})
                </Button>
              )}
              <Button variant="outline" onClick={handleExport}>
                <Download className="mr-2 h-4 w-4" />
                Exporteer CSV
              </Button>
            </div>
          </div>
        </Card>

        {/* Table */}
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-4 py-3 text-left">
                    <Checkbox
                      checked={paginatedData.length > 0 && selectedIds.size === paginatedData.length}
                      onCheckedChange={toggleSelectAll}
                    />
                  </th>
                  <th className="px-4 py-3 text-left text-sm">
                    <SortButton columnKey="naam_instelling">Instelling</SortButton>
                  </th>
                  <th className="px-4 py-3 text-left text-sm">
                    <SortButton columnKey="naam_contactpersoon">Contactpersoon</SortButton>
                  </th>
                  <th className="px-4 py-3 text-left text-sm">
                    <SortButton columnKey="email_contactpersoon">Email</SortButton>
                  </th>
                  <th className="px-4 py-3 text-left text-sm">
                    <SortButton columnKey="aantal_klassen_per_tijdslot">Capaciteit</SortButton>
                  </th>
                  <th className="px-4 py-3 text-left text-sm">
                    <SortButton columnKey="tijdsduur_minuten">Duur</SortButton>
                  </th>
                  <th className="px-4 py-3 text-left text-sm">
                    <SortButton columnKey="status">Status</SortButton>
                  </th>
                  <th className="px-4 py-3 text-left text-sm">
                    <SortButton columnKey="created_at">Aangemeld</SortButton>
                  </th>
                  <th className="px-4 py-3 text-right text-sm font-semibold">Acties</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {paginatedData.map((institution) => (
                  <tr key={institution.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <Checkbox
                        checked={selectedIds.has(institution.id)}
                        onCheckedChange={() => toggleSelect(institution.id)}
                      />
                    </td>
                    <td className="px-4 py-3 text-sm font-medium">{institution.naam_instelling}</td>
                    <td className="px-4 py-3 text-sm">{institution.naam_contactpersoon}</td>
                    <td className="px-4 py-3 text-sm">{institution.email_contactpersoon}</td>
                    <td className="px-4 py-3 text-sm">{institution.aantal_klassen_per_tijdslot} klassen</td>
                    <td className="px-4 py-3 text-sm">{institution.tijdsduur_minuten} min</td>
                    <td className="px-4 py-3 text-sm">
                      <select
                        value={institution.status}
                        onChange={(e) => handleStatusChange(institution.id, e.target.value)}
                        className={`px-2 py-1 rounded-full text-xs font-medium border-0 cursor-pointer ${
                          STATUS_OPTIONS.find((s) => s.value === institution.status)?.color
                        }`}
                      >
                        {STATUS_OPTIONS.map((status) => (
                          <option key={status.value} value={status.value}>
                            {status.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {new Date(institution.created_at).toLocaleDateString("nl-NL")}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setViewingInstitution(institution)}
                          title="Bekijken"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditingInstitution({ ...institution })}
                          title="Bewerken"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeletingInstitution(institution)}
                          className="text-red-600 hover:text-red-700"
                          title="Verwijderen"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="border-t px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-sm text-gray-600">
                Toont {startIndex + 1}-{Math.min(startIndex + itemsPerPage, sortedData.length)} van{" "}
                {sortedData.length} resultaten
              </div>
              <div className="flex gap-2 flex-wrap justify-center">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  Vorige
                </Button>
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let page: number
                  if (totalPages <= 5) {
                    page = i + 1
                  } else if (currentPage <= 3) {
                    page = i + 1
                  } else if (currentPage >= totalPages - 2) {
                    page = totalPages - 4 + i
                  } else {
                    page = currentPage - 2 + i
                  }
                  return (
                    <Button
                      key={page}
                      variant={currentPage === page ? "default" : "outline"}
                      size="sm"
                      onClick={() => setCurrentPage(page)}
                      className={currentPage === page ? "bg-pink-500 hover:bg-pink-600" : ""}
                    >
                      {page}
                    </Button>
                  )
                })}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                >
                  Volgende
                </Button>
              </div>
            </div>
          )}
        </Card>

        {filteredData.length === 0 && (
          <Card className="p-12 text-center mt-4">
            <p className="text-gray-500">Geen instellingen gevonden</p>
          </Card>
        )}

        {/* View Dialog */}
        <Dialog open={!!viewingInstitution} onOpenChange={() => setViewingInstitution(null)}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-xl">{viewingInstitution?.naam_instelling}</DialogTitle>
              <DialogDescription>Aangemeld op {viewingInstitution && new Date(viewingInstitution.created_at).toLocaleDateString("nl-NL")}</DialogDescription>
            </DialogHeader>
            {viewingInstitution && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-gray-500 text-sm">Contactpersoon</Label>
                    <p className="font-medium">{viewingInstitution.naam_contactpersoon}</p>
                  </div>
                  <div>
                    <Label className="text-gray-500 text-sm">Email contactpersoon</Label>
                    <p className="font-medium">{viewingInstitution.email_contactpersoon}</p>
                  </div>
                  <div>
                    <Label className="text-gray-500 text-sm">Algemeen email</Label>
                    <p className="font-medium">{viewingInstitution.algemeen_email || "-"}</p>
                  </div>
                  <div>
                    <Label className="text-gray-500 text-sm">Website</Label>
                    <p className="font-medium">
                      {viewingInstitution.website ? (
                        <a href={viewingInstitution.website} target="_blank" rel="noopener noreferrer" className="text-pink-600 hover:underline">
                          {viewingInstitution.website}
                        </a>
                      ) : "-"}
                    </p>
                  </div>
                  <div>
                    <Label className="text-gray-500 text-sm">Status</Label>
                    <p>
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          STATUS_OPTIONS.find((s) => s.value === viewingInstitution.status)?.color
                        }`}
                      >
                        {STATUS_OPTIONS.find((s) => s.value === viewingInstitution.status)?.label}
                      </span>
                    </p>
                  </div>
                </div>
                <div>
                  <Label className="text-gray-500 text-sm">Postadres</Label>
                  <p className="font-medium">{viewingInstitution.postadres || "-"}</p>
                </div>
                <div>
                  <Label className="text-gray-500 text-sm">Bezoekadres</Label>
                  <p className="font-medium">{viewingInstitution.bezoekadres || "-"}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-gray-500 text-sm">Capaciteit</Label>
                    <p className="font-medium">{viewingInstitution.aantal_klassen_per_tijdslot} klassen per tijdslot</p>
                  </div>
                  <div>
                    <Label className="text-gray-500 text-sm">Duur programma</Label>
                    <p className="font-medium">{viewingInstitution.tijdsduur_minuten} minuten</p>
                  </div>
                </div>
                <div>
                  <Label className="text-gray-500 text-sm">Beschrijving instelling</Label>
                  <p className="text-sm mt-1 whitespace-pre-wrap">{viewingInstitution.beschrijving_instelling}</p>
                </div>
                <div>
                  <Label className="text-gray-500 text-sm">Beschrijving activiteit</Label>
                  <p className="text-sm mt-1 whitespace-pre-wrap">{viewingInstitution.beschrijving_activiteit}</p>
                </div>
                <div>
                  <Label className="text-gray-500 text-sm">Beschikbaarheid</Label>
                  <p className="text-sm mt-1">{formatAvailability(viewingInstitution.beschikbaarheid)}</p>
                </div>
                {viewingInstitution.opmerkingen && (
                  <div>
                    <Label className="text-gray-500 text-sm">Opmerkingen</Label>
                    <p className="text-sm mt-1 whitespace-pre-wrap">{viewingInstitution.opmerkingen}</p>
                  </div>
                )}
                {viewingInstitution.logo_url && (
                  <div>
                    <Label className="text-gray-500 text-sm">Logo</Label>
                    <img
                      src={viewingInstitution.logo_url}
                      alt="Logo"
                      className="mt-2 max-w-[200px] max-h-[100px] object-contain"
                    />
                  </div>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Edit Dialog */}
        <Dialog open={!!editingInstitution} onOpenChange={() => setEditingInstitution(null)}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Instelling Bewerken</DialogTitle>
              <DialogDescription>Pas de gegevens aan en klik op opslaan</DialogDescription>
            </DialogHeader>
            {editingInstitution && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="edit-name">Naam instelling</Label>
                  <Input
                    id="edit-name"
                    value={editingInstitution.naam_instelling}
                    onChange={(e) =>
                      setEditingInstitution({ ...editingInstitution, naam_instelling: e.target.value })
                    }
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="edit-contact">Contactpersoon</Label>
                    <Input
                      id="edit-contact"
                      value={editingInstitution.naam_contactpersoon}
                      onChange={(e) =>
                        setEditingInstitution({ ...editingInstitution, naam_contactpersoon: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-email">Email contactpersoon</Label>
                    <Input
                      id="edit-email"
                      type="email"
                      value={editingInstitution.email_contactpersoon}
                      onChange={(e) =>
                        setEditingInstitution({ ...editingInstitution, email_contactpersoon: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="edit-general-email">Algemeen email</Label>
                  <Input
                    id="edit-general-email"
                    type="email"
                    value={editingInstitution.algemeen_email || ""}
                    onChange={(e) =>
                      setEditingInstitution({ ...editingInstitution, algemeen_email: e.target.value || null })
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="edit-website">Website</Label>
                  <Input
                    id="edit-website"
                    type="url"
                    value={editingInstitution.website || ""}
                    onChange={(e) =>
                      setEditingInstitution({ ...editingInstitution, website: e.target.value || null })
                    }
                    placeholder="https://www.instelling.nl"
                  />
                </div>
                <div>
                  <Label htmlFor="edit-postadres">Postadres</Label>
                  <Input
                    id="edit-postadres"
                    value={editingInstitution.postadres || ""}
                    onChange={(e) =>
                      setEditingInstitution({ ...editingInstitution, postadres: e.target.value || null })
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="edit-bezoekadres">Bezoekadres</Label>
                  <Input
                    id="edit-bezoekadres"
                    value={editingInstitution.bezoekadres || ""}
                    onChange={(e) =>
                      setEditingInstitution({ ...editingInstitution, bezoekadres: e.target.value || null })
                    }
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="edit-capacity">Capaciteit (klassen per tijdslot)</Label>
                    <Input
                      id="edit-capacity"
                      type="number"
                      min="1"
                      value={editingInstitution.aantal_klassen_per_tijdslot}
                      onChange={(e) =>
                        setEditingInstitution({
                          ...editingInstitution,
                          aantal_klassen_per_tijdslot: parseInt(e.target.value) || 1,
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-duration">Duur (minuten)</Label>
                    <select
                      id="edit-duration"
                      value={editingInstitution.tijdsduur_minuten}
                      onChange={(e) =>
                        setEditingInstitution({
                          ...editingInstitution,
                          tijdsduur_minuten: parseInt(e.target.value),
                        })
                      }
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    >
                      <option value={60}>60 minuten</option>
                      <option value={75}>75 minuten</option>
                      <option value={90}>90 minuten</option>
                    </select>
                  </div>
                </div>
                <div>
                  <Label htmlFor="edit-status">Status</Label>
                  <select
                    id="edit-status"
                    value={editingInstitution.status}
                    onChange={(e) =>
                      setEditingInstitution({ ...editingInstitution, status: e.target.value })
                    }
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status.value} value={status.value}>
                        {status.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label htmlFor="edit-description">Beschrijving instelling</Label>
                  <Textarea
                    id="edit-description"
                    value={editingInstitution.beschrijving_instelling}
                    onChange={(e) =>
                      setEditingInstitution({ ...editingInstitution, beschrijving_instelling: e.target.value })
                    }
                    rows={3}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-activity">Beschrijving activiteit</Label>
                  <Textarea
                    id="edit-activity"
                    value={editingInstitution.beschrijving_activiteit}
                    onChange={(e) =>
                      setEditingInstitution({ ...editingInstitution, beschrijving_activiteit: e.target.value })
                    }
                    rows={3}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-comments">Opmerkingen</Label>
                  <Textarea
                    id="edit-comments"
                    value={editingInstitution.opmerkingen || ""}
                    onChange={(e) =>
                      setEditingInstitution({ ...editingInstitution, opmerkingen: e.target.value || null })
                    }
                    rows={2}
                  />
                </div>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditingInstitution(null)}>
                <X className="mr-2 h-4 w-4" />
                Annuleren
              </Button>
              <Button onClick={handleSaveEdit} disabled={saving} className="bg-pink-500 hover:bg-pink-600">
                {saving ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Check className="mr-2 h-4 w-4" />
                )}
                Opslaan
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation */}
        <AlertDialog open={!!deletingInstitution} onOpenChange={() => setDeletingInstitution(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Weet je het zeker?</AlertDialogTitle>
              <AlertDialogDescription>
                Je staat op het punt om &quot;{deletingInstitution?.naam_instelling}&quot; te verwijderen. Deze actie kan
                niet ongedaan worden gemaakt.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Annuleren</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => deletingInstitution && handleDelete(deletingInstitution.id)}
                className="bg-red-500 hover:bg-red-600"
              >
                Verwijderen
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Bulk Delete Confirmation */}
        <AlertDialog open={bulkDeleteConfirm} onOpenChange={setBulkDeleteConfirm}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Weet je het zeker?</AlertDialogTitle>
              <AlertDialogDescription>
                Je staat op het punt om {selectedIds.size} instelling(en) te verwijderen. Deze actie kan niet ongedaan
                worden gemaakt.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Annuleren</AlertDialogCancel>
              <AlertDialogAction onClick={handleBulkDelete} className="bg-red-500 hover:bg-red-600">
                Verwijderen
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  )
}
