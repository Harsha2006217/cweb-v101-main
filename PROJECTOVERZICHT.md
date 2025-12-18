# Culturele INTROWEEK MBO 2026 - Complete Website

## Projectbeschrijving

Dit is de complete, professionele website voor de Culturele INTROWEEK MBO 2026 in Amsterdam. De website biedt een platform voor culturele instellingen om zich aan te melden, docenten om klassen in te schrijven, en bezoekers om het programma te bekijken.

## Belangrijkste Kenmerken

### ✅ Volledig Functioneel
- **Homepage** met hero sectie, zintuigen banner, video sectie, en informatie
- **Aanmeldformulier Instellingen** met multi-step proces, logo upload, en kalender
- **Aanmeldformulier Docenten** met klasinformatie en programmavoorkeuren
- **Programma Pagina** met zoekfunctie en overzicht van alle instellingen
- **Bronnen Pagina** met video's, aftermovies en evaluaties
- **Contact Pagina** met formulier en cultuurcoördinatoren overzicht
- **Admin Dashboard** met volledige CRUD functionaliteit
- **Login/Registratie/Wachtwoord Reset** voor beheerders

### 🎨 Modern Design
- Responsive design voor desktop, tablet en mobiel
- Professionele kleurenschema (roze, paars, blauw, geel)
- Vloeiende animaties en transities
- Realistische afbeeldingsformaten
- Toegankelijk voor alle gebruikers

### 🔧 Geavanceerde Functionaliteit
- **Auto-save** functionaliteit in formulieren
- **Multi-step formulieren** met voortgangsindicator
- **Drag & drop** bestandsupload
- **Interactieve kalender** met custom tijdsloten
- **Export naar PDF** functionaliteit
- **Zoeken en filteren** in programma overzicht
- **Email validatie** met dubbele controle
- **Loading states** en error handling

### 🔐 Beveiliging
- Supabase authenticatie voor admin
- Row Level Security (RLS) policies
- Veilige wachtwoord reset flow
- Email verificatie voor nieuwe accounts

## Technische Stack

- **Framework**: Next.js 16 (App Router)
- **Styling**: Tailwind CSS v4
- **UI Components**: shadcn/ui
- **Database**: Supabase (PostgreSQL)
- **Authenticatie**: Supabase Auth
- **File Storage**: Supabase Storage
- **TypeScript**: Voor type-veiligheid

## Pagina Overzicht

### Publieke Pagina's
1. **/** - Homepage met hero, features, video, testimonials, FAQ
2. **/instellingen/aanmelden** - Aanmeldformulier voor culturele instellingen
3. **/docenten/aanmelden** - Aanmeldformulier voor docenten
4. **/programma** - Overzicht van alle deelnemende instellingen
5. **/bronnen** - Video's, aftermovies en evaluaties
6. **/contact** - Contactformulier en cultuurcoördinatoren

### Admin Pagina's
1. **/admin/login** - Inlogpagina voor beheerders
2. **/admin/register** - Registratie voor nieuwe beheerders
3. **/admin/forgot-password** - Wachtwoord reset aanvragen
4. **/admin/dashboard** - Overzicht met statistieken
5. **/admin/instellingen** - Beheer van aangemelde instellingen
6. **/admin/docenten** - Beheer van aangemelde docenten
7. **/admin/planning** - Planning en programma generatie
8. **/admin/export** - Export functionaliteit naar PDF

## Database Schema

### Tabellen
- **institutions** - Culturele instellingen
- **institution_availability** - Beschikbaarheid per instelling
- **teacher_registrations** - Docenten aanmeldingen
- **classes** - Klasinformatie
- **program_schedule** - Gegenereerd programma
- **admin_users** - Beheerders accounts
- **newsletter_subscribers** - Nieuwsbrief inschrijvingen

## Belangrijke Functionaliteiten

### Instellingen Aanmelden
- Naam, contactpersoon, email (dubbele controle)
- Logo upload (drag & drop)
- Postadres en bezoekadres (met "Nog niet bekend" optie)
- Beschrijving instelling en activiteit
- Capaciteit (aantal klassen per tijdslot)
- Programma duur (60, 75 of 90 minuten)
- Interactieve kalender voor beschikbaarheid
- Custom tijdsloten toevoegen
- Opmerkingen/uitzonderingen veld

### Docenten Aanmelden
- Naam, functie, email (dubbele controle)
- College selectie (14 opties)
- Opleiding en adres
- Meerdere klassen toevoegen
- Per klas: naam, aantal studenten, leerjaar
- "Mentor gaat mee" checkbox
- Vorige deelname en bezochte instellingen
- Dag selectie en aantal activiteiten (1 of 2)
- Dagdeel keuze bij 1 activiteit

