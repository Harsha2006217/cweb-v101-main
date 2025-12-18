/**
 * API Route: /api/admin/stats
 * 
 * Doel: Ophalen van dashboard statistieken voor het admin dashboard
 * 
 * Retourneert:
 * - Aantal instellingen (totaal en per status)
 * - Aantal docenten (totaal en per status)
 * - Aantal klassen (geteld uit docenten aanmeldingen)
 * - Totaal aantal studenten (geschat uit klassen)
 * - Recente aanmeldingen (laatste 5)
 * - Wekelijkse groei statistieken
 */

import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import { cookies } from "next/headers"

// Supabase admin client voor server-side operaties
function getSupabaseAdmin() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseServiceKey) {
    return null
  }

  return createClient(supabaseUrl, supabaseServiceKey)
}

// Interface voor klas data uit de JSONB kolom
interface KlasData {
  naam?: string
  name?: string
  student_count?: number | string
  studentCount?: number | string
}

// Bereken het aantal studenten uit een student_count waarde
// Ondersteunt zowel getallen als ranges zoals "<25", "25-50", etc.
function parseStudentCount(count: number | string | undefined): number {
  if (typeof count === "number") return count
  if (typeof count === "string") {
    // Verwijder niet-numerieke karakters en parse
    const cleaned = count.replace(/[<>]/g, "").trim()
    if (cleaned.includes("-")) {
      // Range: neem het gemiddelde
      const [min, max] = cleaned.split("-").map(Number)
      return Math.round((min + max) / 2)
    }
    return parseInt(cleaned) || 25 // Default naar 25 als parsing faalt
  }
  return 25 // Default klasgrootte
}

export async function GET() {
  try {
    const supabase = getSupabaseAdmin()
    
    if (!supabase) {
      return NextResponse.json(
        { error: "Database niet geconfigureerd" },
        { status: 500 }
      )
    }

    // Haal alle statistieken parallel op voor snelheid
    const [
      institutionsResult,
      teachersResult,
      institutionsWeekResult,
      teachersWeekResult,
      recentInstitutionsResult,
      recentTeachersResult,
    ] = await Promise.all([
      // Totaal aantal instellingen
      supabase
        .from("culturele_instellingen")
        .select("id, status", { count: "exact" }),
      
      // Totaal aantal docenten met klassen data
      supabase
        .from("docenten_aanmeldingen")
        .select("id, status, klassen", { count: "exact" }),
      
      // Instellingen aangemeld deze week
      supabase
        .from("culturele_instellingen")
        .select("id", { count: "exact" })
        .gte("created_at", new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()),
      
      // Docenten aangemeld deze week
      supabase
        .from("docenten_aanmeldingen")
        .select("id, klassen", { count: "exact" })
        .gte("created_at", new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()),
      
      // Laatste 3 instellingen
      supabase
        .from("culturele_instellingen")
        .select("id, naam_instelling, created_at")
        .order("created_at", { ascending: false })
        .limit(3),
      
      // Laatste 3 docenten
      supabase
        .from("docenten_aanmeldingen")
        .select("id, naam_docent, college, created_at")
        .order("created_at", { ascending: false })
        .limit(3),
    ])

    // Tel instellingen per status
    const institutions = institutionsResult.data || []
    const totalInstitutions = institutions.length
    const approvedInstitutions = institutions.filter(i => i.status === "approved").length
    const pendingInstitutions = institutions.filter(i => i.status === "pending").length

    // Tel docenten per status en bereken klassen/studenten
    const teachers = teachersResult.data || []
    const totalTeachers = teachers.length
    const confirmedTeachers = teachers.filter(t => t.status === "confirmed").length
    const pendingTeachers = teachers.filter(t => t.status === "pending").length

    // Tel totaal aantal klassen en studenten
    let totalClasses = 0
    let totalStudents = 0

    teachers.forEach(teacher => {
      const klassen = teacher.klassen as KlasData[] | null
      if (Array.isArray(klassen)) {
        totalClasses += klassen.length
        klassen.forEach(klas => {
          const studentCount = klas.student_count || klas.studentCount
          totalStudents += parseStudentCount(studentCount)
        })
      }
    })

    // Bereken wekelijkse groei
    const institutionsThisWeek = institutionsWeekResult.count || 0
    const teachersThisWeek = teachersWeekResult.count || 0
    
    // Tel klassen en studenten deze week
    let classesThisWeek = 0
    let studentsThisWeek = 0
    
    const teachersWeek = teachersWeekResult.data || []
    teachersWeek.forEach(teacher => {
      const klassen = teacher.klassen as KlasData[] | null
      if (Array.isArray(klassen)) {
        classesThisWeek += klassen.length
        klassen.forEach(klas => {
          const studentCount = klas.student_count || klas.studentCount
          studentsThisWeek += parseStudentCount(studentCount)
        })
      }
    })

    // Combineer recente aanmeldingen en sorteer op datum
    const recentInstitutions = (recentInstitutionsResult.data || []).map(inst => ({
      type: "institution" as const,
      id: inst.id,
      name: inst.naam_instelling,
      subtitle: null,
      created_at: inst.created_at,
    }))

    const recentTeachers = (recentTeachersResult.data || []).map(teacher => ({
      type: "teacher" as const,
      id: teacher.id,
      name: teacher.naam_docent,
      subtitle: teacher.college,
      created_at: teacher.created_at,
    }))

    // Combineer en sorteer op datum (nieuwste eerst)
    const recentActivity = [...recentInstitutions, ...recentTeachers]
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 5)
      .map(item => ({
        ...item,
        timeAgo: getTimeAgo(new Date(item.created_at)),
      }))

    return NextResponse.json({
      success: true,
      stats: {
        // Hoofd statistieken
        institutions: totalInstitutions,
        institutionsApproved: approvedInstitutions,
        institutionsPending: pendingInstitutions,
        teachers: totalTeachers,
        teachersConfirmed: confirmedTeachers,
        teachersPending: pendingTeachers,
        classes: totalClasses,
        totalStudents: totalStudents,
        
        // Wekelijkse groei
        growth: {
          institutions: institutionsThisWeek,
          teachers: teachersThisWeek,
          classes: classesThisWeek,
          students: studentsThisWeek,
        },
      },
      recentActivity,
    })
  } catch (error) {
    console.error("Error fetching stats:", error)
    return NextResponse.json(
      { error: "Er is een fout opgetreden bij het ophalen van statistieken" },
      { status: 500 }
    )
  }
}

// Helper functie om relatieve tijd te berekenen
function getTimeAgo(date: Date): string {
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / (1000 * 60))
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  if (diffMins < 1) return "Zojuist"
  if (diffMins < 60) return `${diffMins} ${diffMins === 1 ? "minuut" : "minuten"} geleden`
  if (diffHours < 24) return `${diffHours} ${diffHours === 1 ? "uur" : "uur"} geleden`
  if (diffDays === 1) return "1 dag geleden"
  if (diffDays < 7) return `${diffDays} dagen geleden`
  if (diffDays < 14) return "1 week geleden"
  return `${Math.floor(diffDays / 7)} weken geleden`
}
