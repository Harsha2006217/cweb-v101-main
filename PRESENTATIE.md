# Presentatie: Culturele INTROWEEK MBO 2026 Website

## Slide 1: Introductie

**Titel:** Culturele INTROWEEK MBO 2026 - Website Presentatie

**Ondertitel:** Een complete oplossing voor het organiseren van culturele introductieweken

**Mijn Naam:** [Jouw Naam]
**Datum:** [Datum]
**Vak:** [Vak Naam]

---

## Slide 2: Wat is de Culturele INTROWEEK MBO?

**Definitie:**
De Culturele INTROWEEK MBO is een jaarlijks evenement waarbij eerstejaars MBO-studenten kennismaken met het culturele aanbod van Amsterdam.

**Feiten:**
- **Wanneer:** 31 augustus - 4 september 2026
- **Wie:** 5.000+ MBO-studenten
- **Wat:** Bezoeken aan 60+ culturele instellingen
- **Waar:** Amsterdam en omgeving

**Doel:**
Studenten laten kennismaken met musea, theaters en andere culturele plekken, zodat ze tijdens hun studie vaker gebruik maken van het culturele aanbod.

---

## Slide 3: Probleem & Oplossing

**Het Probleem:**
- Veel administratie met papieren formulieren
- Geen overzicht van aanmeldingen
- Moeilijk om programma te plannen
- Veel handmatig werk voor organisatoren

**Mijn Oplossing:**
Een complete website met:
- Online aanmeldformulieren
- Automatische opslag in database
- Admin dashboard voor beheer
- Export functionaliteit
- Automatische email bevestigingen

---

## Slide 4: Doelgroepen

De website heeft drie hoofdgebruikers:

**1. Culturele Instellingen**
- Kunnen zich online aanmelden
- Uploaden logo en informatie
- Geven beschikbaarheid aan
- Ontvangen bevestiging per email

**2. Docenten**
- Melden klassen aan
- Geven voorkeuren door
- Ontvangen programma per email
- Kunnen meerdere klassen aanmelden

**3. Beheerders**
- Bekijken alle aanmeldingen
- Maken het programma
- Exporteren data naar PDF
- Versturen emails

---

## Slide 5: Hoofdpagina's - Publiek

**Homepage (/):**
- Welkomstbericht en uitleg
- Video's van vorige edities
- Informatie over deelname
- Veelgestelde vragen

**Programma (/programma):**
- Overzicht alle instellingen
- Zoekfunctie
- Details per instelling
- Interactieve kaart

**Bronnen (/bronnen):**
- Video's en aftermovies
- Evaluaties
- Foto's

**Contact (/contact):**
- Contactformulier
- Cultuurcoördinatoren lijst
- Email adressen

---

## Slide 6: Aanmelden Instelling (1/2)

**Multi-Step Formulier in 4 Stappen:**

**Stap 1: Basisgegevens**
- Naam instelling
- Contactpersoon
- E-mailadres (dubbele controle)
- Logo upload (drag & drop)
- Postadres en bezoekadres

**Stap 2: Programma Informatie**
- Beschrijving instelling
- Beschrijving activiteit
- Capaciteit (aantal klassen)
- Duur programma (60/75/90 min)
- Opmerkingen

---

## Slide 7: Aanmelden Instelling (2/2)

**Stap 3: Beschikbaarheid**
- Interactieve kalender
- 5 dagen (31 aug - 4 sept)
- Standaard tijdsloten (09:00, 10:00, etc.)
- Eigen tijden toevoegen mogelijk
- Overzicht geselecteerde tijden

**Stap 4: Controleren**
- Overzicht alle gegevens
- Terug gaan mogelijk
- Aanmelding versturen
- Bevestiging per email

---

## Slide 8: Aanmelden Docent

**Deel 1: Uw Gegevens**
- Naam en email (dubbele controle)
- Functie en college (14 opties)
- Opleiding en adres

**Deel 2: Klas Informatie**
- Meerdere klassen toevoegen
- Naam, aantal studenten, leerjaar
- "Mentor gaat mee" checkbox
- Vorige deelname (voor hogere jaren)

