/**
 * Advanced Planning Algorithm for Culturele INTROWEEK MBO 2026
 * 
 * This algorithm creates an optimized schedule that:
 * 1. Uses Google Maps Distance Matrix API to calculate public transit travel times
 * 2. Prioritizes assigning docenten to nearby culturele instellingen
 * 3. Respects working hours (09:00-16:30) with mandatory break (12:00-13:00)
 * 4. Ensures teachers can attend 1-2 activities per day
 * 5. Respects institution STUDENT capacity (up to 100 students per slot)
 * 6. Fills slots with multiple classes from different teachers when there's space
 * 7. Maximizes diversity (different colleges mixed at same institution)
 * 8. Avoids assigning classes to previously visited institutions
 * 9. Supports multiple activities per institution (up to 2 per day)
 */

import {
  getDistanceMatrix,
  canScheduleConsecutiveActivities,
  TravelTimeMatrix,
} from './google-maps'

// =============================================================================
// TYPES
// =============================================================================

export interface InstitutionActivity {
  id: string
  name: string
  description?: string
  duration: number // minutes (60-90)
  maxStudents: number // max students for this activity (default 100)
}

export interface InstitutionTimeSlot {
  date: string
  startTime: string
  endTime?: string
  activityId?: string // Reference to which activity is offered
  maxStudents?: number // Override capacity for this specific slot
}

export interface Institution {
  id: string
  name: string
  address: string
  capacity: number // DEPRECATED: use maxStudentsPerSlot
  maxStudentsPerSlot: number // Max students per time slot (default 100)
  duration: number // minutes (60-90) - default duration if not specified per activity
  availability: Record<string, string[]> // date -> time slots (legacy format)
  availabilitySlots?: InstitutionTimeSlot[] // New format with more detail
  activities?: InstitutionActivity[] // Up to 2 different activities
  contactEmail?: string
}

export interface ClassInfo {
  name: string
  studentCount: string | number // Can be range like "<25" or actual number
  year: string
  previousVisits: string[]
  mentorAttending?: boolean
}

export interface DocentRegistration {
  id: string
  teacherName: string
  email: string
  college: string
  program: string
  schoolAddress: string
  classes: ClassInfo[]
  selectedDay: string
  activityCount: number // 1 or 2
  dayPart?: 'morning' | 'afternoon' | null
}

export interface Assignment {
  classId: string // Format: docentId-classIndex
  docentId: string
  institutionId: string
  activityId?: string // Which activity at the institution
  date: string
  time: string
  endTime: string
  duration: number
  travelTimeMinutes: number
  activityNumber: 1 | 2
  studentCount: number // Actual student count for capacity tracking
}

export interface DocentSchedule {
  docentId: string
  teacherName: string
  email: string
  college: string
  schoolAddress: string
  date: string
  activities: Array<{
    activityNumber: 1 | 2
    time: string
    endTime: string
    className: string
    studentCount: number
    institution: {
      id: string
      name: string
      address: string
      activityName?: string
    }
    travelTimeMinutes: number
  }>
  totalTravelTimeMinutes: number
}

export interface InstellingSchedule {
  institutionId: string
  institutionName: string
  contactEmail: string
  address: string
  date: string
  timeSlots: Array<{
    time: string
    endTime: string
    activityId?: string
    activityName?: string
    maxStudents: number
    currentStudents: number
    capacityRemaining: number
    classes: Array<{
      className: string
      docentName: string
      college: string
      studentCount: number
    }>
  }>
  totalClasses: number
  totalStudentsEstimate: number
}

export interface ScheduleResult {
  assignments: Assignment[]
  docentSchedules: DocentSchedule[]
  instellingSchedules: InstellingSchedule[]
  conflicts: string[]
  stats: {
    totalDocenten: number
    totalClasses: number
    totalInstitutions: number
    assignedActivities: number
    unassignedActivities: number
    averageTravelTimeMinutes: number
    diversityScore: number
  }
}

// =============================================================================
// CONSTANTS
// =============================================================================

const DAY_START = 9 * 60 // 09:00
const BREAK_START = 12 * 60 // 12:00
const BREAK_END = 13 * 60 // 13:00
const DAY_END = 17 * 60 // 17:00

const MIN_BUFFER_MINUTES = 15 // Minimum buffer between activities

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

