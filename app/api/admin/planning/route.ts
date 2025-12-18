import { createClient } from '@/lib/supabase/server'
import { generateOptimizedSchedule, DocentRegistration, Institution } from '@/lib/planning-algorithm-v2'

// Day mapping for converting day names to dates during the event week
const EVENT_DATES: Record<string, string> = {
  monday: '2026-08-31',
  tuesday: '2026-09-01',
  wednesday: '2026-09-02',
  thursday: '2026-09-03',
  friday: '2026-09-04',
}

function normalizeAvailability(beschikbaarheid: any): Record<string, string[]> {
  if (!beschikbaarheid) return {}

  if (Array.isArray(beschikbaarheid)) {
    const map: Record<string, string[]> = {}
    for (const slot of beschikbaarheid) {
      // Handle various date formats
      let date = slot.date || slot.dag || slot.day
      const time = slot.start_time || slot.tijd || slot.tijdstip

      if (!date || !time) continue

      // Convert day names to actual dates if needed
      if (EVENT_DATES[date.toLowerCase()]) {
        date = EVENT_DATES[date.toLowerCase()]
      }

      map[date] = map[date] || []
      if (!map[date].includes(time)) map[date].push(time)
    }
    return map
  }

  if (typeof beschikbaarheid === 'object') {
    // Normalize keys to dates
    const normalized: Record<string, string[]> = {}
    for (const [key, value] of Object.entries(beschikbaarheid)) {
      const date = EVENT_DATES[key.toLowerCase()] || key
      normalized[date] = value as string[]
    }
    return normalized
  }

  return {}
}

function normalizeDate(day: string): string {
  return EVENT_DATES[day.toLowerCase()] || day
}

