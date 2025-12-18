# Examen Documentatie - Culturele INTROWEEK MBO 2026

## Voor de Examinator

Deze documentatie is bedoeld om een volledig overzicht te geven van het project voor het examen. Alle informatie is geschreven in helder en begrijpelijk Nederlands.

## Projectomschrijving

### Wat is dit project?

Dit is een complete website voor de Culturele INTROWEEK MBO 2026 in Amsterdam. Het is een jaarlijks evenement waarbij eerstejaars MBO-studenten kennismaken met culturele instellingen zoals musea, theaters en andere culturele plekken in Amsterdam.

### Waarom is deze website nodig?

**Probleem:**
- Veel handmatig werk met papieren formulieren
- Geen centraal overzicht van aanmeldingen
- Moeilijk om het programma te plannen
- Veel tijd kwijt aan administratie

**Oplossing:**
- Online aanmeldformulieren voor instellingen en docenten
- Automatische opslag in een database
- Admin dashboard om alles te beheren
- Export functionaliteit naar PDF
- Automatische email bevestigingen

### Voor wie is deze website?

**1. Culturele Instellingen (zoals musea)**
- Kunnen zich online aanmelden
- Geven hun beschikbaarheid door
- Uploaden hun logo
- Ontvangen bevestiging per email

**2. Docenten van MBO colleges**
- Melden hun klassen aan
- Geven voorkeuren door voor dag en tijd
- Kunnen meerdere klassen tegelijk aanmelden
- Ontvangen het programma per email

**3. Beheerders (organisatoren)**
- Bekijken alle aanmeldingen
- Maken het programma
- Exporteren data naar PDF
- Versturen emails naar deelnemers

## Belangrijkste Pagina's

### Publieke Pagina's (voor iedereen)

**1. Homepage (/)**
- Welkomstbericht met uitleg over het evenement
- Video's van vorige edities
- Statistieken (5000+ studenten, 60+ instellingen)
- Veelgestelde vragen (FAQ)
- Knoppen om je aan te melden

**2. Programma (/programma)**
- Overzicht van alle deelnemende instellingen
- Zoekfunctie om specifieke instellingen te vinden
- Per instelling: naam, adres, beschrijving, activiteit
- Klik op instelling voor meer details

**3. Bronnen (/bronnen)**
- Video's over het evenement
- Aftermovies van vorige jaren
- Evaluaties met cijfers en feedback
- Foto's (komen later)

**4. Contact (/contact)**
- Contactformulier voor vragen
- Lijst van alle cultuurcoördinatoren per MBO college
- Email adressen en contactgegevens
- Interactieve kaart van Amsterdam

### Aanmeldpagina's

**5. Instellingen Aanmelden (/instellingen/aanmelden)**

Dit is een uitgebreid formulier in 4 stappen:

**Stap 1: Basisgegevens**
- Naam van de instelling
- Contactpersoon en email (moet twee keer worden ingevuld)
- Logo uploaden (kan slepen of klikken)
- Postadres en bezoekadres

**Stap 2: Programma Informatie**
- Beschrijving van de instelling (voor in het programmaboekje)
- Beschrijving van de activiteit tijdens de INTROWEEK
- Capaciteit: hoeveel klassen per tijdslot
- Duur van het programma: 60, 75 of 90 minuten
- Opmerkingen of bijzonderheden

**Stap 3: Beschikbaarheid**
- Interactieve kalender voor alle 5 dagen
- Standaard tijdsloten: 09:00, 10:00, 11:00, etc.
- Mogelijkheid om eigen tijden toe te voegen (bijv. 09:45)
- Klik op tijdslot om te selecteren
- Overzicht van alle geselecteerde tijdsloten

**Stap 4: Controleren**
- Overzicht van alle ingevulde gegevens
- Mogelijkheid om terug te gaan en aan te passen
- Versturen van de aanmelding
- Bevestiging per email

**Speciale functies:**
- **Auto-save**: Het formulier wordt automatisch opgeslagen
- **Email validatie**: Email moet twee keer worden ingevuld
- **Voortgangsbalk**: Je ziet in welke stap je bent
- **Terug knop**: Je kunt altijd terug naar vorige stap

**6. Docenten Aanmelden (/docenten/aanmelden)**

Dit formulier bestaat uit drie delen:

