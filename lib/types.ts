export type College =
  | "Hout en Meubileringscollege"
  | "Mediacollege Amsterdam"
  | "MBO College Amstelland"
  | "MBO College Airport"
  | "MBO College Almere"
  | "MBO College Almere Poort"
  | "MBO College Centrum"
  | "MBO College Hilversum"
  | "MBO College Lelystad"
  | "MBO College Noord"
  | "MBO College West"
  | "MBO College Westpoort"
  | "MBO College Zuid"
  | "MBO College Zuidoost"

export type StudentCount = "<20" | "<25" | "<30"

export type ClassYear = "1" | "2" | "3" | "4" | "anders"

export type ProgramDuration = 60 | 75 | 90

export type Day = "monday" | "tuesday" | "wednesday" | "thursday" | "friday"

export type DayPart = "morning" | "afternoon"

export type InstitutionStatus = "pending" | "approved" | "rejected"

export type TeacherStatus = "pending" | "confirmed" | "cancelled"

export type ContactMessageStatus = "new" | "read" | "replied"

// =============================================================================
// Database Types (matching actual Supabase schema with Dutch column names)
// =============================================================================

// Culturele instellingen (Cultural institutions)
export interface CultureleInstelling {
  id: string
  naam_instelling: string
  naam_contactpersoon: string
  email_contactpersoon: string
  algemeen_email: string | null
  website: string | null
  logo_url: string | null
  postadres: {
    postStreet: string
    postNumber: string
    postPostcode: string
    postCity: string
  } | null
  bezoekadres: {
    visitStreet: string
    visitNumber: string
    visitPostcode: string
    visitCity: string
  } | null
  same_address: boolean
  address_unknown: boolean
  beschrijving_instelling: string
  beschrijving_activiteit: string
  aantal_klassen_per_tijdslot: number // DEPRECATED: use max_studenten_per_tijdslot
  max_studenten_per_tijdslot: number
  activiteiten: InstitutionActivity[]
  tijdsduur_minuten: ProgramDuration
  beschikbaarheid: InstitutionAvailabilitySlot[]
  opmerkingen: string | null
  edit_token: string | null
  status: InstitutionStatus
  created_at: string
  updated_at: string
}

// Institution activity (for multiple activities per institution)
export interface InstitutionActivity {
  id: string
  naam: string
  beschrijving: string
  tijdsduur_minuten: number
  max_studenten: number
}

export interface InstitutionAvailabilitySlot {
  date: string
  start_time: string
  end_time: string
  activity_id?: string // Reference to specific activity
  max_studenten?: number // Override per slot
}

// Docenten aanmeldingen (Teacher registrations)
export interface DocentAanmelding {
  id: string
  naam_docent: string
  functie: string
  college: string
  opleiding: string
  adres_opleiding: string
  email_docent: string
  klassen: KlasInfo[]
  voorkeuren: DocentVoorkeuren
  edit_token: string | null
  status: TeacherStatus
  created_at: string
  updated_at: string
}

export interface KlasInfo {
  name: string
  studentCount: StudentCount
  year: string
  previousParticipation: boolean
  previousVisits: string[]
  mentorAttending: boolean
  mentorName?: string
  mentorPhone?: string
  mentorEmail?: string
}

// Selected day preference for multi-day selection
export interface SelectedDayPreference {
  day: Day
  activityCount: 1 | 2
  dayPart: DayPart | "both" | null
}

export interface DocentVoorkeuren {
  // Legacy single-day format (deprecated, kept for backwards compatibility)
  selectedDay?: Day
  activityCount?: 1 | 2
  dayPart?: DayPart | null
  // New multi-day format
  selectedDays?: SelectedDayPreference[]
}

// Programma (Generated schedule)
export interface Programma {
  id: string
  klas_id: string
  instelling_id: string
  dag: string
  tijdstip: string
  activiteit_nummer: 1 | 2
  created_at: string
}

// Contact messages
export interface ContactMessage {
  id: string
  name: string
  email: string
  subject: string
  message: string
  status: ContactMessageStatus
  created_at: string
}

// Newsletter subscriptions
export interface NewsletterSubscription {
  id: string
  email: string
  subscribed_at: string
  is_active: boolean
}

// Analytics events
export interface AnalyticsEvent {
  id: string
  event_type: string
  event_data: Record<string, any> | null
  user_agent: string | null
  ip_address: string | null
  created_at: string
}

// Admin users
export interface AdminUser {
  id: string
  email: string
  role: "admin" | "super_admin"
  created_at: string
}

// Admin profiles
export interface AdminProfile {
  id: string
  email: string
  full_name: string | null
  role: string
  created_at: string
  updated_at: string
}

// Site content
export interface SiteContent {
  id: string
  key: string
  content: string
  section: string
  updated_by: string | null
  updated_at: string
}

