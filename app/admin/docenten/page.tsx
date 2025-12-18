"use client"

import { useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ArrowLeft, Loader2, Eye, Pencil, Trash2, X, Check, Search, Download, ChevronUp, ChevronDown, ChevronsUpDown, Users } from "lucide-react"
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

interface ClassInfo {
  name?: string
  naam?: string
  studentCount?: string
  student_count?: string
  year?: string
  jaar?: string
  customYear?: string
  previousParticipation?: string
  previousVisits?: string[]
  previous_visits?: string[]
  mentorAttending?: boolean
}

interface Teacher {
  id: string
  naam_docent: string
  functie: string
  college: string
  opleiding: string
  adres_opleiding: string
  email_docent: string
  klassen: ClassInfo[]
  voorkeuren: {
    selectedDay?: string
    selected_day?: string
    activityCount?: number
    aantal_activiteiten?: number
    dayPart?: string
    day_part?: string
  }
  status: string
  created_at: string
  updated_at: string
}

const STATUS_OPTIONS = [
  { value: "pending", label: "In behandeling", color: "bg-yellow-100 text-yellow-700" },
  { value: "confirmed", label: "Bevestigd", color: "bg-green-100 text-green-700" },
  { value: "cancelled", label: "Geannuleerd", color: "bg-red-100 text-red-700" },
]

const COLLEGES = [
  "Hout en Meubileringscollege",
  "Mediacollege Amsterdam",
  "MBO College Amstelland",
  "MBO College Airport",
  "MBO College Almere",
  "MBO College Almere Poort",
  "MBO College Centrum",
  "MBO College Hilversum",
  "MBO College Lelystad",
  "MBO College Noord",
  "MBO College West",
  "MBO College Westpoort",
  "MBO College Zuid",
  "MBO College Zuidoost",
]

const DAYS = [
  { value: "monday", label: "Maandag 31 augustus 2026" },
  { value: "tuesday", label: "Dinsdag 1 september 2026" },
  { value: "wednesday", label: "Woensdag 2 september 2026" },
  { value: "thursday", label: "Donderdag 3 september 2026" },
  { value: "friday", label: "Vrijdag 4 september 2026" },
]