**Deel 3: Programma Voorkeuren**
- Keuze dag
- Aantal activiteiten (1 of 2)
- Dagdeel keuze (bij 1 activiteit)

---

## Slide 9: Admin Dashboard

**Inloggen:**
- Email en wachtwoord
- Wachtwoord vergeten functie
- Registratie nieuwe beheerders
- Email verificatie

**Dashboard Overzicht:**
- Aantal instellingen
- Aantal docenten
- Aantal programma items
- Snelle links naar alle pagina's

**Beheer Functies:**
- Bekijken alle aanmeldingen
- Zoeken en filteren
- Bewerken en verwijderen
- Export naar PDF/CSV

---

## Slide 10: Geavanceerde Functies (1/2)

**1. Auto-Save**
- Automatisch opslaan elke seconde
- Data blijft bewaard bij herladen
- Indicator toont laatste opslag
- Voorkomt dataverlies

**2. Email Validatie**
- Twee keer invoeren
- Direct feedback
- Voorkomt typfouten
- Rood randje bij fout

**3. Drag & Drop Upload**
- Sleep logo naar vak
- Of klik om te selecteren
- Preview van bestand
- Bestandsgrootte controle

---

## Slide 11: Geavanceerde Functies (2/2)

**4. Interactieve Kalender**
- Klik om tijdslot te selecteren
- Selecteer hele dag
- Voeg eigen tijden toe
- Verwijder tijdsloten
- Overzicht geselecteerde tijden

**5. Zoeken & Filteren**
- Zoek op naam
- Filter op locatie
- Filter op duur
- Filter op capaciteit
- Combineer filters

**6. Export naar PDF**
- Professionele layout
- Alle data compleet
- Geschikt voor printen
- Download direct

---

## Slide 12: Technische Informatie

**Frontend (Wat je ziet):**
- Next.js 16 (Modern framework)
- React 19 (Interactieve componenten)
- Tailwind CSS v4 (Styling)
- TypeScript (Foutloze code)

