import { NextRequest, NextResponse } from "next/server";
import { ServerClient } from "postmark";
import { createClient } from "@/lib/supabase/server";

// Initialize Postmark client
const postmarkClient = process.env.POSTMARK_API_KEY
  ? new ServerClient(process.env.POSTMARK_API_KEY)
  : null;

const FROM_EMAIL = process.env.FROM_EMAIL || "noreply@cultureleintroweek.nl";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "info@cultureleintroweek.nl";
const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "https://cultureleintroweek.nl";

function generateInstellingConfirmationEmail(data: {
  institutionName: string;
  contactPerson: string;
  email: string;
  address: {
    visitStreet: string;
    visitNumber: string;
    visitPostcode: string;
    visitCity: string;
  };
  capacity: number;
  durationInt: number;
  editToken: string;
}): string {
  const editUrl = `${BASE_URL}/instellingen/bewerken?token=${data.editToken}`;

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #ec4899 0%, #f59e0b 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
    <h1 style="color: white; margin: 0;">Culturele INTROWEEK MBO 2026</h1>
  </div>
  
  <div style="background: #f9fafb; padding: 30px; border: 1px solid #e5e7eb; border-top: none;">
    <h2 style="color: #ec4899; margin-top: 0;">Bevestiging Aanmelding Instelling</h2>
    
    <p>Beste ${data.contactPerson},</p>
    
    <p>Bedankt voor het aanmelden van <strong>${data.institutionName}</strong> voor de Culturele INTROWEEK MBO 2026!</p>
    
    <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
      <h3 style="margin-top: 0; color: #374151;">Uw Aanmelding</h3>
      <p><strong>Instelling:</strong> ${data.institutionName}</p>
      <p><strong>Contactpersoon:</strong> ${data.contactPerson}</p>
      <p><strong>E-mail:</strong> ${data.email}</p>
      <p><strong>Bezoekadres:</strong> ${data.address.visitStreet} ${data.address.visitNumber}, ${data.address.visitPostcode} ${data.address.visitCity}</p>
      <p><strong>Capaciteit:</strong> ${data.capacity} klas(sen) per tijdslot</p>
      <p><strong>Duur programma:</strong> ${data.durationInt} minuten</p>
    </div>
    
    <div style="background: #ecfdf5; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center;">
      <h3 style="margin-top: 0; color: #059669;">Gegevens Bewerken</h3>
      <p>U kunt uw gegevens tot <strong>1 januari 2026</strong> aanpassen via onderstaande link:</p>
      <a href="${editUrl}" style="display: inline-block; background: #ec4899; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">Gegevens Bewerken</a>
      <p style="font-size: 12px; color: #6b7280; margin-top: 15px;">Of kopieer deze link: ${editUrl}</p>
    </div>
    
    <div style="background: #fef3c7; padding: 15px; border-radius: 8px; border-left: 4px solid #f59e0b;">
      <p style="margin: 0;"><strong>Belangrijk:</strong></p>
      <p style="margin: 10px 0 0 0;">Bewaar deze e-mail goed! De link hierboven is de enige manier om uw gegevens te bewerken.</p>
    </div>
    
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

function generateInstellingEditEmail(data: {
  institutionName: string;
  contactPerson: string;
  email: string;
  address: {
    visitStreet: string;
    visitNumber: string;
    visitPostcode: string;
    visitCity: string;
  };
  capacity: number;
  durationInt: number;
  editToken: string;
}): string {
  const editUrl = `${BASE_URL}/instellingen/bewerken?token=${data.editToken}`;

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #ec4899 0%, #f59e0b 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
    <h1 style="color: white; margin: 0;">Culturele INTROWEEK MBO 2026</h1>
  </div>
  
  <div style="background: #f9fafb; padding: 30px; border: 1px solid #e5e7eb; border-top: none;">
    <h2 style="color: #ec4899; margin-top: 0;">Bevestiging Aanmelding Instelling</h2>
    
    <p>Beste ${data.contactPerson},</p>
    
    <p>Uw aanmelding voor <strong>${data.institutionName}</strong> voor de Culturele INTROWEEK MBO 2026 is succesvol gewijzigd!</p>
    
    <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
      <h3 style="margin-top: 0; color: #374151;">Uw Aanmelding</h3>
      <p><strong>Instelling:</strong> ${data.institutionName}</p>
      <p><strong>Contactpersoon:</strong> ${data.contactPerson}</p>
      <p><strong>E-mail:</strong> ${data.email}</p>
      <p><strong>Bezoekadres:</strong> ${data.address.visitStreet} ${data.address.visitNumber}, ${data.address.visitPostcode} ${data.address.visitCity}</p>
      <p><strong>Capaciteit:</strong> ${data.capacity} klas(sen) per tijdslot</p>
      <p><strong>Duur programma:</strong> ${data.durationInt} minuten</p>
    </div>
    
    <div style="background: #ecfdf5; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center;">
      <h3 style="margin-top: 0; color: #059669;">Gegevens Bewerken</h3>
      <p>U kunt uw gegevens tot <strong>1 januari 2026</strong> aanpassen via onderstaande link:</p>
      <a href="${editUrl}" style="display: inline-block; background: #ec4899; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">Gegevens Bewerken</a>
      <p style="font-size: 12px; color: #6b7280; margin-top: 15px;">Of kopieer deze link: ${editUrl}</p>
    </div>
    
    <div style="background: #fef3c7; padding: 15px; border-radius: 8px; border-left: 4px solid #f59e0b;">
      <p style="margin: 0;"><strong>Belangrijk:</strong></p>
      <p style="margin: 10px 0 0 0;">Bewaar deze e-mail goed! De link hierboven is de enige manier om uw gegevens te bewerken.</p>
    </div>
    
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

// Endpoint to send confirmation email after successful registration
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    if (!supabase) {
      console.warn("[API] Instelling aanmelding skipped - Supabase not configured");
      return NextResponse.json(
        { error: "Database niet beschikbaar" },
        { status: 503 }
      );
    }

    const body = await request.json();
    const editToken = crypto.randomUUID();

    const {
      institutionName,
      algemeenEmail,
      website,
      contactPerson,
      logo,
      email,
      address,
      sameAddress,
      addressUnknown,
      postadres,
      beschrijvingInstelling,
      beschrijvingActiviteit,
      capacity,
      duration,
      durationInt,
      availInt,
      opmerkingen,
      token,
    } = body;

    // Validate required fields
    if (!institutionName || !email) {
      return NextResponse.json(
        { error: "Verplichte velden ontbreken" },
        { status: 400 }
      );
    }

    if (!postmarkClient) {
      console.warn("[API] Postmark not configured, skipping email");
      return NextResponse.json(
        { message: "Email service niet geconfigureerd", skipped: true },
        { status: 200 }
      );
    }

    // Check if row with edit token exists (for edits)
    let existingRecord = null;
    if (token) {
      const { data: signUp, error: lookupError } = await supabase
        .from("culturele_instellingen")
        .select("id")
        .eq("edit_token", token)
        .maybeSingle();

      if (lookupError) {
        console.warn("Error checking row existence:", lookupError);
      }
      existingRecord = signUp;
    }

    // Handle logo upload
    let logoUrl = null;
    if (logo) {
      try {
        const fileExt = logo.name?.split(".").pop() || "png";
        const fileName = `${existingRecord ? token : editToken}.${fileExt}`;

        // Delete old logo if updating
        if (existingRecord && token) {
          await supabase.storage
            .from("institution-logos")
            .remove([`${token}.*`]);
        }

        const { error: uploadError } = await supabase.storage
          .from("institution-logos")
          .upload(fileName, logo);

        if (uploadError) {
          console.warn("Logo upload error:", uploadError);
        } else {
          const { data: { publicUrl } } = supabase.storage
            .from("institution-logos")
            .getPublicUrl(fileName);
          logoUrl = publicUrl;
        }
      } catch (logoError) {
        console.warn("Logo processing error:", logoError);
      }
    }

    if (existingRecord) {
      // Update existing registration
      const { data: updateData, error: updateError } = await supabase
        .from("culturele_instellingen")
        .update({
          naam_instelling: institutionName,
          algemeen_email: algemeenEmail,
          website: website || null,
          naam_contactpersoon: contactPerson,
          email_contactpersoon: email,
          logo_url: logoUrl,
          postadres: postadres,
          bezoekadres: address,
          same_address: sameAddress,
          address_unknown: addressUnknown,
          beschrijving_instelling: beschrijvingInstelling,
          beschrijving_activiteit: beschrijvingActiviteit,
          aantal_klassen_per_tijdslot: capacity,
          tijdsduur_minuten: duration,
          beschikbaarheid: availInt,
          opmerkingen: opmerkingen || null,
        })
        .eq("id", existingRecord.id)
        .select()
        .single();

      if (updateError) {
        console.error("[API] Instelling update error:", updateError);
        throw updateError;
      }

      // Send edit confirmation email
      try {
        const emailHtml = generateInstellingEditEmail({
          institutionName,
          contactPerson,
          email,
          address,
          capacity,
          durationInt,
          editToken: token, // Use existing token for edit link
        });

        await postmarkClient.sendEmail({
          From: FROM_EMAIL,
          To: email,
          Subject: "Bevestiging Wijziging - Culturele INTROWEEK MBO 2026",
          HtmlBody: emailHtml,
          MessageStream: "registratie-voltooid",
        });

        console.log("[API] Instelling edit confirmation email sent successfully");
      } catch (emailError: any) {
        console.error("[API] Failed to send edit confirmation email:", emailError);
      }

      return NextResponse.json(
        { message: "Aanmelding succesvol bijgewerkt" },
        { status: 200 }
      );
    } else {
      // Insert new registration
      const { data: insertData, error: insertError } = await supabase
        .from("culturele_instellingen")
        .insert({
          naam_instelling: institutionName,
          algemeen_email: algemeenEmail,
          website: website || null,
          naam_contactpersoon: contactPerson,
          email_contactpersoon: email,
          logo_url: logoUrl,
          postadres: postadres,
          bezoekadres: address,
          same_address: sameAddress,
          address_unknown: addressUnknown,
          beschrijving_instelling: beschrijvingInstelling,
          beschrijving_activiteit: beschrijvingActiviteit,
          aantal_klassen_per_tijdslot: capacity,
          tijdsduur_minuten: duration,
          beschikbaarheid: availInt,
          opmerkingen: opmerkingen,
          edit_token: editToken,
        })
        .select()
        .single();

      if (insertError) {
        console.error("[API] Instelling insert error:", insertError);
        throw insertError;
      }

      // Send confirmation email
      try {
        const emailHtml = generateInstellingConfirmationEmail({
          institutionName,
          contactPerson,
          email,
          address: postadres,
          capacity,
          durationInt,
          editToken,
        });

        await postmarkClient.sendEmail({
          From: FROM_EMAIL,
          To: email,
          Subject: "Bevestiging Aanmelding - Culturele INTROWEEK MBO 2026",
          HtmlBody: emailHtml,
          MessageStream: "registratie-voltooid",
        });

        console.log("[API] Instelling confirmation email sent successfully");
      } catch (emailError: any) {
        console.error("[API] Failed to send confirmation email:", emailError);
      }

      return NextResponse.json(
        { message: "Bevestigingsmail verzonden" },
        { status: 201 }
      );
    }
  } catch (error: any) {
    console.error("[API] Unexpected error:", error);
    return NextResponse.json(
      { error: error?.message || "Er is een onverwachte fout opgetreden" },
      { status: 500 }
    );
  }
}