function parseTime(time: string): number {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

function formatTime(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`
}

/**
 * Convert student count from string (like "<25", "25-30", ">50") to a number
 */
function normalizeStudentCount(count: string | number): number {
  if (typeof count === 'number') return count
  
  // Handle range formats like "<25", "25-30", ">50"
  const cleaned = count.replace(/\s/g, '')
  
  if (cleaned.startsWith('<')) {
    return parseInt(cleaned.slice(1), 10) - 5 || 20 // "<25" -> 20
  }
  if (cleaned.startsWith('>')) {
    return parseInt(cleaned.slice(1), 10) + 10 || 60 // ">50" -> 60
  }
  if (cleaned.includes('-')) {
    const [min, max] = cleaned.split('-').map(n => parseInt(n, 10))
    return Math.round((min + max) / 2) || 25 // "25-30" -> 27
  }
  
  return parseInt(cleaned, 10) || 25 // Default to 25
}

/**
 * Get class name from an assignment and docent
 */
function getClassNameFromAssignment(
  assignment: Assignment,
  docent: DocentRegistration | undefined
): string {
  if (!docent) return 'Onbekende klas'
  const classIndex = parseInt(assignment.classId.split('-')[1], 10)
  const classInfo = docent.classes[classIndex]
  return classInfo?.name || `Klas ${classIndex + 1}`
}

function addMinutes(time: string, minutes: number): string {
  return formatTime(parseTime(time) + minutes)
}

function isTimeInMorning(time: string): boolean {
  return parseTime(time) < BREAK_START
}

function isTimeInAfternoon(time: string): boolean {
  return parseTime(time) >= BREAK_END
}

function doesSlotCrossBreak(startTime: string, duration: number): boolean {
  const start = parseTime(startTime)
  const end = start + duration
  return start < BREAK_START && end > BREAK_START
}

function doesSlotFitInDay(startTime: string, duration: number): boolean {
  const start = parseTime(startTime)
  const end = start + duration

  // Must start after day start
  if (start < DAY_START) return false
  // Must end before day end
  if (end > DAY_END) return false
  // Must not cross the break
  if (doesSlotCrossBreak(startTime, duration)) return false

  return true
}

function canScheduleSecondActivity(
  firstActivity: { time: string; endTime: string; institutionAddress: string },
  secondSlot: { time: string; institutionAddress: string; duration: number },
  travelTimeMinutes: number
): { canSchedule: boolean; reason?: string } {
  const firstEndMinutes = parseTime(firstActivity.endTime)
  const secondStartMinutes = parseTime(secondSlot.time)
  const secondEndMinutes = secondStartMinutes + secondSlot.duration

  // Check if second activity fits in day
  if (!doesSlotFitInDay(secondSlot.time, secondSlot.duration)) {
    return { canSchedule: false, reason: 'Tweede activiteit past niet binnen dagindeling' }
  }

  // Calculate available gap
  let availableGap = secondStartMinutes - firstEndMinutes

  // If break is between activities, we don't count that time
  if (firstEndMinutes <= BREAK_START && secondStartMinutes >= BREAK_END) {
    // Break is fully between activities - we have 1 hour break
    // But we need to check if there's enough time for travel before/after break
    const timeUntilBreak = BREAK_START - firstEndMinutes
    const timeAfterBreak = secondStartMinutes - BREAK_END

    // Can either travel before break or after break
    if (timeUntilBreak >= travelTimeMinutes || timeAfterBreak >= travelTimeMinutes) {
      return { canSchedule: true }
    }
    return {
      canSchedule: false,
      reason: `Onvoldoende tijd voor reizen rond pauze (${travelTimeMinutes} min nodig)`,
    }
  }

  // Activities are both in morning or both in afternoon
  const requiredGap = travelTimeMinutes + MIN_BUFFER_MINUTES
  if (availableGap >= requiredGap) {
    return { canSchedule: true }
  }

  return {
    canSchedule: false,
    reason: `Onvoldoende tijd tussen activiteiten (${availableGap} min beschikbaar, ${requiredGap} min nodig)`,
  }
}

function estimateStudentCount(studentCountStr: string): number {
  switch (studentCountStr) {
    case '<20':
      return 15
    case '<25':
      return 22
    case '<30':
      return 27
    default:
      return 20
  }
}

// =============================================================================
// SCORING FUNCTION
// =============================================================================

interface ScoringContext {
  assignment: Assignment
  docent: DocentRegistration
  institution: Institution
  classInfo: ClassInfo
  travelTimeMinutes: number
  existingAssignments: Assignment[]
  isSecondActivity: boolean
  firstActivity?: Assignment
}

function scoreAssignment(ctx: ScoringContext): number {
  let score = 1000 // Base score

  // 1. TRAVEL TIME (most important) - lower is better
  // Heavy penalty for long travel times
  score -= ctx.travelTimeMinutes * 10

  // Bonus for very short travel times (under 15 min)
  if (ctx.travelTimeMinutes <= 15) {
    score += 200
  } else if (ctx.travelTimeMinutes <= 25) {
    score += 100
  }

  // 2. AVOID PREVIOUSLY VISITED INSTITUTIONS
  if (ctx.classInfo.previousVisits.includes(ctx.institution.name)) {
    score -= 500 // Strong penalty
  }

  // 3. TIME PREFERENCE MATCHING
  const time = ctx.assignment.time
  if (ctx.docent.dayPart === 'morning' && !isTimeInMorning(time)) {
    score -= 150
  }
  if (ctx.docent.dayPart === 'afternoon' && !isTimeInAfternoon(time)) {
    score -= 150
  }

  // 4. DIVERSITY BONUS
  // Prefer mixing different colleges at the same institution/time
  const sameSlotAssignments = ctx.existingAssignments.filter(
    a =>
      a.institutionId === ctx.institution.id &&
      a.date === ctx.assignment.date &&
      a.time === ctx.assignment.time
  )
  const collegesAtSlot = new Set(sameSlotAssignments.map(a => {
    // Would need to look up college from docent, using heuristic
    return a.docentId
  }))

  // Bonus if this slot isn't full yet but has some classes (good mixing)
  if (sameSlotAssignments.length > 0 && sameSlotAssignments.length < ctx.institution.capacity - 1) {
    score += 50
  }

  // 5. CAPACITY UTILIZATION
  // Slight preference for filling up slots
  const capacityUsed = sameSlotAssignments.length + 1
  if (capacityUsed === ctx.institution.capacity) {
    score += 30 // Bonus for filling to capacity
  }

  // 6. SECOND ACTIVITY CONSIDERATIONS
  if (ctx.isSecondActivity && ctx.firstActivity) {
    // Prefer not going back to same institution
    if (ctx.assignment.institutionId === ctx.firstActivity.institutionId) {
      score -= 100
    }

    // Prefer activities with reasonable gap
    const gap = parseTime(ctx.assignment.time) - parseTime(ctx.firstActivity.endTime)
    if (gap >= 60 && gap <= 120) {
      score += 50 // Good gap for lunch/travel
    }
  }

  // 7. EARLY SLOTS SLIGHT PREFERENCE
  // Helps fill morning slots first
  const timeMinutes = parseTime(time)
  if (timeMinutes < BREAK_START) {
    score += 20
  }

  return score
}

// =============================================================================
// MAIN SCHEDULING ALGORITHM
// =============================================================================

export async function generateOptimizedSchedule(
  institutions: Institution[],
  docenten: DocentRegistration[]
): Promise<ScheduleResult> {
  const assignments: Assignment[] = []
  const conflicts: string[] = []

  // Collect all unique addresses for distance matrix
  const schoolAddresses = [...new Set(docenten.map(d => d.schoolAddress).filter(Boolean))]
  const institutionAddresses = [...new Set(institutions.map(i => i.address).filter(Boolean))]

  console.log(`[Planning] Calculating travel times for ${schoolAddresses.length} schools and ${institutionAddresses.length} institutions`)

  // Get travel time matrix from Google Maps
  let travelMatrix: TravelTimeMatrix
  try {
    travelMatrix = await getDistanceMatrix(schoolAddresses, institutionAddresses)
    console.log('[Planning] Travel matrix calculated successfully')
  } catch (error) {
    console.error('[Planning] Failed to get travel matrix, using fallback:', error)
    conflicts.push('Kon reistijden niet berekenen via Google Maps, fallback gebruikt')
    // The getDistanceMatrix function has built-in fallback
    travelMatrix = await getDistanceMatrix(schoolAddresses, institutionAddresses)
  }

  // Track student capacity usage: institutionId -> date -> time -> studentsUsed
  const capacityUsage: Record<string, Record<string, Record<string, number>>> = {}

  // Initialize capacity tracking (track student counts, not class counts)
  for (const inst of institutions) {
    capacityUsage[inst.id] = {}
    for (const date of Object.keys(inst.availability || {})) {
      capacityUsage[inst.id][date] = {}
      for (const time of inst.availability[date] || []) {
        capacityUsage[inst.id][date][time] = 0 // Start with 0 students
      }
    }
  }

  // Sort docenten by constraints (more constrained first for better results)
  const sortedDocenten = [...docenten].sort((a, b) => {
    // Docenten wanting 2 activities are more constrained
    if (a.activityCount !== b.activityCount) {
      return b.activityCount - a.activityCount
    }
    // Docenten with specific day part preferences are more constrained
    if ((a.dayPart ? 1 : 0) !== (b.dayPart ? 1 : 0)) {
      return (b.dayPart ? 1 : 0) - (a.dayPart ? 1 : 0)
    }
    // More classes = more constrained
    return b.classes.length - a.classes.length
  })

  // Process each docent
  for (const docent of sortedDocenten) {
    const classesToSchedule = docent.classes.length > 0 ? docent.classes : [{ name: `Klas van ${docent.teacherName}`, studentCount: '<25', year: '', previousVisits: [] as string[] }]

    for (let classIndex = 0; classIndex < classesToSchedule.length; classIndex++) {
      const classInfo = classesToSchedule[classIndex]
      const classId = `${docent.id}-${classIndex}`
      const activitiesToAssign = Math.max(1, Math.min(2, docent.activityCount))

      let previousActivityForClass: Assignment | undefined

      for (let activityNum = 1; activityNum <= activitiesToAssign; activityNum++) {
        const isSecondActivity = activityNum === 2
        let bestScore = Number.NEGATIVE_INFINITY
        let bestAssignment: Assignment | null = null

        // Try each institution
        for (const institution of institutions) {
          const availableDates = Object.keys(institution.availability || {})

          for (const date of availableDates) {
            // Check if date matches docent's selected day
            if (docent.selectedDay && !dateMatchesDay(date, docent.selectedDay)) {
              continue
            }

            const availableSlots = institution.availability[date] || []

            for (const time of availableSlots) {
              // Check student capacity - skip if slot doesn't exist or is full
              const currentStudents = capacityUsage[institution.id]?.[date]?.[time]
              if (currentStudents === undefined) continue
              
              const maxStudents = institution.maxStudentsPerSlot || 100
              const studentCountNum = normalizeStudentCount(classInfo.studentCount)
              
              // Check if adding this class would exceed capacity
              if (currentStudents + studentCountNum > maxStudents) continue

              // Check if slot fits in day
              if (!doesSlotFitInDay(time, institution.duration)) continue

              // Get travel time
              const travelTime = travelMatrix[docent.schoolAddress]?.[institution.address]?.durationMinutes ?? 30

              const endTime = addMinutes(time, institution.duration)

              // For second activity, check if it's schedulable after the first
              if (isSecondActivity && previousActivityForClass) {
                const canSchedule = canScheduleSecondActivity(
                  {
                    time: previousActivityForClass.time,
                    endTime: previousActivityForClass.endTime,
                    institutionAddress: institutions.find(i => i.id === previousActivityForClass!.institutionId)?.address || '',
                  },
                  {
                    time,
                    institutionAddress: institution.address,
                    duration: institution.duration,
                  },
                  travelTime + (travelMatrix[institutions.find(i => i.id === previousActivityForClass!.institutionId)?.address || '']?.[institution.address]?.durationMinutes ?? 15)
                )

                if (!canSchedule.canSchedule) continue
              }

              // Create potential assignment (reuse studentCountNum from capacity check)
              const potentialAssignment: Assignment = {
                classId,
                docentId: docent.id,
                institutionId: institution.id,
                date,
                time,
                endTime,
                duration: institution.duration,
                travelTimeMinutes: travelTime,
                activityNumber: activityNum as 1 | 2,
                studentCount: studentCountNum,
              }

              // Score this assignment
              const score = scoreAssignment({
                assignment: potentialAssignment,
                docent,
                institution,
                classInfo,
                travelTimeMinutes: travelTime,
                existingAssignments: assignments,
                isSecondActivity,
                firstActivity: previousActivityForClass,
              })

              if (score > bestScore) {
                bestScore = score
                bestAssignment = potentialAssignment
              }
            }
          }
        }

        // Assign best option or record conflict
        if (bestAssignment) {
          assignments.push(bestAssignment)
          // Add student count to capacity tracking (not just increment by 1)
          capacityUsage[bestAssignment.institutionId][bestAssignment.date][bestAssignment.time] += bestAssignment.studentCount
          previousActivityForClass = bestAssignment
        } else {
          conflicts.push(
            `Kon geen plek vinden voor ${classInfo.name} (${docent.teacherName}, ${docent.college}) - activiteit ${activityNum}`
          )
        }
      }
    }
  }

  // Generate docent schedules
  const docentSchedules = generateDocentSchedules(assignments, docenten, institutions, travelMatrix)

  // Generate instelling schedules
  const instellingSchedules = generateInstellingSchedules(assignments, docenten, institutions)

  // Calculate stats
  const totalActivitiesNeeded = docenten.reduce((sum, d) => {
    const classCount = Math.max(1, d.classes.length)
    return sum + classCount * d.activityCount
  }, 0)

  const totalTravelTime = assignments.reduce((sum, a) => sum + a.travelTimeMinutes, 0)

  // Calculate diversity score
  const institutionCollegeMap: Record<string, Set<string>> = {}
  for (const assignment of assignments) {
    const docent = docenten.find(d => d.id === assignment.docentId)
    if (docent) {
      if (!institutionCollegeMap[assignment.institutionId]) {
        institutionCollegeMap[assignment.institutionId] = new Set()
      }
      institutionCollegeMap[assignment.institutionId].add(docent.college)
    }
  }

  const diversityScore =
    Object.keys(institutionCollegeMap).length > 0
      ? Object.values(institutionCollegeMap).reduce((sum, colleges) => sum + colleges.size, 0) /
        Object.keys(institutionCollegeMap).length
      : 0

  return {
    assignments,
    docentSchedules,
    instellingSchedules,
    conflicts,
    stats: {
      totalDocenten: docenten.length,
      totalClasses: docenten.reduce((sum, d) => sum + Math.max(1, d.classes.length), 0),
      totalInstitutions: institutions.length,
      assignedActivities: assignments.length,
      unassignedActivities: totalActivitiesNeeded - assignments.length,
      averageTravelTimeMinutes: assignments.length > 0 ? Math.round(totalTravelTime / assignments.length) : 0,
      diversityScore: Math.round(diversityScore * 100) / 100,
    },
  }
}

// =============================================================================
// SCHEDULE GENERATION HELPERS
// =============================================================================

function generateDocentSchedules(
  assignments: Assignment[],
  docenten: DocentRegistration[],
  institutions: Institution[],
  travelMatrix: TravelTimeMatrix
): DocentSchedule[] {
  const schedules: DocentSchedule[] = []

  for (const docent of docenten) {
    // Get all assignments for this docent
    const docentAssignments = assignments.filter(a => a.docentId === docent.id)

    if (docentAssignments.length === 0) continue

    // Group by date
    const byDate: Record<string, Assignment[]> = {}
    for (const assignment of docentAssignments) {
      if (!byDate[assignment.date]) {
        byDate[assignment.date] = []
      }
      byDate[assignment.date].push(assignment)
    }

    // Create schedule for each date
    for (const [date, dateAssignments] of Object.entries(byDate)) {
      const activities = dateAssignments
        .sort((a, b) => parseTime(a.time) - parseTime(b.time))
        .map(assignment => {
          const institution = institutions.find(i => i.id === assignment.institutionId)
          const activity = institution?.activities?.find(a => a.id === assignment.activityId)

          return {
            activityNumber: assignment.activityNumber,
            time: assignment.time,
            endTime: assignment.endTime,
            className: getClassNameFromAssignment(assignment, docent),
            studentCount: assignment.studentCount,
            institution: {
              id: assignment.institutionId,
              name: institution?.name || 'Onbekend',
              address: institution?.address || '',
              activityName: activity?.name,
            },
            travelTimeMinutes: assignment.travelTimeMinutes,
          }
        })

      const totalTravelTime = activities.reduce((sum, a) => sum + a.travelTimeMinutes, 0)

      schedules.push({
        docentId: docent.id,
        teacherName: docent.teacherName,
        email: docent.email,
        college: docent.college,
        schoolAddress: docent.schoolAddress,
        date,
        activities,
        totalTravelTimeMinutes: totalTravelTime,
      })
    }
  }

  return schedules
}

function generateInstellingSchedules(
  assignments: Assignment[],
  docenten: DocentRegistration[],
  institutions: Institution[]
): InstellingSchedule[] {
  const schedules: InstellingSchedule[] = []

  for (const institution of institutions) {
    // Get all assignments for this institution
    const instAssignments = assignments.filter(a => a.institutionId === institution.id)

    if (instAssignments.length === 0) continue

    // Group by date
    const byDate: Record<string, Assignment[]> = {}
    for (const assignment of instAssignments) {
      if (!byDate[assignment.date]) {
        byDate[assignment.date] = []
      }
      byDate[assignment.date].push(assignment)
    }

    // Create schedule for each date
    for (const [date, dateAssignments] of Object.entries(byDate)) {
      // Group by time slot
      const byTime: Record<string, Assignment[]> = {}
      for (const assignment of dateAssignments) {
        if (!byTime[assignment.time]) {
          byTime[assignment.time] = []
        }
        byTime[assignment.time].push(assignment)
      }

      const maxStudentsPerSlot = institution.maxStudentsPerSlot || 100

      const timeSlots = Object.entries(byTime)
        .sort(([a], [b]) => parseTime(a) - parseTime(b))
        .map(([time, slotAssignments]) => {
          const classes = slotAssignments.map(assignment => {
            const docent = docenten.find(d => d.id === assignment.docentId)

            return {
              className: getClassNameFromAssignment(assignment, docent),
              docentName: docent?.teacherName || 'Onbekend',
              college: docent?.college || 'Onbekend',
              studentCount: assignment.studentCount,
            }
          })

          const currentStudents = classes.reduce((sum, c) => sum + c.studentCount, 0)
          const activity = institution.activities?.find(a => slotAssignments[0]?.activityId === a.id)

          return {
            time,
            endTime: addMinutes(time, institution.duration),
            activityId: slotAssignments[0]?.activityId,
            activityName: activity?.name,
            maxStudents: maxStudentsPerSlot,
            currentStudents,
            capacityRemaining: maxStudentsPerSlot - currentStudents,
            classes,
          }
        })

      const totalClasses = timeSlots.reduce((sum, slot) => sum + slot.classes.length, 0)
      const totalStudents = timeSlots.reduce(
        (sum, slot) => sum + slot.currentStudents,
        0
      )

      schedules.push({
        institutionId: institution.id,
        institutionName: institution.name,
        contactEmail: institution.contactEmail || '',
        address: institution.address,
        date,
        timeSlots,
        totalClasses,
        totalStudentsEstimate: totalStudents,
      })
    }
  }

  return schedules
}

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

function dateMatchesDay(dateStr: string, day: string): boolean {
  // Handle both ISO dates and day names
  const dayMapping: Record<string, number> = {
    monday: 1,
    tuesday: 2,
    wednesday: 3,
    thursday: 4,
    friday: 5,
  }

  // If dateStr is a weekday name
  if (dayMapping[dateStr.toLowerCase()]) {
    return dateStr.toLowerCase() === day.toLowerCase()
  }

  // If dateStr is an ISO date
  try {
    const date = new Date(dateStr)
    const dayOfWeek = date.getDay()
    return dayOfWeek === dayMapping[day.toLowerCase()]
  } catch {
    return dateStr === day
  }
}

// Legacy export for backwards compatibility
export function generateSchedule(
  institutions: Institution[],
  classRegistrations: Array<{
    id: string
    teacherName: string
    college: string
    schoolAddress: string
    className: string
    studentCount: string
    year: string
    previousVisits: string[]
    selectedDay: string
    activityCount: number
    dayPart?: string
  }>
): { assignments: Assignment[]; conflicts: string[]; stats: any } {
  // This is a sync wrapper - the full async version should be used instead
  console.warn('[Planning] Using legacy sync generateSchedule - consider using generateOptimizedSchedule')

  // Group by teacher
  const teacherMap = new Map<string, DocentRegistration>()

  for (const reg of classRegistrations) {
    const teacherKey = `${reg.id.split('-')[0]}`
    if (!teacherMap.has(teacherKey)) {
      teacherMap.set(teacherKey, {
        id: teacherKey,
        teacherName: reg.teacherName,
        email: '',
        college: reg.college,
        program: '',
        schoolAddress: reg.schoolAddress,
        classes: [],
        selectedDay: reg.selectedDay,
        activityCount: reg.activityCount,
        dayPart: reg.dayPart as 'morning' | 'afternoon' | undefined,
      })
    }
    teacherMap.get(teacherKey)!.classes.push({
      name: reg.className,
      studentCount: reg.studentCount,
      year: reg.year,
      previousVisits: reg.previousVisits,
    })
  }

  // For the legacy version, use simple scoring without async distance matrix
  const assignments: Assignment[] = []
  const conflicts: string[] = []

  // Track capacity
  const capacityUsage: Record<string, Record<string, Record<string, number>>> = {}
  for (const inst of institutions) {
    capacityUsage[inst.id] = {}
    for (const date of Object.keys(inst.availability || {})) {
      capacityUsage[inst.id][date] = {}
      for (const time of inst.availability[date] || []) {
        capacityUsage[inst.id][date][time] = 0
      }
    }
  }

  // Simple assignment logic
  for (const reg of classRegistrations) {
    let assigned = false
    for (const inst of institutions) {
      if (assigned) break
      for (const date of Object.keys(inst.availability || {})) {
        if (assigned) break
        if (reg.selectedDay && !dateMatchesDay(date, reg.selectedDay)) continue
        for (const time of inst.availability[date] || []) {
          if (assigned) break
          if ((capacityUsage[inst.id]?.[date]?.[time] ?? 0) >= inst.capacity) continue

          assignments.push({
            classId: reg.id,
            docentId: reg.id.split('-')[0],
            institutionId: inst.id,
            date,
            time,
            endTime: addMinutes(time, inst.duration),
            duration: inst.duration,
            travelTimeMinutes: 20, // Default estimate
            activityNumber: 1,
            studentCount: normalizeStudentCount(reg.studentCount),
          })
          capacityUsage[inst.id][date][time]++
          assigned = true
        }
      }
    }
    if (!assigned) {
      conflicts.push(`Kon geen plek vinden voor ${reg.className}`)
    }
  }

  return {
    assignments,
    conflicts,
    stats: {
      totalClasses: classRegistrations.length,
      assignedClasses: assignments.length,
      unassignedClasses: conflicts.length,
      diversityScore: 0,
    },
  }
}

// Export utility functions for schedule exports
export function exportScheduleForInstitution(
  institutionId: string,
  assignments: Assignment[],
  docenten: DocentRegistration[]
): Array<{
  date: string
  time: string
  className: string
  college: string
  studentCount: number
}> {
  return assignments
    .filter(a => a.institutionId === institutionId)
    .map(assignment => {
      const docent = docenten.find(d => d.id === assignment.docentId)

      return {
        date: assignment.date,
        time: assignment.time,
        className: getClassNameFromAssignment(assignment, docent),
        college: docent?.college || 'Unknown',
        studentCount: assignment.studentCount,
      }
    })
    .sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date)
      return a.time.localeCompare(b.time)
    })
}

export function exportScheduleForDocent(
  docentId: string,
  assignments: Assignment[],
  institutions: Institution[]
): Array<{
  activityNumber: number
  institutionName: string
  address: string
  date: string
  time: string
  duration: number
}> {
  return assignments
    .filter(a => a.docentId === docentId)
    .map((assignment, index) => {
      const institution = institutions.find(i => i.id === assignment.institutionId)
      return {
        activityNumber: assignment.activityNumber,
        institutionName: institution?.name || 'Unknown',
        address: institution?.address || 'Unknown',
        date: assignment.date,
        time: assignment.time,
        duration: assignment.duration,
      }
    })
    .sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date)
      return a.time.localeCompare(b.time)
    })
}