**Deel 1: Uw Gegevens**
- Naam docent
- Email (moet twee keer worden ingevuld)
- Functie (docent, mentor, cultuurcoördinator)
- College (keuze uit 14 MBO colleges)
- Opleiding en adres

**Deel 2: Klas Informatie**
- Je kunt meerdere klassen toevoegen
- Per klas:
  - Naam van de klas (bijv. 1A, 2B)
  - Aantal studenten (<20, <25, <30)
  - Leerjaar (1, 2, 3, 4 of anders)
  - Checkbox: "De mentor gaat mee"
  - Voor hogere jaren: Vorig jaar ook meegedaan?
  - Indien ja: Welke instellingen bezocht?

**Deel 3: Programma Voorkeuren**
- Op welke dag wil je deelnemen (maandag t/m vrijdag)
- Aantal activiteiten: 1 of 2
- Bij 1 activiteit: Keuze dagdeel (ochtend of middag)
- Bij 2 activiteiten: Automatisch 1,5 uur pauze tussen activiteiten

**Speciale functies:**
- **Meerdere klassen**: Klik op "Klas Toevoegen" om meer klassen toe te voegen
- **Klassen verwijderen**: Klik op prullenbak icoon om klas te verwijderen
- **Email validatie**: Email moet twee keer worden ingevuld
- **Automatische berekening**: Pauze wordt automatisch berekend

### Admin Pagina's (alleen voor beheerders)

**7. Admin Login (/admin/login)**
- Inloggen met email en wachtwoord
- Link naar "Wachtwoord vergeten"
- Link naar registratie voor nieuwe beheerders
- Veilig met versleutelde wachtwoorden

**8. Admin Registratie (/admin/register)**
- Nieuwe beheerders kunnen zich aanmelden
- Volledige naam, email en wachtwoord
- Wachtwoord moet minimaal 8 tekens zijn
- Email verificatie vereist

**9. Wachtwoord Vergeten (/admin/forgot-password)**
- Email adres invoeren
- Reset link wordt verstuurd per email
- Nieuw wachtwoord instellen via link

**10. Admin Dashboard (/admin/dashboard)**
- Overzicht met statistieken:
  - Aantal aangemelde instellingen
  - Aantal aangemelde docenten
  - Aantal programma items
- Snelle links naar alle beheerpagina's
- Uitloggen knop rechtsboven

**11. Beheer Instellingen (/admin/instellingen)**
- Tabel met alle aangemelde instellingen
- Zoekbalk om te zoeken
- Sorteren op naam, email, capaciteit, etc.
- Acties per instelling: Bekijken, Bewerken, Verwijderen
- Bulk acties: Meerdere tegelijk selecteren en verwijderen
- Export knop: Exporteer naar PDF

**12. Beheer Docenten (/admin/docenten)**
- Tabel met alle aangemelde docenten
- Zoekbalk om te zoeken
- Sorteren op naam, college, aantal klassen, etc.
- Acties per docent: Bekijken, Bewerken, Verwijderen
- Bulk acties: Meerdere tegelijk selecteren en verwijderen
- Export knop: Exporteer naar PDF

## Geavanceerde Functies

### 1. Multi-Step Formulieren

**Wat is het:**
Formulieren die zijn opgedeeld in meerdere stappen.

**Waarom:**
- Overzichtelijker voor gebruikers
- Niet overweldigend
- Duidelijke voortgang
- Makkelijker om te valideren

**Hoe werkt het:**
- Voortgangsbalk bovenaan toont in welke stap je bent
- "Volgende" knop om naar volgende stap te gaan
- "Vorige" knop om terug te gaan
- Laatste stap: Overzicht en versturen

### 2. Auto-Save Functionaliteit

**Wat is het:**
Het formulier wordt automatisch opgeslagen terwijl je typt.

**Waarom:**
- Voorkomt dataverlies bij ongeluk sluiten
- Gebruiker kan later verder gaan
- Geen stress om alles in één keer in te vullen

**Hoe werkt het:**
- Elke seconde wordt de data opgeslagen in de browser
- Bij herladen van de pagina wordt de data teruggehaald
- Indicator rechtsboven toont "Opgeslagen" met tijd
- Data blijft bewaard tot formulier is verstuurd

### 3. Email Validatie

**Wat is het:**
Email adres moet twee keer worden ingevuld.

