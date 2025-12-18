import express, { Request, Response } from 'express';
import bodyParser from 'body-parser';
import axios from 'axios';
import * as dotenv from 'dotenv';
dotenv.config();

const app = express();
const port = process.env.EMAIL_SERVER_PORT || 5000;

// Middleware to parse JSON body
app.use(bodyParser.json());

// CORS middleware
const cors = require('cors');
app.use(cors({
    origin: process.env.NEXT_PUBLIC_BASE_URL || 'https://cultureleintroweek.nl'
}));

// Email sender address
const FROM_EMAIL = process.env.FROM_EMAIL || 'noreply@cultureleintroweek.nl';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'info@cultureleintroweek.nl';

// =============================================================================
// EMAIL TEMPLATES
// =============================================================================

function getDocentConfirmationEmail(data: {
    teacherName: string;
    email: string;
    college: string;
    program: string;
    address: string;
    classes: Array<{ name: string; studentCount: string; year: string }>;
    selectedDay: string;
    activityCount: number;
    dayPart?: string;
}): string {
    const dayLabels: Record<string, string> = {
        monday: 'Maandag 31 augustus 2026',
        tuesday: 'Dinsdag 1 september 2026',
        wednesday: 'Woensdag 2 september 2026',
        thursday: 'Donderdag 3 september 2026',
        friday: 'Vrijdag 4 september 2026',
    };

    const classesHtml = data.classes.map((cls, i) => `
        <tr>
            <td style="padding: 8px; border: 1px solid #e5e7eb;">${i + 1}</td>
            <td style="padding: 8px; border: 1px solid #e5e7eb;">${cls.name}</td>
            <td style="padding: 8px; border: 1px solid #e5e7eb;">${cls.studentCount}</td>
            <td style="padding: 8px; border: 1px solid #e5e7eb;">${cls.year}</td>
        </tr>
    `).join('');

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
        
        <p>Beste ${data.teacherName},</p>
        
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
                    </tr>
                </thead>
                <tbody>
                    ${classesHtml}
                </tbody>
            </table>
        </div>
        
        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="margin-top: 0; color: #374151;">Voorkeuren</h3>
            <p><strong>Dag:</strong> ${dayLabels[data.selectedDay] || data.selectedDay}</p>
            <p><strong>Aantal activiteiten:</strong> ${data.activityCount}</p>
            ${data.dayPart ? `<p><strong>Dagdeel:</strong> ${data.dayPart === 'morning' ? 'Ochtend (09:00 - 13:00)' : 'Middag (13:00 - 17:00)'}</p>` : ''}
        </div>
        
        <div style="background: #fef3c7; padding: 15px; border-radius: 8px; border-left: 4px solid #f59e0b;">
            <p style="margin: 0;"><strong>Wat nu?</strong></p>
            <p style="margin: 10px 0 0 0;">Het definitieve programma voor uw klas(sen) wordt rond <strong>1 juni 2026</strong> per e-mail verzonden.</p>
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

function getInstellingConfirmationEmail(data: {
    institutionName: string;
    contactPerson: string;
    email: string;
    address: string;
    capacity: number;
    duration: number;
    editToken: string;
}): string {
    const editUrl = `${process.env.NEXT_PUBLIC_BASE_URL || 'https://cultureleintroweek.nl'}/instellingen/bewerken?token=${data.editToken}`;
    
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
            <p><strong>Bezoekadres:</strong> ${data.address}</p>
            <p><strong>Capaciteit:</strong> ${data.capacity} klassen per tijdslot</p>
            <p><strong>Duur programma:</strong> ${data.duration} minuten</p>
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

function getAdminNotificationEmail(type: 'docent' | 'instelling', data: any): string {
    const title = type === 'docent' ? 'Nieuwe Docent Aanmelding' : 'Nieuwe Instelling Aanmelding';
    const adminUrl = `${process.env.NEXT_PUBLIC_BASE_URL || 'https://cultureleintroweek.nl'}/admin/${type === 'docent' ? 'docenten' : 'instellingen'}`;
    
    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
    <h2>${title}</h2>
    <p>Er is een nieuwe aanmelding binnengekomen:</p>
    <pre style="background: #f3f4f6; padding: 15px; border-radius: 8px; overflow-x: auto;">${JSON.stringify(data, null, 2)}</pre>
    <p><a href="${adminUrl}">Bekijk in admin panel</a></p>
</body>
</html>`;
}

// =============================================================================
// API ENDPOINTS
// =============================================================================

// Generic email endpoint
app.post('/api/send-email', async (req: Request, res: Response) => {
    const { from, to, subject, htmlBody } = req.body;

    if (!from || !to || !subject || !htmlBody) {
        return res.status(400).send({ message: 'Missing required email fields.' });
    }

    try {
        const response = await sendEmail(from, to, subject, htmlBody);
        res.status(200).send({
            message: 'Email sent successfully!',
            postmarkId: response.data.MessageID
        });
    } catch (error: any) {
        console.error('Postmark API Error:', error.response ? error.response.data : error.message);
        res.status(500).send({
            message: 'Failed to send email.',
            error: error.response ? error.response.data.Message : 'Server error'
        });
    }
});

// Docent confirmation email endpoint
app.post('/api/send-email/docent-confirmation', async (req: Request, res: Response) => {
    const { teacherName, email, college, program, address, classes, selectedDay, activityCount, dayPart } = req.body;

    if (!teacherName || !email) {
        return res.status(400).send({ message: 'Missing required fields.' });
    }

    try {
        const htmlBody = getDocentConfirmationEmail({
            teacherName,
            email,
            college,
            program,
            address,
            classes: classes || [],
            selectedDay,
            activityCount,
            dayPart
        });

        // Send confirmation to docent
        await sendEmail(FROM_EMAIL, email, 'Bevestiging Aanmelding - Culturele INTROWEEK MBO 2026', htmlBody);

        // Send notification to admin
        const adminHtml = getAdminNotificationEmail('docent', req.body);
        await sendEmail(FROM_EMAIL, ADMIN_EMAIL, 'Nieuwe Docent Aanmelding', adminHtml);

        res.status(200).send({ message: 'Confirmation email sent successfully!' });
    } catch (error: any) {
        console.error('Email error:', error.response ? error.response.data : error.message);
        res.status(500).send({
            message: 'Failed to send confirmation email.',
            error: error.response ? error.response.data.Message : 'Server error'
        });
    }
});

// Instelling confirmation email endpoint
app.post('/api/send-email/instelling-confirmation', async (req: Request, res: Response) => {
    const { institutionName, contactPerson, email, address, capacity, duration, editToken } = req.body;

    if (!institutionName || !email || !editToken) {
        return res.status(400).send({ message: 'Missing required fields.' });
    }

    try {
        const htmlBody = getInstellingConfirmationEmail({
            institutionName,
            contactPerson,
            email,
            address,
            capacity,
            duration,
            editToken
        });

        // Send confirmation to instelling
        await sendEmail(FROM_EMAIL, email, 'Bevestiging Aanmelding - Culturele INTROWEEK MBO 2026', htmlBody);

        // Send notification to admin
        const adminHtml = getAdminNotificationEmail('instelling', req.body);
        await sendEmail(FROM_EMAIL, ADMIN_EMAIL, 'Nieuwe Instelling Aanmelding', adminHtml);

        res.status(200).send({ message: 'Confirmation email sent successfully!' });
    } catch (error: any) {
        console.error('Email error:', error.response ? error.response.data : error.message);
        res.status(500).send({
            message: 'Failed to send confirmation email.',
            error: error.response ? error.response.data.Message : 'Server error'
        });
    }
});

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

async function sendEmail(from: string, to: string, subject: string, htmlBody: string) {
    return axios.post(
        'https://api.postmarkapp.com/email',
        {
            From: from,
            To: to,
            Subject: subject,
            HtmlBody: htmlBody,
        },
        {
            headers: {
                'X-Postmark-Server-Token': process.env.POSTMARK_API_KEY,
                'Accept': 'application/json',
                'Content-Type': 'application/json',
            },
        }
    );
}

// Health check endpoint
app.get('/api/health', (req: Request, res: Response) => {
    res.status(200).send({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(port, () => {
    console.log(`Email server listening at http://localhost:${port}`);
});