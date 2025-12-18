import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { ServerClient } from "postmark"

// Init Postmark client
const postmarkClient = process.env.POSTMARK_API_KEY 
  ? new ServerClient(process.env.POSTMARK_API_KEY)
  : null;

const FROM_EMAIL = process.env.FROM_EMAIL || "noreply@cultureleintroweek.nl";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "info@cultureleintroweek.nl";

// Day labels for email
const DAY_LABELS: Record<string, string> = {
  monday: "Maandag 31 augustus 2026",
  tuesday: "Dinsdag 1 september 2026",
  wednesday: "Woensdag 2 september 2026",
  thursday: "Donderdag 3 september 2026",
  friday: "Vrijdag 4 september 2026",
};

function generateDocentConfirmationEmail(data: {
  teacherName: string;
  email: string;
  token: string;
  college: string;
  program: string;
  address: string;
  classes: Array<{ 
    name: string; 
    studentCount: string; 
    year: string; 
    mentorAttending?: boolean;
    mentorName?: string;
    mentorPhone?: string;
    mentorEmail?: string;
  }>;
  selectedDays: Array<{ day: string; activityCount: string; dayPart: string }>;
}): string {
  const classesHtml = data.classes.map((cls, i) => `
    <tr>
      <td style="padding: 8px; border: 1px solid #e5e7eb;">${i + 1}</td>
      <td style="padding: 8px; border: 1px solid #e5e7eb;">${cls.name}</td>
      <td style="padding: 8px; border: 1px solid #e5e7eb;">${cls.studentCount}</td>
      <td style="padding: 8px; border: 1px solid #e5e7eb;">${cls.year}</td>
      <td style="padding: 8px; border: 1px solid #e5e7eb;">
        ${cls.mentorAttending 
          ? `<span style="color: #15803d;">✓ ${cls.mentorName}<br><small>${cls.mentorPhone}<br>${cls.mentorEmail}</small></span>` 
          : '<span style="color: #9ca3af;">-</span>'}
      </td>
    </tr>
  `).join("");

  const getDayPartLabel = (dayPart: string) => {
    switch(dayPart) {
      case "morning": return "Ochtend (09:00 - 13:00)";
      case "afternoon": return "Middag (13:00 - 17:00)";
      case "both": return "Hele dag (09:00 - 17:00)";
      default: return dayPart;
    }
  };

  const selectedDaysHtml = data.selectedDays.map((day) => `
    <div style="background: #f3f4f6; padding: 12px; border-radius: 6px; margin: 8px 0;">
      <p style="margin: 0; font-weight: bold;">${DAY_LABELS[day.day] || day.day}</p>
      <p style="margin: 5px 0 0 0; color: #6b7280;">
        ${day.activityCount} activiteit${day.activityCount !== "1" ? "en" : ""} • ${getDayPartLabel(day.dayPart)}
      </p>
    </div>
  `).join("");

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
  </div>
  
  <div style="background: #f9fafb; padding: 30px; border: 1px solid #e5e7eb; border-top: none;">
    <h2 style="color: #9333ea; margin-top: 0;">Bevestiging Aanmelding</h2>
    
    <p>Beste <strong>${data.teacherName}</strong>,</p>
    
    <p>Bedankt voor uw aanmelding voor de Culturele INTROWEEK MBO 2026! Hieronder vindt u een overzicht van uw aanmelding.</p>
    
    <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
      <h3 style="margin-top: 0; color: #374151;">Uw Gegevens</h3>
      <p><strong>Naam:</strong> ${data.teacherName}</p>
      <p><strong>E-mail:</strong> ${data.email}</p>
      <p><strong>College:</strong> ${data.college}</p>
      <p><strong>Opleiding:</strong> ${data.program}</p>
      <p><strong>Adres:</strong> ${data.address}</p>
    </div>
    
    <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
      <h3 style="margin-top: 0; color: #374151;">Aangemelde Klassen</h3>
      <table style="width: 100%; border-collapse: collapse;">
        <thead>
          <tr style="background: #f3f4f6;">
            <th style="padding: 8px; border: 1px solid #e5e7eb; text-align: left;">#</th>
            <th style="padding: 8px; border: 1px solid #e5e7eb; text-align: left;">Klas</th>
            <th style="padding: 8px; border: 1px solid #e5e7eb; text-align: left;">Studenten</th>
            <th style="padding: 8px; border: 1px solid #e5e7eb; text-align: left;">Leerjaar</th>
            <th style="padding: 8px; border: 1px solid #e5e7eb; text-align: left;">Mentor</th>
          </tr>
        </thead>
        <tbody>
          ${classesHtml}
        </tbody>
      </table>
    </div>
    
    <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
      <h3 style="margin-top: 0; color: #374151;">Voorkeuren</h3>
      ${selectedDaysHtml}
    </div>
    
    <div style="background: #fef3c7; padding: 15px; border-radius: 8px; border-left: 4px solid #f59e0b;">
      <p style="margin: 0;"><strong>Wat nu?</strong></p>
      <p style="margin: 10px 0 0 0;">Het definitieve programma voor uw klas(sen) wordt rond <strong>1 juni 2026</strong> per e-mail verzonden. Tot dit datum kunt u uw aanmelding nog aanpassen via de onderstaande knop.</p>
    </div>

    <a style="display: inline-block; margin-top: 20px; padding: 10px 20px; background: #9333ea; color: white; text-decoration: none; border-radius: 5px;" href="https://cultureleintroweek.nl/docenten/bewerken/${data.token}">Aanmelding Bewerken</a>
    
    <p style="margin-top: 30px;">Met vriendelijke groet,<br>Het team van de Culturele INTROWEEK MBO</p>
  </div>
  
  <div style="background: #374151; padding: 20px; text-align: center; border-radius: 0 0 10px 10px;">
    <p style="color: #9ca3af; margin: 0; font-size: 14px;">
      Culturele INTROWEEK MBO 2026 | 31 augustus - 4 september 2026
    </p>
  </div>
</body>
</html>`;
}

function generateDocentEditEmail(data: {
  teacherName: string;
  email: string;
  token: string;
  college: string;
  program: string;
  address: string;
  classes: Array<{ 
    name: string; 
    studentCount: string; 
    year: string; 
    mentorAttending?: boolean;
    mentorName?: string;
    mentorPhone?: string;
    mentorEmail?: string;
  }>;
  selectedDays: Array<{ day: string; activityCount: string; dayPart: string }>;
}): string {
  const classesHtml = data.classes.map((cls, i) => `
    <tr>
      <td style="padding: 8px; border: 1px solid #e5e7eb;">${i + 1}</td>
      <td style="padding: 8px; border: 1px solid #e5e7eb;">${cls.name}</td>
      <td style="padding: 8px; border: 1px solid #e5e7eb;">${cls.studentCount}</td>
      <td style="padding: 8px; border: 1px solid #e5e7eb;">${cls.year}</td>
      <td style="padding: 8px; border: 1px solid #e5e7eb;">
        ${cls.mentorAttending 
          ? `<span style="color: #15803d;">✓ ${cls.mentorName}<br><small>${cls.mentorPhone}<br>${cls.mentorEmail}</small></span>` 
          : '<span style="color: #9ca3af;">-</span>'}
      </td>
    </tr>
  `).join("");

  const getDayPartLabel = (dayPart: string) => {
    switch(dayPart) {
      case "morning": return "Ochtend (09:00 - 13:00)";
      case "afternoon": return "Middag (13:00 - 17:00)";
      case "both": return "Hele dag (09:00 - 17:00)";
      default: return dayPart;
    }
  };

  const selectedDaysHtml = data.selectedDays.map((day) => `
    <div style="background: #f3f4f6; padding: 12px; border-radius: 6px; margin: 8px 0;">
      <p style="margin: 0; font-weight: bold;">${DAY_LABELS[day.day] || day.day}</p>
      <p style="margin: 5px 0 0 0; color: #6b7280;">
        ${day.activityCount} activiteit${day.activityCount !== "1" ? "en" : ""} • ${getDayPartLabel(day.dayPart)}
      </p>
    </div>
  `).join("");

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
  </div>
  
  <div style="background: #f9fafb; padding: 30px; border: 1px solid #e5e7eb; border-top: none;">
    <h2 style="color: #9333ea; margin-top: 0;">Bevestiging Aanmelding</h2>
    
    <p>Beste <strong>${data.teacherName}</strong>,</p>
    
    <p>Bedankt voor uw aanmelding voor de Culturele INTROWEEK MBO 2026! Hieronder vindt u een overzicht van uw aanmelding.</p>
    
    <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
      <h3 style="margin-top: 0; color: #374151;">Uw Gegevens</h3>
      <p><strong>Naam:</strong> ${data.teacherName}</p>
      <p><strong>E-mail:</strong> ${data.email}</p>
      <p><strong>College:</strong> ${data.college}</p>
      <p><strong>Opleiding:</strong> ${data.program}</p>
      <p><strong>Adres:</strong> ${data.address}</p>
    </div>
    
    <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
      <h3 style="margin-top: 0; color: #374151;">Aangemelde Klassen</h3>
      <table style="width: 100%; border-collapse: collapse;">
        <thead>
          <tr style="background: #f3f4f6;">
            <th style="padding: 8px; border: 1px solid #e5e7eb; text-align: left;">#</th>
            <th style="padding: 8px; border: 1px solid #e5e7eb; text-align: left;">Klas</th>
            <th style="padding: 8px; border: 1px solid #e5e7eb; text-align: left;">Studenten</th>
            <th style="padding: 8px; border: 1px solid #e5e7eb; text-align: left;">Leerjaar</th>
            <th style="padding: 8px; border: 1px solid #e5e7eb; text-align: left;">Mentor</th>
          </tr>
        </thead>
        <tbody>
          ${classesHtml}
        </tbody>
      </table>
    </div>
    
    <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
      <h3 style="margin-top: 0; color: #374151;">Voorkeuren</h3>
      ${selectedDaysHtml}
    </div>
    
    <div style="background: #fef3c7; padding: 15px; border-radius: 8px; border-left: 4px solid #f59e0b;">
      <p style="margin: 0;"><strong>Wat nu?</strong></p>
      <p style="margin: 10px 0 0 0;">Het definitieve programma voor uw klas(sen) wordt rond <strong>1 juni 2026</strong> per e-mail verzonden. Tot dit datum kunt u uw aanmelding nog aanpassen via de onderstaande knop.</p>
    </div>

    <a style="display: inline-block; margin-top: 20px; padding: 10px 20px; background: #9333ea; color: white; text-decoration: none; border-radius: 5px;" href="https://cultureleintroweek.nl/docenten/bewerken/${data.token}">Aanmelding Bewerken</a>
    
    <p style="margin-top: 30px;">Met vriendelijke groet,<br>Het team van de Culturele INTROWEEK MBO</p>
  </div>
  
  <div style="background: #374151; padding: 20px; text-align: center; border-radius: 0 0 10px 10px;">
    <p style="color: #9ca3af; margin: 0; font-size: 14px;">
      Culturele INTROWEEK MBO 2026 | 31 augustus - 4 september 2026
    </p>
  </div>
</body>
</html>`;
}