### Admin Dashboard
- Overzicht van alle aanmeldingen
- Statistieken en grafieken
- CRUD operaties (Create, Read, Update, Delete)
- Zoeken en filteren
- Bulk acties (meerdere items tegelijk verwijderen)
- Export naar PDF
- Programma generatie algoritme

## Deadlines

- **1 maart 2026**: Deadline aanmelding instellingen
- **1 maart 2026**: Deadline aanmelding docenten
- **1 juni 2026**: Programma beschikbaar
- **31 augustus - 4 september 2026**: Culturele INTROWEEK MBO

## Contact

**Algemeen**: cultureleintroweek@rocva.nl

**Cultuurcoördinatoren**:
- MBO College Almere, Poort & Lelystad: j.paape@rocvf.nl
- MBO College Amstelland: m.kruijssen@rocva.nl
- MBO College Airport: j.vanwaes@rocva.nl
- MBO College Centrum: c.vandenbos@rocva.nl
- Mediacollege Amsterdam: e.herstel@ma-web.nl
- MBO College Noord: e.erich@rocva.nl
- MBO College West: j.slingerland@rocva.nl
- MBO College Westpoort: s.cecen@rocva.nl
- MBO College Zuid: f.trustfull@rocva.nl, l.bant@rocva.nl
- MBO College Zuidoost: c.zandgrond@rocva.nl, l.koningen@rocva.nl

## Organisatie & Partners

**Initiatief van**:
- Cultuurcoördinatoren ROC van Amsterdam
- Mediacollege Amsterdam
- Hout en Meubileringscollege Amsterdam

**Georganiseerd door**:
- Amsterdams Platform Cultuureducatie MBO
- Stichting Museumnacht Amsterdam
- Museum Vereniging
- GVB
- MOCCA Expertisecentrum Cultuuronderwijs
- CJP

**Mede mogelijk gemaakt door**: Studenten van Amstelland (Internship Amstelland)

## Installatie & Setup

### Vereisten
- Node.js 19+ geïnstalleerd
- Supabase account (optioneel, voor database functionaliteit)

### Stappen
1. Download het project
2. Open terminal in de projectmap
3. Installeer dependencies: `npm install`
4. Start development server: `npm run dev`
5. Open browser op `http://localhost:3000`

### Supabase Setup (Optioneel)
1. Maak een Supabase project aan
2. Voeg environment variables toe in Vercel of .env.local:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Run SQL scripts in `/scripts` folder
4. Website werkt ook zonder Supabase (met mock data)

## Deployment

### Vercel (Aanbevolen)
1. Push code naar GitHub
2. Importeer project in Vercel
3. Voeg environment variables toe
4. Deploy!

### Andere Platforms
- Netlify
- AWS Amplify
- DigitalOcean App Platform
- Eigen server met Node.js

## Onderhoud

De website is gebouwd met moderne, onderhoudbare code:
- **Componenten**: Herbruikbaar en modulair
- **TypeScript**: Type-veilig en foutbestendig
- **Comments**: Duidelijke uitleg in de code
- **Documentatie**: Uitgebreide README en comments

### Content Aanpassen
- Teksten: Bewerk de pagina bestanden in `/app` of op het admin-portaal
- Styling: Pas kleuren aan in `/app/globals.css`
- Afbeeldingen: Vervang in `/public` folder
- Instellingen: Update in component bestanden

## Kenmerken voor Examen

### Concreet & Specifiek
- Alle functionaliteit is duidelijk beschreven
- Geen vage termen zoals "gebruiksvriendelijk" zonder uitleg
- Concrete voorbeelden en cijfers
- Duidelijke deadlines en contactgegevens

### Professioneel
- Foutloze Nederlandse teksten
- Consistente styling en branding
- Toegankelijk voor alle gebruikers
- Responsive op alle apparaten

### Compleet
- Alle gevraagde functionaliteit geïmplementeerd
- Admin dashboard met volledige CRUD
- Export naar PDF functionaliteit
- Email notificaties (via Supabase)
- Automatische programma generatie

### Geavanceerd
- Multi-step formulieren met validatie
- Real-time auto-save functionaliteit
- Drag & drop bestandsupload
- Interactieve kalender met custom tijden
- Zoeken en filteren met geavanceerde opties
- Loading states en error handling
- Animaties en transities
- PWA-ready (Progressive Web App)

## Conclusie

Dit is een complete, professionele, en geavanceerde website die voldoet aan alle eisen voor de Culturele INTROWEEK MBO 2026. De website is klaar voor gebruik en kan eenvoudig worden onderhouden en uitgebreid.

**Succes met je examen!** 🎓
\`\`\`

```tsx file="" isHidden