// =============================================================================
// Legacy/Alias Types (for backwards compatibility with existing code)
// =============================================================================

/** @deprecated Use CultureleInstelling instead */
export interface Institution {
  id: string
  name: string
  naam_instelling?: string
  contact_person: string
  naam_contactpersoon?: string
  email: string
  email_contactpersoon?: string
  algemeen_email?: string | null
  logo_url: string | null
  postal_address?: string | null
  postadres?: string | null
  visit_address: string
  bezoekadres?: string | null
  description: string
  beschrijving_instelling?: string
  activity_description: string
  beschrijving_activiteit?: string
  capacity_per_slot: number
  aantal_klassen_per_tijdslot?: number
  program_duration: ProgramDuration
  tijdsduur_minuten?: ProgramDuration
  beschikbaarheid?: InstitutionAvailabilitySlot[]
  comments: string | null
  opmerkingen?: string | null
  edit_token: string
  status?: InstitutionStatus
  created_at: string
  updated_at: string
}

/** @deprecated Use DocentAanmelding instead */
export interface Teacher {
  id: string
  name: string
  naam_docent?: string
  function: string
  functie?: string
  college: string
  program: string
  opleiding?: string
  address: string
  adres_opleiding?: string
  email: string
  email_docent?: string
  klassen?: KlasInfo[]
  voorkeuren?: DocentVoorkeuren
  status?: TeacherStatus
  edit_token?: string
  created_at: string
  updated_at?: string
}

/** @deprecated Use KlasInfo instead */
export interface Class {
  id: string
  teacher_id: string
  class_name: string
  student_count: StudentCount
  year: ClassYear
  participated_before: boolean
  previous_visits: string | null
  preferred_day: string | null
  preferred_time_slot: string | null
  activity_count: 1 | 2
  created_at: string
}

/** @deprecated Use Programma instead */
export interface Planning {
  id: string
  class_id: string
  institution_id: string
  visit_date: string
  start_time: string
  end_time: string
  activity_order: 1 | 2
  status: "pending" | "confirmed" | "cancelled"
  created_at: string
  updated_at: string
}

export interface InstitutionAvailability {
  id: string
  institution_id: string
  date: string
  start_time: string
  end_time: string
  is_available: boolean
  created_at: string
}

// =============================================================================
// Schedule Types (for generated schedules with Google Maps optimization)
// =============================================================================

// Schedule generation tracking
export interface ScheduleGeneration {
  id: string
  generated_by: string | null
  status: 'generating' | 'completed' | 'failed' | 'cancelled'
  stats: ScheduleStats
  conflicts: string[]
  error_message: string | null
  created_at: string
  completed_at: string | null
}

export interface ScheduleStats {
  totalDocenten: number
  totalClasses: number
  totalInstitutions: number
  assignedActivities: number
  unassignedActivities: number
  averageTravelTimeMinutes: number
  diversityScore: number
}

// Docent schedule (stored per teacher per day)
export interface DocentSchedule {
  id: string
  docent_id: string
  generation_id: string
  dag: string
  schedule_data: DocentScheduleActivity[]
  total_travel_time_minutes: number
  email_sent: boolean
  email_sent_at: string | null
  created_at: string
  updated_at: string
}

export interface DocentScheduleActivity {
  activityNumber: 1 | 2
  time: string
  endTime: string
  className: string
  studentCount: string
  institution: {
    id: string
    name: string
    address: string
  }
  travelTimeMinutes: number
}

// Instelling schedule (stored per institution per day)
export interface InstellingSchedule {
  id: string
  instelling_id: string
  generation_id: string
  dag: string
  schedule_data: InstellingTimeSlot[]
  total_classes: number
  total_students_estimate: number
  email_sent: boolean
  email_sent_at: string | null
  created_at: string
  updated_at: string
}

export interface InstellingTimeSlot {
  time: string
  endTime: string
  classes: InstellingClassInfo[]
}

export interface InstellingClassInfo {
  className: string
  docentName: string
  college: string
  studentCount: string
}

// Google Maps Distance Matrix types
export interface TravelTimeResult {
  durationSeconds: number
  durationMinutes: number
  distanceMeters: number
}

export interface TravelTimeMatrix {
  [originAddress: string]: {
    [destinationAddress: string]: TravelTimeResult
  }
}

// Planning algorithm types
export interface PlanningAssignment {
  classId: string
  docentId: string
  institutionId: string
  date: string
  time: string
  endTime: string
  duration: number
  travelTimeMinutes: number
  activityNumber: 1 | 2
}

export interface PlanningResult {
  assignments: PlanningAssignment[]
  docentSchedules: DocentSchedule[]
  instellingSchedules: InstellingSchedule[]
  conflicts: string[]
  stats: ScheduleStats
}