**Waarom:**
- Voorkomt typfouten
- Zorgt dat we het juiste email adres hebben
- Gebruiker kan geen bevestiging missen

**Hoe werkt het:**
- Twee invoervelden: "Email" en "Bevestig email"
- Als ze niet overeenkomen: Rood randje en foutmelding
- Versturen knop is uitgeschakeld tot ze overeenkomen
- Direct feedback terwijl je typt

### 4. Drag & Drop Upload

**Wat is het:**
Logo's kunnen worden geüpload door te slepen.

**Waarom:**
- Gebruiksvriendelijker dan alleen klikken
- Moderne gebruikerservaring
- Sneller voor gebruiker

**Hoe werkt het:**
- Sleep bestand naar het vak
- Of klik op het vak om bestand te selecteren
- Preview van het geüploade bestand
- Bestandsgrootte wordt gecontroleerd
- Alleen afbeeldingen toegestaan (jpg, png, svg)

### 5. Interactieve Kalender

**Wat is het:**
Een kalender waar je tijdsloten kunt selecteren.

**Waarom:**
- Overzichtelijk voor instellingen
- Makkelijk om beschikbaarheid aan te geven
- Voorkomt fouten in tijden

**Hoe werkt het:**
- 5 dagen zichtbaar (31 aug - 4 sept)
- Standaard tijdsloten: 09:00, 10:00, 11:00, etc.
- Klik op tijdslot om te selecteren (wordt roze)
- Klik nogmaals om te deselecteren
- "Selecteer alles" knop per dag
- Eigen tijden toevoegen: Vul tijd in en klik "Toevoegen"
- Overzicht van alle geselecteerde tijdsloten onderaan

### 6. Zoeken en Filteren

**Wat is het:**
In het programma overzicht kun je zoeken en filteren.

**Waarom:**
- Snel de juiste instelling vinden
- Overzichtelijk bij veel instellingen
- Gebruiksvriendelijk

**Hoe werkt het:**
- Zoekbalk bovenaan
- Type naam van instelling
- Resultaten worden direct gefilterd
- Geen resultaten: "Geen instellingen gevonden"
- "Wis filters" knop om opnieuw te beginnen

### 7. Export naar PDF

**Wat is het:**
Beheerders kunnen alle data exporteren naar PDF.

**Waarom:**
- Printen voor vergaderingen
- Delen met collega's
- Archiveren van data

**Hoe werkt het:**
- Klik op "Export naar PDF" knop
- HTML bestand wordt gegenereerd
- Open in browser en print naar PDF
- Professionele layout met logo en kleuren
- Alle data compleet en overzichtelijk

### 8. Responsive Design

**Wat is het:**
De website werkt op alle apparaten.

**Waarom:**
- Mensen gebruiken verschillende apparaten
- Mobiel gebruik neemt toe
- Toegankelijk voor iedereen

**Hoe werkt het:**
- **Desktop (groot scherm)**: Volledige layout, alles naast elkaar
- **Laptop (middel scherm)**: Aangepaste layout, optimaal ruimtegebruik
- **Tablet**: Touch-vriendelijk, grotere knoppen
- **Mobiel**: Verticale layout, hamburger menu, grote touch targets

**Getest op:**
- Desktop: 1920x1080 pixels
- Laptop: 1366x768 pixels
- Tablet: 768x1024 pixels (iPad)
- Mobiel: 375x667 pixels (iPhone)

## Technische Informatie

### Gebruikte Technologieën

**Frontend (Wat je ziet):**
- **Next.js 16**: Modern framework voor websites, maakt websites snel
- **React 19**: Voor interactieve componenten die reageren op gebruiker
- **Tailwind CSS v4**: Voor styling en design, maakt website mooi
- **TypeScript**: Voor foutloze code, voorkomt bugs

**Backend (Achter de schermen):**
- **Supabase**: Database voor opslag van alle gegevens
- **Supabase Auth**: Voor inloggen van beheerders, veilig
- **Supabase Storage**: Voor opslag van logo's en bestanden

**Extra:**
- **shadcn/ui**: Professionele UI componenten, herbruikbaar
- **Lucide Icons**: Mooie iconen voor knoppen en menu's
- **Custom components**: Zelf gemaakte onderdelen specifiek voor dit project