export default function AdminDocentenPage() {
  const { toast } = useToast()
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [sortColumn, setSortColumn] = useState<string | null>("created_at")
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc")
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [currentPage, setCurrentPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [collegeFilter, setCollegeFilter] = useState<string>("all")
  const itemsPerPage = 10

  // Modal states
  const [viewingTeacher, setViewingTeacher] = useState<Teacher | null>(null)
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null)
  const [deletingTeacher, setDeletingTeacher] = useState<Teacher | null>(null)
  const [bulkDeleteConfirm, setBulkDeleteConfirm] = useState(false)
  const [saving, setSaving] = useState(false)

  const fetchTeachers = useCallback(async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/admin/docenten")
      const result = await response.json()

      if (!response.ok) throw new Error(result.error)
      setTeachers(result.data || [])
    } catch (error) {
      console.error("Error fetching teachers:", error)
      toast({
        title: "Fout",
        description: "Kon docenten niet ophalen",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }, [toast])

  useEffect(() => {
    fetchTeachers()
  }, [fetchTeachers])

  // Helper functions
  const getClassName = (cls: ClassInfo) => cls.name || cls.naam || "Onbekend"
  const getStudentCount = (cls: ClassInfo) => cls.studentCount || cls.student_count || ""
  const getClassYear = (cls: ClassInfo) => cls.year || cls.jaar || cls.customYear || ""
  const getSelectedDay = (voorkeuren: Teacher["voorkeuren"]) => voorkeuren?.selectedDay || voorkeuren?.selected_day || ""
  const getActivityCount = (voorkeuren: Teacher["voorkeuren"]) => voorkeuren?.activityCount || voorkeuren?.aantal_activiteiten || 1
  const getDayPart = (voorkeuren: Teacher["voorkeuren"]) => voorkeuren?.dayPart || voorkeuren?.day_part || ""

  const getTotalStudents = (klassen: ClassInfo[]) => {
    if (!Array.isArray(klassen)) return 0
    return klassen.reduce((total, cls) => {
      const count = getStudentCount(cls)
      if (count === "<20") return total + 18
      if (count === "<25") return total + 23
      if (count === "<30") return total + 28
      return total
    }, 0)
  }

  const formatDayLabel = (dayValue: string) => {
    const day = DAYS.find((d) => d.value === dayValue)
    return day?.label || dayValue || "-"
  }

  // Filter and sort data
  const filteredData = teachers.filter((item) => {
    const matchesSearch = [
      item.naam_docent,
      item.email_docent,
      item.college,
      item.opleiding,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(searchQuery.toLowerCase())

    const matchesStatus = statusFilter === "all" || item.status === statusFilter
    const matchesCollege = collegeFilter === "all" || item.college === collegeFilter

    return matchesSearch && matchesStatus && matchesCollege
  })

  const sortedData = [...filteredData].sort((a, b) => {
    if (!sortColumn) return 0
    let aValue: any = a[sortColumn as keyof Teacher]
    let bValue: any = b[sortColumn as keyof Teacher]
    
    // Special handling for computed columns
    if (sortColumn === "klassen_count") {
      aValue = Array.isArray(a.klassen) ? a.klassen.length : 0
      bValue = Array.isArray(b.klassen) ? b.klassen.length : 0
    }
    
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
      const response = await fetch("/api/admin/docenten", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: newStatus }),
      })
      const result = await response.json()

      if (!response.ok) throw new Error(result.error)

      setTeachers((prev) =>
        prev.map((teacher) => (teacher.id === id ? { ...teacher, status: newStatus } : teacher))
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
    if (!editingTeacher) return

    setSaving(true)
    try {
      const response = await fetch("/api/admin/docenten", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingTeacher.id,
          naam_docent: editingTeacher.naam_docent,
          functie: editingTeacher.functie,
          college: editingTeacher.college,
          opleiding: editingTeacher.opleiding,
          adres_opleiding: editingTeacher.adres_opleiding,
          email_docent: editingTeacher.email_docent,
          klassen: editingTeacher.klassen,
          voorkeuren: editingTeacher.voorkeuren,
          status: editingTeacher.status,
        }),
      })
      const result = await response.json()

      if (!response.ok) throw new Error(result.error)

      setTeachers((prev) =>
        prev.map((teacher) => (teacher.id === editingTeacher.id ? editingTeacher : teacher))
      )

      toast({
        title: "Opgeslagen",
        description: "Aanmelding is bijgewerkt",
      })
      setEditingTeacher(null)
    } catch (error) {
      console.error("Error saving reg:", error)
      toast({
        title: "Fout",
        description: "Kon aanmelding niet opslaan",
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch("/api/admin/docenten", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: [id] }),
      })
      const result = await response.json()

      if (!response.ok) throw new Error(result.error)

      setTeachers((prev) => prev.filter((teacher) => teacher.id !== id))
      toast({
        title: "Verwijderd",
        description: "Aanmelding is verwijderd",
      })
    } catch (error) {
      console.error("Error deleting reg:", error)
      toast({
        title: "Fout",
        description: "Kon aanmelding niet verwijderen",
        variant: "destructive",
      })
    } finally {
      setDeletingTeacher(null)
    }
  }

  const handleBulkDelete = async () => {
    try {
      const response = await fetch("/api/admin/docenten", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: Array.from(selectedIds) }),
      })
      const result = await response.json()

      if (!response.ok) throw new Error(result.error)

      setTeachers((prev) => prev.filter((teacher) => !selectedIds.has(teacher.id)))
      setSelectedIds(new Set())
      toast({
        title: "Verwijderd",
        description: `${selectedIds.size} docent(en) verwijderd`,
      })
    } catch (error) {
      console.error("Error bulk deleting:", error)
      toast({
        title: "Fout",
        description: "Kon docenten niet verwijderen",
        variant: "destructive",
      })
    } finally {
      setBulkDeleteConfirm(false)
    }
  }

  const handleExport = () => {
    const csvContent = [
      ["Naam", "Functie", "College", "Opleiding", "Email", "Adres", "Aantal Klassen", "Totaal Studenten", "Gekozen Dag", "Status", "Aangemeld op"].join(","),
      ...filteredData.map((teacher) =>
        [
          `"${teacher.naam_docent}"`,
          `"${teacher.functie}"`,
          `"${teacher.college}"`,
          `"${teacher.opleiding}"`,
          `"${teacher.email_docent}"`,
          `"${teacher.adres_opleiding}"`,
          Array.isArray(teacher.klassen) ? teacher.klassen.length : 0,
          getTotalStudents(teacher.klassen),
          `"${formatDayLabel(getSelectedDay(teacher.voorkeuren))}"`,
          teacher.status,
          new Date(teacher.created_at).toLocaleDateString("nl-NL"),
        ].join(",")
      ),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    link.href = URL.createObjectURL(blob)
    link.download = `docenten-${new Date().toISOString().split("T")[0]}.csv`
    link.click()
  }

  const SortButton = ({ columnKey, children }: { columnKey: string; children: React.ReactNode }) => (
    <button
      onClick={() => handleSort(columnKey)}
      className="flex items-center gap-1 hover:text-yellow-600 transition-colors font-semibold"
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

  // Get unique colleges for filter
  const uniqueColleges = [...new Set(teachers.map((t) => t.college))].filter(Boolean).sort()

  if (loading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-amber-50 via-orange-50 to-rose-50 py-12 px-4 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-yellow-500" />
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
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">Docenten Beheren</h1>
          <p className="text-gray-600">
            Overzicht van alle aangemelde docenten en hun klassen ({teachers.length} totaal)
          </p>
        </div>

        {/* Toolbar */}
        <Card className="p-4 mb-4">
          <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
            <div className="flex flex-col sm:flex-row gap-4 flex-1">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Zoek op naam, college of email..."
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
              <select
                value={collegeFilter}
                onChange={(e) => {
                  setCollegeFilter(e.target.value)
                  setCurrentPage(1)
                }}
                className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="all">Alle colleges</option>
                {uniqueColleges.map((college) => (
                  <option key={college} value={college}>
                    {college}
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
                    <SortButton columnKey="naam_docent">Naam</SortButton>
                  </th>
                  <th className="px-4 py-3 text-left text-sm">
                    <SortButton columnKey="functie">Functie</SortButton>
                  </th>
                  <th className="px-4 py-3 text-left text-sm">
                    <SortButton columnKey="college">College</SortButton>
                  </th>
                  <th className="px-4 py-3 text-left text-sm">
                    <SortButton columnKey="email_docent">Email</SortButton>
                  </th>
                  <th className="px-4 py-3 text-left text-sm">
                    <SortButton columnKey="klassen_count">Klassen</SortButton>
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Dag</th>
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
                {paginatedData.map((teacher) => (
                  <tr key={teacher.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <Checkbox
                        checked={selectedIds.has(teacher.id)}
                        onCheckedChange={() => toggleSelect(teacher.id)}
                      />
                    </td>
                    <td className="px-4 py-3 text-sm font-medium">{teacher.naam_docent}</td>
                    <td className="px-4 py-3 text-sm">{teacher.functie}</td>
                    <td className="px-4 py-3 text-sm">{teacher.college}</td>
                    <td className="px-4 py-3 text-sm">{teacher.email_docent}</td>
                    <td className="px-4 py-3 text-sm">
                      <span className="flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {Array.isArray(teacher.klassen) ? teacher.klassen.length : 0} ({getTotalStudents(teacher.klassen)} studenten)
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {formatDayLabel(getSelectedDay(teacher.voorkeuren)).split(" ")[0]}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <select
                        value={teacher.status}
                        onChange={(e) => handleStatusChange(teacher.id, e.target.value)}
                        className={`px-2 py-1 rounded-full text-xs font-medium border-0 cursor-pointer ${
                          STATUS_OPTIONS.find((s) => s.value === teacher.status)?.color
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
                      {new Date(teacher.created_at).toLocaleDateString("nl-NL")}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setViewingTeacher(teacher)}
                          title="Bekijken"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditingTeacher({ ...teacher })}
                          title="Bewerken"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeletingTeacher(teacher)}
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
                      className={currentPage === page ? "bg-yellow-500 hover:bg-yellow-600" : ""}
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
            <p className="text-gray-500">Geen docenten gevonden</p>
          </Card>
        )}

        {/* View Dialog */}
        <Dialog open={!!viewingTeacher} onOpenChange={() => setViewingTeacher(null)}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-xl">{viewingTeacher?.naam_docent}</DialogTitle>
              <DialogDescription>Aangemeld op {viewingTeacher && new Date(viewingTeacher.created_at).toLocaleDateString("nl-NL")}</DialogDescription>
            </DialogHeader>
            {viewingTeacher && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-gray-500 text-sm">Functie</Label>
                    <p className="font-medium">{viewingTeacher.functie}</p>
                  </div>
                  <div>
                    <Label className="text-gray-500 text-sm">Email</Label>
                    <p className="font-medium">{viewingTeacher.email_docent}</p>
                  </div>
                  <div>
                    <Label className="text-gray-500 text-sm">College</Label>
                    <p className="font-medium">{viewingTeacher.college}</p>
                  </div>
                  <div>
                    <Label className="text-gray-500 text-sm">Opleiding</Label>
                    <p className="font-medium">{viewingTeacher.opleiding}</p>
                  </div>
                </div>
                <div>
                  <Label className="text-gray-500 text-sm">Adres opleiding</Label>
                  <p className="font-medium">{viewingTeacher.adres_opleiding}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-gray-500 text-sm">Gekozen dag</Label>
                    <p className="font-medium">{formatDayLabel(getSelectedDay(viewingTeacher.voorkeuren))}</p>
                  </div>
                  <div>
                    <Label className="text-gray-500 text-sm">Aantal activiteiten</Label>
                    <p className="font-medium">{getActivityCount(viewingTeacher.voorkeuren)}</p>
                  </div>
                </div>
                {getActivityCount(viewingTeacher.voorkeuren) === 1 && getDayPart(viewingTeacher.voorkeuren) && (
                  <div>
                    <Label className="text-gray-500 text-sm">Dagdeel</Label>
                    <p className="font-medium">
                      {getDayPart(viewingTeacher.voorkeuren) === "morning" ? "Ochtend" : "Middag"}
                    </p>
                  </div>
                )}
                <div>
                  <Label className="text-gray-500 text-sm">Status</Label>
                  <p>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        STATUS_OPTIONS.find((s) => s.value === viewingTeacher.status)?.color
                      }`}
                    >
                      {STATUS_OPTIONS.find((s) => s.value === viewingTeacher.status)?.label}
                    </span>
                  </p>
                </div>
                
                {/* Classes */}
                <div className="pt-4 border-t">
                  <Label className="text-gray-500 text-sm mb-3 block">
                    Klassen ({Array.isArray(viewingTeacher.klassen) ? viewingTeacher.klassen.length : 0})
                  </Label>
                  <div className="space-y-3">
                    {Array.isArray(viewingTeacher.klassen) && viewingTeacher.klassen.map((cls, idx) => (
                      <Card key={idx} className="p-3 bg-gray-50">
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div>
                            <span className="text-gray-500">Naam:</span>{" "}
                            <span className="font-medium">{getClassName(cls)}</span>
                          </div>
                          <div>
                            <span className="text-gray-500">Studenten:</span>{" "}
                            <span className="font-medium">{getStudentCount(cls)}</span>
                          </div>
                          <div>
                            <span className="text-gray-500">Leerjaar:</span>{" "}
                            <span className="font-medium">{getClassYear(cls)}</span>
                          </div>
                          <div>
                            <span className="text-gray-500">Mentor mee:</span>{" "}
                            <span className="font-medium">{cls.mentorAttending ? "Ja" : "Nee"}</span>
                          </div>
                        </div>
                        {((cls.previousVisits && cls.previousVisits.length > 0) || (cls.previous_visits && cls.previous_visits.length > 0)) && (
                          <div className="mt-2 text-sm">
                            <span className="text-gray-500">Eerdere bezoeken:</span>{" "}
                            <span className="font-medium">
                              {(cls.previousVisits || cls.previous_visits)?.join(", ")}
                            </span>
                          </div>
                        )}
                      </Card>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Edit Dialog */}
        <Dialog open={!!editingTeacher} onOpenChange={() => setEditingTeacher(null)}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Docent Bewerken</DialogTitle>
              <DialogDescription>Pas de gegevens aan en klik op opslaan</DialogDescription>
            </DialogHeader>
            {editingTeacher && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="edit-name">Naam docent</Label>
                    <Input
                      id="edit-name"
                      value={editingTeacher.naam_docent}
                      onChange={(e) =>
                        setEditingTeacher({ ...editingTeacher, naam_docent: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-function">Functie</Label>
                    <Input
                      id="edit-function"
                      value={editingTeacher.functie}
                      onChange={(e) =>
                        setEditingTeacher({ ...editingTeacher, functie: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="edit-email">Email</Label>
                  <Input
                    id="edit-email"
                    type="email"
                    value={editingTeacher.email_docent}
                    onChange={(e) =>
                      setEditingTeacher({ ...editingTeacher, email_docent: e.target.value })
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="edit-college">College</Label>
                  <select
                    id="edit-college"
                    value={editingTeacher.college}
                    onChange={(e) =>
                      setEditingTeacher({ ...editingTeacher, college: e.target.value })
                    }
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    {COLLEGES.map((college) => (
                      <option key={college} value={college}>
                        {college}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label htmlFor="edit-opleiding">Opleiding</Label>
                  <Input
                    id="edit-opleiding"
                    value={editingTeacher.opleiding}
                    onChange={(e) =>
                      setEditingTeacher({ ...editingTeacher, opleiding: e.target.value })
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="edit-address">Adres opleiding</Label>
                  <Input
                    id="edit-address"
                    value={editingTeacher.adres_opleiding}
                    onChange={(e) =>
                      setEditingTeacher({ ...editingTeacher, adres_opleiding: e.target.value })
                    }
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="edit-day">Gekozen dag</Label>
                    <select
                      id="edit-day"
                      value={getSelectedDay(editingTeacher.voorkeuren)}
                      onChange={(e) =>
                        setEditingTeacher({
                          ...editingTeacher,
                          voorkeuren: { ...editingTeacher.voorkeuren, selectedDay: e.target.value },
                        })
                      }
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    >
                      {DAYS.map((day) => (
                        <option key={day.value} value={day.value}>
                          {day.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <Label htmlFor="edit-activities">Aantal activiteiten</Label>
                    <select
                      id="edit-activities"
                      value={getActivityCount(editingTeacher.voorkeuren)}
                      onChange={(e) =>
                        setEditingTeacher({
                          ...editingTeacher,
                          voorkeuren: { ...editingTeacher.voorkeuren, activityCount: parseInt(e.target.value) },
                        })
                      }
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    >
                      <option value={1}>1 activiteit</option>
                      <option value={2}>2 activiteiten</option>
                    </select>
                  </div>
                </div>
                <div>
                  <Label htmlFor="edit-status">Status</Label>
                  <select
                    id="edit-status"
                    value={editingTeacher.status}
                    onChange={(e) =>
                      setEditingTeacher({ ...editingTeacher, status: e.target.value })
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
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditingTeacher(null)}>
                <X className="mr-2 h-4 w-4" />
                Annuleren
              </Button>
              <Button onClick={handleSaveEdit} disabled={saving} className="bg-yellow-500 hover:bg-yellow-600">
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
        <AlertDialog open={!!deletingTeacher} onOpenChange={() => setDeletingTeacher(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Weet je het zeker?</AlertDialogTitle>
              <AlertDialogDescription>
                Je staat op het punt om &quot;{deletingTeacher?.naam_docent}&quot; te verwijderen. Deze actie kan
                niet ongedaan worden gemaakt.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Annuleren</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => deletingTeacher && handleDelete(deletingTeacher.id)}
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
                Je staat op het punt om {selectedIds.size} docent(en) te verwijderen. Deze actie kan niet ongedaan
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