export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    if (!supabase) {
      console.warn("[API] Docenten aanmelding skipped - Supabase not configured")
      return NextResponse.json(
        { error: "Database niet beschikbaar" },
        { status: 503 }
      )
    }

    const body = await request.json()
    const editToken = crypto.randomUUID()
    
    const {
      teacherName,
      email,
      function: functie,
      college,
      customCollege,
      program,
      street,
      number,
      postcode,
      city,
      selectedDays,
      classes,
    } = body

    // Validate required fields
    if (!teacherName || !email || !functie || !college || !program || !selectedDays || selectedDays.length === 0) {
      return NextResponse.json(
        { error: "Alle verplichte velden moeten ingevuld worden" },
        { status: 400 }
      )
    }

    const adresOpleiding = `${street} ${number}, ${postcode} ${city}`

    const klassenData = (classes || []).map((cls: any) => ({
      name: cls.name,
      studentCount: cls.studentCount,
      year: cls.year === "anders" ? cls.customYear : cls.year,
      previousParticipation: cls.previousParticipation === "yes",
      previousVisits: cls.previousVisits ? cls.previousVisits.split(",").map((v: string) => v.trim()).filter(Boolean) : [],
      mentorAttending: cls.mentorAttending || false,
      mentorName: cls.mentorAttending ? cls.mentorName : null,
      mentorPhone: cls.mentorAttending ? cls.mentorPhone : null,
      mentorEmail: cls.mentorAttending ? cls.mentorEmail : null,
    }))

    const voorkeuren = {
      selectedDays: selectedDays.map((day: any) => ({
        day: day.day,
        activityCount: parseInt(day.activityCount) || 1,
        dayPart: day.dayPart || null,
      })),
    }

    // Use custom college name if "anders" was selected
    const collegeName = college === "anders" ? customCollege : college

    // Check if this is an edit (token provided) or new registration
    let existingRecord = null
    if (body.token) {
      const { data: signUp, error: rowError } = await supabase
        .from("docenten_aanmeldingen")
        .select("id")
        .eq("edit_token", body.token)
        .maybeSingle()

      if (rowError) {
        console.warn("Error checking row existence:", rowError)
      }
      existingRecord = signUp
    }

    let resultId: string | null = null

    if (existingRecord) {
      // Update existing record
      const { data, error } = await supabase
        .from("docenten_aanmeldingen")
        .update({
          naam_docent: teacherName,
          email_docent: email,
          functie: functie,
          college: collegeName,
          opleiding: program,
          adres_opleiding: adresOpleiding,
          klassen: klassenData,
          voorkeuren: voorkeuren,
        })
        .eq("edit_token", body.token)
        .select()
        .single()

      if (error) {
        console.error("[API] Docenten update error:", error)
        throw error
      }
      resultId = data?.id

      // Send edit confirmation email
      if (postmarkClient) {
        try {
          const emailHtml = generateDocentEditEmail({
            teacherName,
            email,
            college: collegeName,
            program,
            address: adresOpleiding,
            token: body.token,
            classes: klassenData.map((cls: any) => ({
              name: cls.name,
              studentCount: cls.studentCount,
              year: cls.year,
              mentorAttending: cls.mentorAttending,
              mentorName: cls.mentorName,
              mentorPhone: cls.mentorPhone,
              mentorEmail: cls.mentorEmail,
            })),
            selectedDays: selectedDays.map((day: any) => ({
              day: day.day,
              activityCount: day.activityCount,
              dayPart: day.dayPart,
            })),
          })

          await postmarkClient.sendEmail({
            From: FROM_EMAIL,
            To: email,
            Subject: "Bevestiging Wijziging - Culturele INTROWEEK MBO 2026",
            HtmlBody: emailHtml,
            MessageStream: "registratie-voltooid",
          })

          console.log("[API] Edit confirmation email sent successfully")
        } catch (emailError: any) {
          console.error("[API] Failed to send edit confirmation email:", emailError)
        }
      }
    } else {
      // Insert new record
      const { data, error } = await supabase
        .from("docenten_aanmeldingen")
        .insert({
          naam_docent: teacherName,
          email_docent: email,
          edit_token: editToken,
          functie: functie,
          college: collegeName,
          opleiding: program,
          adres_opleiding: adresOpleiding,
          klassen: klassenData,
          voorkeuren: voorkeuren,
          status: "pending",
        })
        .select()
        .single()

      if (error) {
        console.error("[API] Docenten insert error:", error)
        throw error
      }
      resultId = data?.id

      // Send confirmation email
      if (postmarkClient) {
        try {
          const emailHtml = generateDocentConfirmationEmail({
            teacherName,
            email,
            college: collegeName,
            program,
            address: adresOpleiding,
            token: editToken,
            classes: klassenData.map((cls: any) => ({
              name: cls.name,
              studentCount: cls.studentCount,
              year: cls.year,
              mentorAttending: cls.mentorAttending,
              mentorName: cls.mentorName,
              mentorPhone: cls.mentorPhone,
              mentorEmail: cls.mentorEmail,
            })),
            selectedDays: selectedDays.map((day: any) => ({
              day: day.day,
              activityCount: day.activityCount,
              dayPart: day.dayPart,
            })),
          })

          await postmarkClient.sendEmail({
            From: FROM_EMAIL,
            To: email,
            Subject: "Bevestiging Aanmelding - Culturele INTROWEEK MBO 2026",
            HtmlBody: emailHtml,
            MessageStream: "registratie-voltooid",
          })

          console.log("[API] Confirmation email sent successfully")
        } catch (emailError: any) {
          console.error("[API] Failed to send confirmation email:", emailError)
        }
      }

      // Track analytics for new registrations
      try {
        await supabase.from("analytics_events").insert({
          event_type: "docent_registration",
          event_data: {
            college: collegeName,
            classCount: klassenData.length,
            selectedDays: selectedDays.map((d: any) => d.day),
            totalActivities: selectedDays.reduce((sum: number, d: any) => sum + (parseInt(d.activityCount) || 1), 0),
            timestamp: new Date().toISOString(),
          },
        })
      } catch (analyticsError) {
        console.warn("[API] Failed to track analytics:", analyticsError)
      }
    }

    return NextResponse.json(
      { 
        message: existingRecord ? "Aanmelding succesvol bijgewerkt" : "Aanmelding succesvol ontvangen",
        id: resultId 
      },
      { status: existingRecord ? 200 : 201 }
    )
      
  } catch (error: any) {
    console.error("[API] Docenten aanmelding error:", error)
    return NextResponse.json(
      { error: error?.message || "Er is een fout opgetreden bij het aanmelden" },
      { status: 500 }
    )
  }
}