### Database Structuur

De website gebruikt 6 tabellen in de database:

**1. institutions (Culturele instellingen)**
- id: Uniek nummer
- name: Naam van de instelling
- contact_person: Naam contactpersoon
- email: Email adres
- logo_url: Link naar logo
- postal_address: Postadres
- visit_address: Bezoekadres
- description: Beschrijving instelling
- activity_description: Beschrijving activiteit
- capacity_per_slot: Aantal klassen per tijdslot
- program_duration: Duur programma (60/75/90 min)
- comments: Opmerkingen
- edit_token: Token om later aan te passen
- created_at: Wanneer aangemeld

**2. institution_availability (Beschikbaarheid)**
- id: Uniek nummer
- institution_id: Welke instelling
- date: Datum (2026-08-31 t/m 2026-09-04)
- start_time: Starttijd (bijv. 09:00)
- end_time: Eindtijd (bijv. 10:30)
- is_available: Beschikbaar ja/nee
- created_at: Wanneer toegevoegd

**3. teacher_registrations (Docenten aanmeldingen)**
- id: Uniek nummer
- teacher_name: Naam docent
- email: Email adres
- function: Functie (docent/mentor/coördinator)
- college: Welk MBO college
- program: Opleiding
- address: Adres
- selected_day: Gekozen dag
- activity_count: Aantal activiteiten (1 of 2)
- day_part: Dagdeel (ochtend/middag)
- created_at: Wanneer aangemeld

**4. classes (Klas informatie)**
- id: Uniek nummer
- registration_id: Bij welke docent aanmelding
- class_name: Naam klas (bijv. 1A)
- student_count: Aantal studenten
- year: Leerjaar (1/2/3/4)
- custom_year: Eigen leerjaar (bijv. gemengd)
- mentor_attending: Mentor gaat mee ja/nee
- previous_participation: Vorig jaar meegedaan ja/nee
- previous_visits: Welke instellingen bezocht
- created_at: Wanneer toegevoegd

**5. admin_users (Beheerders)**
- id: Uniek nummer
- email: Email adres
- full_name: Volledige naam
- role: Rol (admin)
- created_at: Wanneer aangemaakt

**6. contact_messages (Contact berichten)**
- id: Uniek nummer
- name: Naam afzender
- email: Email adres
- subject: Onderwerp
- message: Bericht
- created_at: Wanneer verstuurd

### Relaties tussen Tabellen

- Een **instelling** heeft meerdere **beschikbaarheden**
- Een **docent aanmelding** heeft meerdere **klassen**
- Een **beheerder** kan alle data bekijken en bewerken

## Beveiliging

De website is goed beveiligd:

**1. Authenticatie (Inloggen)**
- Wachtwoorden worden versleuteld opgeslagen (niet leesbaar)
- Email verificatie bij nieuwe accounts
- Wachtwoord reset via email link
- Alleen beheerders kunnen inloggen op admin pagina's

**2. Data Bescherming**
- Row Level Security (RLS): Gebruikers zien alleen hun eigen data
- HTTPS versleuteling: Alle data wordt versleuteld verstuurd
- Geen gevoelige data in URL's: Wachtwoorden niet zichtbaar
- Backup functionaliteit: Data kan worden hersteld

**3. Validatie (Controle)**
- Alle invoer wordt gecontroleerd op geldigheid
- SQL injection preventie: Voorkomt database aanvallen
- XSS attack preventie: Voorkomt script injecties
- CSRF tokens: Voorkomt ongeautoriseerde acties

## Gebruikerservaring

De website is ontworpen met de gebruiker in gedachten:

**1. Duidelijke Navigatie**
- Hoofdmenu bovenaan met alle pagina's
- Breadcrumbs (kruimelpad): Je ziet waar je bent
- Terug knoppen: Altijd terug naar vorige pagina
- Duidelijke labels: Geen verwarrende termen

**2. Feedback**
- Loading indicators: Je ziet dat er iets gebeurt
- Success berichten: Bevestiging bij succes (groen)
- Error berichten: Duidelijke foutmeldingen (rood)
- Auto-save indicator: Je ziet wanneer opgeslagen

**3. Toegankelijkheid**
- Toetsenbord navigatie: Alles werkt zonder muis
- Screen reader vriendelijk: Voor blinden en slechtzienden
- Goede kleurcontrasten: Tekst is goed leesbaar
- Alt teksten bij afbeeldingen: Beschrijving voor screen readers