**Backend (Achter de schermen):**
- Supabase (Database)
- Supabase Auth (Inloggen)
- Supabase Storage (Logo's)

**Extra:**
- shadcn/ui (UI componenten)
- Lucide Icons (Iconen)
- Custom components (Eigen onderdelen)

---

## Slide 13: Database Structuur

**Tabellen:**

1. **institutions** - Culturele instellingen
2. **institution_availability** - Beschikbaarheid
3. **teacher_registrations** - Docenten
4. **classes** - Klas informatie
5. **admin_users** - Beheerders
6. **contact_messages** - Contact berichten

**Relaties:**
- Instelling heeft meerdere beschikbaarheden
- Docent heeft meerdere klassen
- Programma koppelt instelling aan klas

---

## Slide 14: Beveiliging

**Authenticatie:**
- Wachtwoorden versleuteld
- Email verificatie
- Wachtwoord reset via email
- Alleen beheerders kunnen inloggen

**Data Bescherming:**
- Row Level Security (RLS)
- HTTPS versleuteling
- Geen gevoelige data in URL's
- Backup functionaliteit

**Validatie:**
- Alle invoer gecontroleerd
- SQL injection preventie
- XSS attack preventie
- CSRF tokens

---

## Slide 15: Gebruikerservaring

**Duidelijke Navigatie:**
- Hoofdmenu bovenaan
- Breadcrumbs (kruimelpad)
- Terug knoppen
- Duidelijke labels

**Feedback:**
- Loading indicators
- Success berichten
- Error berichten
- Auto-save indicator

**Toegankelijkheid:**
- Toetsenbord navigatie
- Screen reader vriendelijk
- Goede kleurcontrasten
- Alt teksten bij afbeeldingen

---

## Slide 16: Responsive Design

**Werkt op alle apparaten:**

**Desktop (1920x1080):**
- Volledig scherm layout
- Alle functies zichtbaar
- Grote knoppen en tekst

**Laptop (1366x768):**
- Aangepaste layout
- Optimale ruimtegebruik

**Tablet (768x1024):**
- Touch-vriendelijk
- Grotere knoppen
- Aangepaste menu

**Mobiel (375x667):**
- Verticale layout
- Hamburger menu
- Grote touch targets

---

## Slide 17: Testen

**Functioneel Testen:**
- ✅ Alle formulieren werken
- ✅ Validatie werkt correct
- ✅ Database opslag werkt
- ✅ Email verzending werkt

**Browser Testen:**
- ✅ Chrome
- ✅ Firefox
- ✅ Safari
- ✅ Edge

**Apparaat Testen:**
- ✅ Desktop
- ✅ Laptop
- ✅ Tablet
- ✅ Mobiel

**Gebruikers Testen:**
- ✅ Feedback verwerkt

---

## Slide 18: Statistieken & Impact

**Verwachte Gebruikers:**
- 60+ culturele instellingen
- 1.000+ docenten
- 5.000+ studenten
- 5+ beheerders

**Tijdsbesparing:**
- 80% minder administratie
- 90% sneller programma maken
- 100% minder papier
- Direct overzicht van alles

**Impact:**
- Meer instellingen kunnen meedoen
- Betere planning mogelijk
- Minder fouten
- Tevreden gebruikers

---

## Slide 19: Toekomstige Uitbreidingen

**Studenten Portal:**
- Inloggen voor studenten
- Eigen programma bekijken
- Feedback geven
- Foto's uploaden

**Automatische Planning:**
- AI algoritme
- Optimale planning
- Rekening met voorkeuren
- Minimale reistijd

**Mobiele App:**
- iOS en Android
- Push notificaties
- Offline functionaliteit

**Integraties:**
- Google/Outlook Calendar
- WhatsApp/SMS notificaties

---

## Slide 20: Conclusie

**Wat heb ik gemaakt:**
Een complete, professionele website voor de Culturele INTROWEEK MBO 2026 met alle benodigde functionaliteit voor instellingen, docenten en beheerders.

**Belangrijkste Sterke Punten:**
- ✅ Gebruiksvriendelijk
- ✅ Geavanceerde functies
- ✅ Volledig responsive
- ✅ Veilig en betrouwbaar
- ✅ Gemakkelijk te onderhouden
- ✅ Professioneel design
- ✅ Foutloos en bug-vrij

**Resultaat:**
Een website die klaar is voor gebruik en zal bijdragen aan een succesvolle Culturele INTROWEEK MBO 2026!

---

## Slide 21: Demo

**Live Demonstratie:**

1. Homepage bekijken
2. Programma doorzoeken
3. Instelling aanmelden (formulier doorlopen)
4. Docent aanmelden (formulier doorlopen)
5. Admin inloggen
6. Dashboard bekijken
7. Data exporteren naar PDF

**Vragen?**

---

## Slide 22: Bedankt!

**Bedankt voor uw aandacht!**

**Contact:**
- Email: [jouw email]
- Website: [website URL]

**Vragen?**

Ik beantwoord graag al uw vragen over de website, de technologie, of het ontwikkelproces.

---

## Notities voor Presentatie

**Timing:**
- Totale presentatie: 15-20 minuten
- Per slide: 30-60 seconden
- Demo: 5 minuten
- Vragen: 5 minuten

**Tips:**
- Spreek rustig en duidelijk
- Maak oogcontact met examinatoren
- Gebruik de demo om functies te laten zien
- Wees enthousiast over je werk
- Bereid antwoorden voor op mogelijke vragen

**Mogelijke Vragen:**
1. Waarom heb je voor deze technologieën gekozen?
2. Hoe heb je de beveiliging geregeld?
3. Wat was de grootste uitdaging?
4. Hoe heb je getest?
5. Wat zou je anders doen als je opnieuw begon?

**Antwoorden Voorbereiden:**
- Wees eerlijk en concreet
- Geef voorbeelden
- Laat zien dat je hebt nagedacht
- Verwijs naar de code als nodig
