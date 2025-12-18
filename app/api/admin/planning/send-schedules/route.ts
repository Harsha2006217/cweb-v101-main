import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { ServerClient } from 'postmark'

const postmarkClient = process.env.POSTMARK_API_KEY
  ? new ServerClient(process.env.POSTMARK_API_KEY)
  : null

const FROM_EMAIL = process.env.FROM_EMAIL || 'noreply@cultureleintroweek.nl'

// Day labels for email
const DAY_LABELS: Record<string, string> = {
  '2026-08-31': 'Maandag 31 augustus 2026',
  '2026-09-01': 'Dinsdag 1 september 2026',
  '2026-09-02': 'Woensdag 2 september 2026',
  '2026-09-03': 'Donderdag 3 september 2026',
  '2026-09-04': 'Vrijdag 4 september 2026',
  monday: 'Maandag 31 augustus 2026',
  tuesday: 'Dinsdag 1 september 2026',
  wednesday: 'Woensdag 2 september 2026',
  thursday: 'Donderdag 3 september 2026',
  friday: 'Vrijdag 4 september 2026',
}

function formatDayLabel(date: string): string {
  return DAY_LABELS[date] || DAY_LABELS[date.toLowerCase()] || date
}

// =============================================================================
// EMAIL TEMPLATES
// =============================================================================