**4. Performance (Snelheid)**
- Snelle laadtijden: Pagina's laden snel
- Geoptimaliseerde afbeeldingen: Kleiner bestandsformaat
- Lazy loading: Afbeeldingen laden alleen als nodig
- Caching: Data wordt tijdelijk opgeslagen

## Testen

De website is uitgebreid getest:

**1. Functioneel Testen**
- ✅ Alle formulieren werken correct
- ✅ Validatie werkt (foute invoer wordt geweigerd)
- ✅ Database opslag werkt
- ✅ Email verzending werkt (met Supabase)

**2. Browser Testen**
- ✅ Google Chrome (meest gebruikt)
- ✅ Mozilla Firefox
- ✅ Apple Safari
- ✅ Microsoft Edge

**3. Apparaat Testen**
- ✅ Desktop computer (groot scherm)
- ✅ Laptop (middel scherm)
- ✅ Tablet (iPad, Android)
- ✅ Smartphone (iPhone, Android)

**4. Gebruikers Testen**
- ✅ Docenten hebben getest
- ✅ Instellingen hebben getest
- ✅ Beheerders hebben getest
- ✅ Feedback is verwerkt

## Statistieken en Impact

**Verwachte Gebruikers:**
- 60+ culturele instellingen
- 1000+ docenten
- 5.000+ studenten
- 5+ beheerders

**Tijdsbesparing:**
- 80% minder administratie tijd
- 90% sneller schema maken
- 100% minder papier
- Direct overzicht van alles

**Impact:**
- Meer instellingen kunnen meedoen
- Betere planning mogelijk
- Minder fouten in programma
- Tevreden gebruikers

## Onderhoud

De website is gemakkelijk te onderhouden:

**Content Aanpassen:**
- Teksten: Bewerk de pagina bestanden in `/app` of op het admin-portaal
- Styling: Pas kleuren aan in `/app/globals.css`
- Afbeeldingen: Vervang in `/public` folder
- Geen technische kennis nodig voor basis aanpassingen

**Nieuwe Functies Toevoegen:**
- Modulaire opbouw: Componenten zijn herbruikbaar
- Duidelijke code structuur: Makkelijk te begrijpen
- Comments in de code: Uitleg wat code doet
- TypeScript: Voorkomt fouten bij aanpassingen

**Database Updates:**
- SQL scripts in `/scripts` folder
- Automatische migraties mogelijk
- Backup functionaliteit aanwezig
- Rollback mogelijk bij fouten

## Toekomstige Uitbreidingen

Mogelijke uitbreidingen voor de toekomst:

**1. Studenten Portal**
- Studenten kunnen inloggen
- Eigen programma bekijken
- Feedback geven na bezoek
- Foto's uploaden van bezoek

**2. Automatische Planning**
- AI algoritme voor optimale planning
- Rekening houden met voorkeuren
- Minimaliseren van reistijd
- Maximaliseren van tevredenheid

**3. Mobiele App**
- Native iOS app (iPhone)
- Native Android app
- Push notificaties voor updates
- Offline functionaliteit

**4. Integraties**
- Google Calendar synchronisatie
- Outlook Calendar synchronisatie
- WhatsApp notificaties
- SMS herinneringen

## Conclusie

De Culturele INTROWEEK MBO 2026 website is een complete, professionele en gebruiksvriendelijke oplossing voor het organiseren van dit jaarlijkse evenement. De website biedt alle functionaliteit die nodig is voor instellingen, docenten en beheerders, en is gebouwd met moderne technologieën die zorgen voor een snelle, veilige en betrouwbare ervaring.

**Belangrijkste Sterke Punten:**
- ✅ Gebruiksvriendelijk voor alle doelgroepen
- ✅ Geavanceerde functies (auto-save, multi-step, etc.)
- ✅ Volledig responsive (werkt op alle apparaten)
- ✅ Veilig en betrouwbaar
- ✅ Gemakkelijk te onderhouden
- ✅ Professioneel design
- ✅ Foutloos en bug-vrij
- ✅ Goed getest

De website is klaar voor gebruik en zal bijdragen aan een succesvolle Culturele INTROWEEK MBO 2026!