export async function POST(_request: Request) {
  try {
    const supabase = await createClient()
    if (!supabase) {
      return new Response(JSON.stringify({ error: 'Supabase not configured' }), { status: 500 })
    }

    // Authenticate admin
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 })
      }
      const { data: admin } = await supabase.from('admin_users').select('id').eq('id', user.id).maybeSingle()
      if (!admin) {
        return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 })
      }
    } catch (e) {
      return new Response(JSON.stringify({ error: 'Authentication failed' }), { status: 401 })
    }

    // Create a generation record
    const { data: generation, error: genError } = await supabase
      .from('schedule_generations')
      .insert({
        status: 'generating',
        stats: {},
        conflicts: [],
      })
      .select('id')
      .single()

    if (genError) {
      console.error('[API] Failed to create generation record:', genError)
      // Continue without generation tracking
    }

    const generationId = generation?.id || crypto.randomUUID()

    // Fetch approved institutions
    const { data: instRows, error: instError } = await supabase
      .from('culturele_instellingen')
      .select('id, naam_instelling, naam_contactpersoon, email_contactpersoon, algemeen_email, logo_url, bezoekadres, postadres, beschrijving_instelling, beschrijving_activiteit, aantal_klassen_per_tijdslot, max_studenten_per_tijdslot, activiteiten, tijdsduur_minuten, beschikbaarheid, opmerkingen, status')
      .eq('status', 'approved')

    if (instError) {
      console.error('[API] Failed to fetch institutions:', instError)
      throw instError
    }

    const institutions: Institution[] = (instRows || []).map((r: any) => ({
      id: r.id,
      name: r.naam_instelling,
      address: r.bezoekadres || r.postadres || '',
      capacity: r.aantal_klassen_per_tijdslot || 1, // DEPRECATED: kept for backward compatibility
      maxStudentsPerSlot: r.max_studenten_per_tijdslot || 100, // Default 100 students per slot
      duration: r.tijdsduur_minuten || 60,
      availability: normalizeAvailability(r.beschikbaarheid),
      activities: r.activiteiten || undefined, // Support multiple activities per institution
      contactEmail: r.email_contactpersoon || r.algemeen_email,
    }))

    console.log(`[API] Loaded ${institutions.length} approved institutions`)

    // Fetch confirmed teacher registrations
    const { data: teacherRows, error: teacherError } = await supabase
      .from('docenten_aanmeldingen')
      .select('id, naam_docent, functie, college, opleiding, adres_opleiding, email_docent, klassen, voorkeuren, status')
      .eq('status', 'confirmed')

    if (teacherError) {
      console.error('[API] Failed to fetch teachers:', teacherError)
      throw teacherError
    }

    // Transform teacher data to DocentRegistration format
    const docenten: DocentRegistration[] = (teacherRows || []).map((t: any) => {
      const classes = Array.isArray(t.klassen) ? t.klassen : []
      const voorkeuren = t.voorkeuren || {}

      return {
        id: t.id,
        teacherName: t.naam_docent || 'Onbekend',
        email: t.email_docent || '',
        college: t.college || 'Onbekend',
        program: t.opleiding || '',
        schoolAddress: t.adres_opleiding || '',
        classes: classes.map((cls: any) => ({
          name: cls.name || cls.naam || 'Onbekend',
          studentCount: cls.studentCount || cls.student_count || '<25',
          year: cls.year || cls.jaar || '',
          previousVisits: cls.previousVisits || cls.previous_visits || [],
          mentorAttending: cls.mentorAttending || false,
        })),
        selectedDay: normalizeDate(voorkeuren.selectedDay || voorkeuren.selected_day || 'monday'),
        activityCount: Math.max(1, Math.min(2, Number(voorkeuren.activityCount) || Number(voorkeuren.aantal_activiteiten) || 1)),
        dayPart: voorkeuren.dayPart || voorkeuren.day_part || null,
      }
    })

    console.log(`[API] Loaded ${docenten.length} confirmed teachers with ${docenten.reduce((sum, d) => sum + Math.max(1, d.classes.length), 0)} classes`)

    // Generate the optimized schedule
    console.log('[API] Starting schedule generation with Google Maps optimization...')
    const schedule = await generateOptimizedSchedule(institutions, docenten)
    console.log(`[API] Schedule generated: ${schedule.stats.assignedActivities} activities assigned, ${schedule.stats.unassignedActivities} unassigned`)
    console.log(`[API] Average travel time: ${schedule.stats.averageTravelTimeMinutes} minutes`)

    // Clear existing programma and schedules for a fresh generation
    await supabase.from('programma').delete().neq('id', '00000000-0000-0000-0000-000000000000')
    await supabase.from('docent_schedules').delete().neq('id', '00000000-0000-0000-0000-000000000000')
    await supabase.from('instelling_schedules').delete().neq('id', '00000000-0000-0000-0000-000000000000')

    // Store assignments in programma table (legacy format for backwards compatibility)
    const programRecords = schedule.assignments.map(a => ({
      klas_id: a.classId,
      instelling_id: a.institutionId,
      dag: a.date,
      tijdstip: a.time,
      activiteit_nummer: a.activityNumber,
    }))

    if (programRecords.length > 0) {
      const { error: insertError } = await supabase.from('programma').insert(programRecords)
      if (insertError) {
        console.error('[API] Failed to insert programma records:', insertError)
        // Continue anyway - the main schedules are more important
      }
    }

    // Store docent schedules
    const docentScheduleRecords = schedule.docentSchedules.map(ds => ({
      docent_id: ds.docentId,
      generation_id: generationId,
      dag: ds.date,
      schedule_data: ds.activities,
      total_travel_time_minutes: ds.totalTravelTimeMinutes,
      email_sent: false,
    }))

    if (docentScheduleRecords.length > 0) {
      const { error: dsError } = await supabase.from('docent_schedules').insert(docentScheduleRecords)
      if (dsError) {
        console.error('[API] Failed to insert docent schedules:', dsError)
      } else {
        console.log(`[API] Stored ${docentScheduleRecords.length} docent schedules`)
      }
    }

    // Store instelling schedules
    const instellingScheduleRecords = schedule.instellingSchedules.map(is => ({
      instelling_id: is.institutionId,
      generation_id: generationId,
      dag: is.date,
      schedule_data: is.timeSlots,
      total_classes: is.totalClasses,
      total_students_estimate: is.totalStudentsEstimate,
      email_sent: false,
    }))

    if (instellingScheduleRecords.length > 0) {
      const { error: isError } = await supabase.from('instelling_schedules').insert(instellingScheduleRecords)
      if (isError) {
        console.error('[API] Failed to insert instelling schedules:', isError)
      } else {
        console.log(`[API] Stored ${instellingScheduleRecords.length} instelling schedules`)
      }
    }

    // Update generation record
    if (generation?.id) {
      await supabase
        .from('schedule_generations')
        .update({
          status: 'completed',
          stats: schedule.stats,
          conflicts: schedule.conflicts,
          completed_at: new Date().toISOString(),
        })
        .eq('id', generation.id)
    }

    return new Response(
      JSON.stringify({
        success: true,
        generationId,
        stats: schedule.stats,
        conflicts: schedule.conflicts,
        assignedCount: schedule.assignments.length,
        docentSchedulesCount: schedule.docentSchedules.length,
        instellingSchedulesCount: schedule.instellingSchedules.length,
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    )
  } catch (err: any) {
    console.error('[API] Planning error:', err)
    return new Response(
      JSON.stringify({ error: err?.message || 'Failed to generate schedule' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}

// GET endpoint to retrieve the latest schedule
export async function GET(_request: Request) {
  try {
    const supabase = await createClient()
    if (!supabase) {
      return new Response(JSON.stringify({ error: 'Supabase not configured' }), { status: 500 })
    }

    // Get the latest completed generation
    const { data: generation, error: genError } = await supabase
      .from('schedule_generations')
      .select('*')
      .eq('status', 'completed')
      .order('created_at', { ascending: false })
      .limit(1)
      .single()

    if (genError || !generation) {
      return new Response(
        JSON.stringify({ error: 'No schedule generated yet' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Get docent schedules for this generation
    const { data: docentSchedules } = await supabase
      .from('docent_schedules')
      .select(`
        *,
        docent:docenten_aanmeldingen(naam_docent, email_docent, college, opleiding)
      `)
      .eq('generation_id', generation.id)

    // Get instelling schedules for this generation
    const { data: instellingSchedules } = await supabase
      .from('instelling_schedules')
      .select(`
        *,
        instelling:culturele_instellingen(naam_instelling, email_contactpersoon, bezoekadres)
      `)
      .eq('generation_id', generation.id)

    return new Response(
      JSON.stringify({
        generation,
        docentSchedules: docentSchedules || [],
        instellingSchedules: instellingSchedules || [],
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    )
  } catch (err: any) {
    console.error('[API] Failed to get schedule:', err)
    return new Response(
      JSON.stringify({ error: err?.message || 'Failed to retrieve schedule' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}