function generateDocentScheduleEmail(data: {
  teacherName: string
  college: string
  date: string
  activities: Array<{
    activityNumber: number
    time: string
    endTime: string
    className: string
    studentCount: string | number
    institution: {
      name: string
      address: string
      activityName?: string
    }
    travelTimeMinutes: number
  }>
  totalTravelTime: number
}): string {
  const activitiesHtml = data.activities
    .map(
      (activity, index) => {
        const activityNameLine = activity.institution.activityName
          ? `
          <tr>
            <td style="padding: 5px 0; color: #6b7280;">Activiteit:</td>
            <td style="padding: 5px 0; color: #1f2937;">${activity.institution.activityName}</td>
          </tr>`
          : ''
        
        return `
      <div style="background: ${index % 2 === 0 ? '#f3f4f6' : '#ffffff'}; padding: 20px; border-radius: 8px; margin: 15px 0; border-left: 4px solid #9333ea;">
        <h3 style="margin: 0 0 10px 0; color: #1f2937;">Activiteit ${activity.activityNumber}</h3>
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 5px 0; color: #6b7280; width: 120px;">Tijd:</td>
            <td style="padding: 5px 0; color: #1f2937; font-weight: bold;">${activity.time} - ${activity.endTime}</td>
          </tr>
          <tr>
            <td style="padding: 5px 0; color: #6b7280;">Klas:</td>
            <td style="padding: 5px 0; color: #1f2937;">${activity.className} (${activity.studentCount} studenten)</td>
          </tr>
          <tr>
            <td style="padding: 5px 0; color: #6b7280;">Instelling:</td>
            <td style="padding: 5px 0; color: #1f2937; font-weight: bold;">${activity.institution.name}</td>
          </tr>${activityNameLine}
          <tr>
            <td style="padding: 5px 0; color: #6b7280;">Adres:</td>
            <td style="padding: 5px 0; color: #1f2937;">${activity.institution.address}</td>
          </tr>
          <tr>
            <td style="padding: 5px 0; color: #6b7280;">Reistijd (OV):</td>
            <td style="padding: 5px 0; color: #1f2937;">~${activity.travelTimeMinutes} minuten</td>
          </tr>
        </table>
      </div>
    `}
    )
    .join('')

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #9333ea 0%, #ec4899 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
    <h1 style="color: white; margin: 0;">Culturele INTROWEEK MBO 2026</h1>
    <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">Uw Programma</p>
  </div>
  
  <div style="background: #f9fafb; padding: 30px; border: 1px solid #e5e7eb; border-top: none;">
    <h2 style="color: #9333ea; margin-top: 0;">Beste ${data.teacherName},</h2>
    
    <p>Hierbij ontvangt u het programma voor de Culturele INTROWEEK MBO 2026.</p>
    
    <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border: 1px solid #e5e7eb;">
      <h3 style="margin-top: 0; color: #374151;">
        <span style="display: inline-block; background: #9333ea; color: white; padding: 5px 12px; border-radius: 4px; font-size: 14px;">
          ${formatDayLabel(data.date)}
        </span>
      </h3>
      <p style="margin: 10px 0; color: #6b7280;">
        <strong>School:</strong> ${data.college}
      </p>
    </div>

    ${activitiesHtml}
    
    <div style="background: #ecfdf5; padding: 20px; border-radius: 8px; margin: 20px 0;">
      <h3 style="margin-top: 0; color: #059669;">📍 Reis Informatie</h3>
      <p style="margin: 10px 0;">
        <strong>Totale geschatte reistijd (OV):</strong> ~${data.totalTravelTime} minuten
      </p>
      <p style="margin: 10px 0; font-size: 14px; color: #6b7280;">
        Tip: Plan uw reis via <a href="https://9292.nl" style="color: #9333ea;">9292.nl</a> of de 9292-app voor actuele reisinformatie.
      </p>
    </div>
    
    <div style="background: #fef3c7; padding: 15px; border-radius: 8px; border-left: 4px solid #f59e0b;">
      <p style="margin: 0;"><strong>⏰ Belangrijke tijden:</strong></p>
      <ul style="margin: 10px 0 0 0; padding-left: 20px;">
        <li>Dagprogramma: 09:00 - 16:30</li>
        <li>Verplichte pauze: 12:00 - 13:00</li>
        <li>Kom op tijd bij de instellingen!</li>
      </ul>
    </div>
    
    <p style="margin-top: 30px;">Met vriendelijke groet,<br>Het team van de Culturele INTROWEEK MBO</p>
  </div>
  
  <div style="background: #374151; padding: 20px; text-align: center; border-radius: 0 0 10px 10px;">
    <p style="color: #9ca3af; margin: 0; font-size: 14px;">
      Culturele INTROWEEK MBO 2026 | 31 augustus - 4 september 2026
    </p>
    <p style="color: #6b7280; margin: 10px 0 0 0; font-size: 12px;">
      Bij vragen: info@cultureleintroweek.nl
    </p>
  </div>
</body>
</html>`
}

function generateInstellingScheduleEmail(data: {
  institutionName: string
  contactPerson: string
  address: string
  date: string
  timeSlots: Array<{
    time: string
    endTime: string
    maxStudents?: number
    currentStudents?: number
    capacityRemaining?: number
    classes: Array<{
      className: string
      docentName: string
      college: string
      studentCount: string | number
    }>
  }>
  totalClasses: number
  totalStudents: number
}): string {
  const timeSlotsHtml = data.timeSlots
    .map(
      (slot, index) => {
        const totalSlotStudents = slot.currentStudents ?? slot.classes.reduce((sum, c) => sum + (typeof c.studentCount === 'number' ? c.studentCount : 25), 0)
        const maxStudents = slot.maxStudents ?? 100
        const capacityInfo = slot.maxStudents ? ` | ${totalSlotStudents}/${maxStudents} studenten` : ''
        
        return `
      <div style="background: ${index % 2 === 0 ? '#f3f4f6' : '#ffffff'}; padding: 20px; border-radius: 8px; margin: 15px 0; border-left: 4px solid #ec4899;">
        <h3 style="margin: 0 0 15px 0; color: #1f2937;">
          <span style="display: inline-block; background: #ec4899; color: white; padding: 5px 12px; border-radius: 4px;">
            ${slot.time} - ${slot.endTime}
          </span>
          <span style="color: #6b7280; font-size: 14px; margin-left: 10px;">(${slot.classes.length} ${slot.classes.length === 1 ? 'klas' : 'klassen'}${capacityInfo})</span>
        </h3>
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background: #e5e7eb;">
              <th style="padding: 10px; text-align: left; color: #374151;">Klas</th>
              <th style="padding: 10px; text-align: left; color: #374151;">Docent</th>
              <th style="padding: 10px; text-align: left; color: #374151;">School</th>
              <th style="padding: 10px; text-align: left; color: #374151;">Studenten</th>
            </tr>
          </thead>
          <tbody>
            ${slot.classes
              .map(
                (cls) => `
              <tr style="border-bottom: 1px solid #e5e7eb;">
                <td style="padding: 10px; color: #1f2937;">${cls.className}</td>
                <td style="padding: 10px; color: #1f2937;">${cls.docentName}</td>
                <td style="padding: 10px; color: #6b7280; font-size: 14px;">${cls.college}</td>
                <td style="padding: 10px; color: #1f2937;">${cls.studentCount}</td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </div>
    `}
    )
    .join('')

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 700px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #ec4899 0%, #f59e0b 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
    <h1 style="color: white; margin: 0;">Culturele INTROWEEK MBO 2026</h1>
    <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">Bezoekers Programma</p>
  </div>
  
  <div style="background: #f9fafb; padding: 30px; border: 1px solid #e5e7eb; border-top: none;">
    <h2 style="color: #ec4899; margin-top: 0;">Beste ${data.contactPerson},</h2>
    
    <p>Hierbij ontvangt u het overzicht van de klassen die <strong>${data.institutionName}</strong> zullen bezoeken tijdens de Culturele INTROWEEK MBO 2026.</p>
    
    <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border: 1px solid #e5e7eb;">
      <h3 style="margin-top: 0; color: #374151;">
        <span style="display: inline-block; background: #ec4899; color: white; padding: 5px 12px; border-radius: 4px; font-size: 14px;">
          ${formatDayLabel(data.date)}
        </span>
      </h3>
      <div style="display: flex; gap: 30px; margin-top: 15px;">
        <div>
          <span style="color: #6b7280;">Totaal klassen:</span>
          <strong style="color: #1f2937; margin-left: 5px;">${data.totalClasses}</strong>
        </div>
        <div>
          <span style="color: #6b7280;">Geschat aantal studenten:</span>
          <strong style="color: #1f2937; margin-left: 5px;">~${data.totalStudents}</strong>
        </div>
      </div>
    </div>

    ${timeSlotsHtml}
    
    <div style="background: #fef3c7; padding: 15px; border-radius: 8px; border-left: 4px solid #f59e0b; margin-top: 20px;">
      <p style="margin: 0;"><strong>📋 Praktische informatie:</strong></p>
      <ul style="margin: 10px 0 0 0; padding-left: 20px;">
        <li>Dagprogramma: 09:00 - 16:30</li>
        <li>Pauze (geen bezoeken): 12:00 - 13:00</li>
        <li>Ontvang de klassen op tijd</li>
        <li>Bereid uw activiteiten voor op de verwachte aantallen</li>
      </ul>
    </div>
    
    <div style="background: #ecfdf5; padding: 15px; border-radius: 8px; margin-top: 15px;">
      <p style="margin: 0; color: #059669;"><strong>📍 Uw locatie</strong></p>
      <p style="margin: 10px 0 0 0; color: #374151;">${data.address}</p>
    </div>
    
    <p style="margin-top: 30px;">Met vriendelijke groet,<br>Het team van de Culturele INTROWEEK MBO</p>
  </div>
  
  <div style="background: #374151; padding: 20px; text-align: center; border-radius: 0 0 10px 10px;">
    <p style="color: #9ca3af; margin: 0; font-size: 14px;">
      Culturele INTROWEEK MBO 2026 | 31 augustus - 4 september 2026
    </p>
    <p style="color: #6b7280; margin: 10px 0 0 0; font-size: 12px;">
      Bij vragen: info@cultureleintroweek.nl
    </p>
  </div>
</body>
</html>`
}

// =============================================================================
// API ENDPOINTS
// =============================================================================

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not configured' }, { status: 500 })
    }

    // Authenticate admin
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const { data: admin } = await supabase.from('admin_users').select('id').eq('id', user.id).maybeSingle()
    if (!admin) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const { type, scheduleId, sendAll } = body

    if (!postmarkClient) {
      return NextResponse.json({ error: 'Email service niet geconfigureerd' }, { status: 503 })
    }

    const results = {
      sent: 0,
      failed: 0,
      errors: [] as string[],
    }

    if (type === 'docent' || sendAll) {
      // Send emails to docenten
      let query = supabase
        .from('docent_schedules')
        .select(`
          *,
          docent:docenten_aanmeldingen(naam_docent, email_docent, college)
        `)
        .eq('email_sent', false)

      if (scheduleId && !sendAll) {
        query = query.eq('id', scheduleId)
      }

      const { data: docentSchedules, error: dsError } = await query

      if (dsError) {
        console.error('[API] Failed to fetch docent schedules:', dsError)
        return NextResponse.json({ error: 'Failed to fetch schedules' }, { status: 500 })
      }

      for (const schedule of docentSchedules || []) {
        const docent = schedule.docent as any
        if (!docent?.email_docent) {
          results.errors.push(`Geen email voor docent: ${docent?.naam_docent || schedule.docent_id}`)
          results.failed++
          continue
        }

        try {
          const emailHtml = generateDocentScheduleEmail({
            teacherName: docent.naam_docent || 'Docent',
            college: docent.college || 'Onbekend',
            date: schedule.dag,
            activities: schedule.schedule_data || [],
            totalTravelTime: schedule.total_travel_time_minutes || 0,
          })

          await postmarkClient.sendEmail({
            From: FROM_EMAIL,
            To: docent.email_docent,
            Subject: `Uw Programma - Culturele INTROWEEK MBO 2026 (${formatDayLabel(schedule.dag)})`,
            HtmlBody: emailHtml,
            MessageStream: 'programma-verzonden',
          })

          // Mark as sent
          await supabase
            .from('docent_schedules')
            .update({
              email_sent: true,
              email_sent_at: new Date().toISOString(),
            })
            .eq('id', schedule.id)

          results.sent++
          console.log(`[API] Sent schedule email to docent: ${docent.email_docent}`)
        } catch (error: any) {
          results.failed++
          results.errors.push(`Fout bij ${docent.email_docent}: ${error.message}`)
          console.error(`[API] Failed to send email to ${docent.email_docent}:`, error)
        }
      }
    }

    if (type === 'instelling' || sendAll) {
      // Send emails to instellingen
      let query = supabase
        .from('instelling_schedules')
        .select(`
          *,
          instelling:culturele_instellingen(naam_instelling, email_contactpersoon, naam_contactpersoon, bezoekadres)
        `)
        .eq('email_sent', false)

      if (scheduleId && !sendAll) {
        query = query.eq('id', scheduleId)
      }

      const { data: instellingSchedules, error: isError } = await query

      if (isError) {
        console.error('[API] Failed to fetch instelling schedules:', isError)
        return NextResponse.json({ error: 'Failed to fetch schedules' }, { status: 500 })
      }

      for (const schedule of instellingSchedules || []) {
        const instelling = schedule.instelling as any
        if (!instelling?.email_contactpersoon) {
          results.errors.push(`Geen email voor instelling: ${instelling?.naam_instelling || schedule.instelling_id}`)
          results.failed++
          continue
        }

        try {
          const emailHtml = generateInstellingScheduleEmail({
            institutionName: instelling.naam_instelling || 'Instelling',
            contactPerson: instelling.naam_contactpersoon || 'Contactpersoon',
            address: instelling.bezoekadres || '',
            date: schedule.dag,
            timeSlots: schedule.schedule_data || [],
            totalClasses: schedule.total_classes || 0,
            totalStudents: schedule.total_students_estimate || 0,
          })

          await postmarkClient.sendEmail({
            From: FROM_EMAIL,
            To: instelling.email_contactpersoon,
            Subject: `Bezoekers Programma - Culturele INTROWEEK MBO 2026 (${formatDayLabel(schedule.dag)})`,
            HtmlBody: emailHtml,
            MessageStream: 'programma-verzonden',
          })

          // Mark as sent
          await supabase
            .from('instelling_schedules')
            .update({
              email_sent: true,
              email_sent_at: new Date().toISOString(),
            })
            .eq('id', schedule.id)

          results.sent++
          console.log(`[API] Sent schedule email to instelling: ${instelling.email_contactpersoon}`)
        } catch (error: any) {
          results.failed++
          results.errors.push(`Fout bij ${instelling.email_contactpersoon}: ${error.message}`)
          console.error(`[API] Failed to send email to ${instelling.email_contactpersoon}:`, error)
        }
      }
    }

    return NextResponse.json({
      success: true,
      results,
      message: `${results.sent} emails verzonden, ${results.failed} mislukt`,
    })
  } catch (error: any) {
    console.error('[API] Send schedules error:', error)
    return NextResponse.json(
      { error: error?.message || 'Failed to send schedule emails' },
      { status: 500 }
    )
  }
}

// GET: Check status of schedule emails
export async function GET(_request: NextRequest) {
  try {
    const supabase = await createClient()
    if (!supabase) {
      return NextResponse.json({ error: 'Supabase not configured' }, { status: 500 })
    }

    // Get counts
    const { count: docentTotal } = await supabase
      .from('docent_schedules')
      .select('*', { count: 'exact', head: true })

    const { count: docentSent } = await supabase
      .from('docent_schedules')
      .select('*', { count: 'exact', head: true })
      .eq('email_sent', true)

    const { count: instellingTotal } = await supabase
      .from('instelling_schedules')
      .select('*', { count: 'exact', head: true })

    const { count: instellingSent } = await supabase
      .from('instelling_schedules')
      .select('*', { count: 'exact', head: true })
      .eq('email_sent', true)

    return NextResponse.json({
      docenten: {
        total: docentTotal || 0,
        sent: docentSent || 0,
        pending: (docentTotal || 0) - (docentSent || 0),
      },
      instellingen: {
        total: instellingTotal || 0,
        sent: instellingSent || 0,
        pending: (instellingTotal || 0) - (instellingSent || 0),
      },
    })
  } catch (error: any) {
    console.error('[API] Get schedule status error:', error)
    return NextResponse.json(
      { error: error?.message || 'Failed to get status' },
      { status: 500 }
    )
  }
}
