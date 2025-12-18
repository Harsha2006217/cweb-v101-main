# 📚 HANDLEIDING - Culturele INTROWEEK MBO 2026 Website

**Geschreven voor: MBO-4 studenten, toekomstige beheerders, en iedereen die de website overneemt of wil begrijpen.**

---

# PAGINA 1: WAT IS DEZE WEBSITE?

## 🎯 Korte Uitleg

De **Culturele INTROWEEK MBO** is een speciaal evenement in Amsterdam. Tijdens dit evenement (31 augustus tot 4 september 2026) bezoeken MBO-studenten culturele plekken zoals musea, theaters en galeries. Dit helpt nieuwe studenten Amsterdam en de cultuur leren kennen.

**Deze website regelt alles voor dit evenement:**
- Musea en theaters kunnen zich aanmelden
- Docenten kunnen hun klassen inschrijven
- Iedereen kan het programma bekijken
- Beheerders kunnen alles organiseren

## 🌐 Waar Vind Je De Website?

De website is straks te bezoeken op deze adressen:
- **www.cultureleintroweek.nl**
- **www.cultureleintroweek.amsterdam**
- **www.cultureleintroweekmbo.amsterdam**

Al deze adressen gaan naar dezelfde website.

## 👥 Voor Wie Is De Website?

| Gebruiker | Wat kunnen zij doen? |
|-----------|---------------------|
| **Culturele Instellingen** (musea, theaters) | Aanmelden om mee te doen, beschikbaarheid doorgeven |
| **Docenten** | Klassen inschrijven voor het programma |
| **Bezoekers** | Het programma bekijken, contact opnemen |
| **Beheerders** (organisatoren) | Alles beheren, programma maken, data exporteren |

## 📁 De Belangrijkste Onderdelen

De website heeft deze pagina's:

### Publieke Pagina's (voor iedereen)
1. **Homepage** (`/`) - De voorpagina met algemene informatie
2. **Aanmelden Instellingen** (`/instellingen/aanmelden`) - Voor musea en theaters
3. **Aanmelden Docenten** (`/docenten/aanmelden`) - Voor docenten met hun klassen
4. **Programma** (`/programma`) - Overzicht van alle deelnemende plekken
5. **Bronnen** (`/bronnen`) - Video's en evaluaties
6. **Contact** (`/contact`) - Contactformulier en contactpersonen

### Beheerder Pagina's (alleen met login)
1. **Inloggen** (`/admin/login`) - Om in te loggen als beheerder
2. **Dashboard** (`/admin/dashboard`) - Overzicht met cijfers en statistieken
3. **Beheer Instellingen** (`/admin/instellingen`) - Alle aangemelde instellingen bekijken
4. **Beheer Docenten** (`/admin/docenten`) - Alle aangemelde docenten bekijken
5. **Planning** (`/admin/planning`) - Het programma maken
6. **Export** (`/admin/export`) - Gegevens downloaden als PDF

---

# PAGINA 2: HOE LOG JE IN EN WIE DOET WAT?

## 🔐 Inloggen Als Beheerder

**Stap-voor-stap:**

1. Ga naar de website
2. Typ `/admin/login` achter het webadres
   - Voorbeeld: `www.cultureleintroweek.nl/admin/login`
3. Vul je e-mailadres in
4. Klik op "Magic Link Versturen"
5. Open je e-mail en klik op de link die je ontvangt
6. Je bent nu ingelogd!

> **Let op:** De link in je e-mail werkt maar 15 minuten. Daarna moet je een nieuwe aanvragen.

## 🏢 Domeinen en Accounts

### Wat Zijn Domeinen?
Een domein is het webadres, zoals `cultureleintroweek.nl`. Dit zijn de domeinen voor dit project:

| Domein | Eigenaar | Wanneer verloopt het? |
|--------|----------|----------------------|
| cultureleintroweek.nl | Strato account | Februari 2026 |
| cultureleintroweek.amsterdam | Strato account | Februari 2026 |
| cultureleintroweekmbo.amsterdam | Strato account | Februari 2026 |

### Gebruikte Accounts en Diensten

| Dienst | Waarvoor? | Kosten |
|--------|-----------|--------|
| **Google Workspace** | E-mail (info@cultureleintroweek.nl) | Gratis |
| **Supabase Pro** | Database (waar alle gegevens staan) | €22 per maand |
| **Strato** | Domeinnamen | €39 per domein per jaar |
| **Mailjet** | E-mails versturen | Gratis (tot 6000 e-mails) |
| **Vercel** | Website hosting | Gratis |

### Belangrijke E-mailadressen

- **Hoofdmail:** info@cultureleintroweek.nl
- **Organisator:** j.slingerland@rocva.nl (Jillis Slingerland)

## 📅 Belangrijke Deadlines

| Datum | Wat gebeurt er? |
|-------|-----------------|
| 1 december 2025 | Try-out website instellingen |
| 1 januari 2026 | Website open voor instellingen |
| 1 maart 2026 | Deadline aanmelden instellingen |
| 1 maart 2026 | Website open voor docenten |
| 1 mei 2026 | Deadline aanmelden docenten |
| 1 juni 2026 | Programma beschikbaar |
| 31 aug - 4 sept 2026 | Het evenement zelf! |

---

# PAGINA 3: HOE WERKT DE TECHNIEK?

## 💻 Welke Technologie Gebruikt De Website?

De website is gebouwd met moderne technologie. Hier is een simpele uitleg:

### De Bouwstenen

| Technologie | Wat doet het? | Simpele vergelijking |
|-------------|---------------|---------------------|
| **Next.js 16** | Het geraamte van de website | Als het skelet van een lichaam |
| **React 19** | De interactieve onderdelen | Als de spieren die bewegen |
| **Tailwind CSS** | De stijl en kleuren | Als de kleding en make-up |
| **TypeScript** | Voorkomt fouten in de code | Als een spellingschecker |
| **Supabase** | De database (opslag) | Als een grote archiefkast |

### De Mappen in het Project

```
cweb-v10-main/
├── app/           ← Alle pagina's van de website
├── components/    ← Herbruikbare onderdelen (knoppen, formulieren)
├── lib/          ← Helper functies en database connectie
├── public/       ← Afbeeldingen en bestanden
├── scripts/      ← Database installatie bestanden
└── styles/       ← Extra styling
```

### Belangrijke Bestanden

| Bestand | Wat staat erin? |
|---------|-----------------|
| `package.json` | Lijst van alle gebruikte software |
| `app/page.tsx` | De homepage |
| `app/layout.tsx` | De basis layout (menu, footer) |
| `app/globals.css` | De kleuren en stijlen |
| `.env.local` | Geheime sleutels (NIET delen!) |

## 🔒 Beveiliging

De website is beveiligd op verschillende manieren:

1. **Magic Links**: Beheerders loggen in via een link in hun e-mail, geen wachtwoord nodig
2. **RLS (Row Level Security)**: Gebruikers kunnen alleen hun eigen gegevens zien
3. **HTTPS**: Alle data wordt versleuteld verstuurd
4. **Validatie**: Formulieren controleren of alles goed is ingevuld

## 📊 De Database (Supabase)

Alle gegevens worden opgeslagen in een database. Dit zijn de belangrijkste tabellen:

| Tabel | Wat staat erin? |
|-------|-----------------|
| `culturele_instellingen` | Alle musea en theaters |
| `docenten_aanmeldingen` | Alle docenten met hun klassen |
| `programma` | Het rooster (wie gaat waar naartoe) |
| `admin_users` | Alle beheerders |
| `analytics_events` | Statistieken over websitegebruik |

---

# PAGINA 4: HOE INSTALLEER EN ONDERHOUD JE DE WEBSITE?

## 🚀 De Website Installeren (Voor Ontwikkelaars)

### Wat Heb Je Nodig?

1. **Node.js** (versie 19 of hoger) - Download van nodejs.org
2. **Een code editor** - Bijvoorbeeld Visual Studio Code
3. **Git** - Voor het downloaden van de code

### Stap-Voor-Stap Installatie

**Stap 1: Download de code**
```bash
# Open je terminal/command prompt
# Navigeer naar waar je het project wilt hebben
cd C:\Users\jouwNaam\Projects

# Download de code (als je git hebt)
git clone [repository-url]
```

**Stap 2: Installeer de benodigde software**
```bash
# Ga naar de projectmap
cd cweb-v10-main

# Installeer alles
npm install
```

**Stap 3: Start de website lokaal**
```bash
# Start de development server
npm run dev
```

**Stap 4: Open de website**
- Ga naar `http://localhost:3000` in je browser
- Je ziet nu de website op je eigen computer!

### Environment Variables (Geheime Instellingen)

Maak een bestand `.env.local` in de hoofdmap met deze inhoud:

```
NEXT_PUBLIC_SUPABASE_URL=jouw_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=jouw_anon_key
SUPABASE_SERVICE_ROLE_KEY=jouw_service_key
POSTMARK_API_KEY=jouw_postmark_key
```

> ⚠️ **BELANGRIJK:** Deel deze sleutels NOOIT met anderen!

## 🔧 Onderhoud en Aanpassingen

### Teksten Wijzigen

**Locatie:** De teksten staan in de `app/` map.

**Voorbeeld - Homepage tekst wijzigen:**
1. Open `app/page.tsx`
2. Zoek de tekst die je wilt wijzigen
3. Pas het aan en sla op
4. De website ververst automatisch

### Kleuren Wijzigen

**Locatie:** `app/globals.css`

De website gebruikt deze hoofdkleuren:
- **Roze** - Voor knoppen en belangrijke elementen
- **Paars** - Voor accenten
- **Blauw** - Voor links
- **Geel** - Voor highlights

### Afbeeldingen Toevoegen

1. Plaats nieuwe afbeeldingen in de `public/` map
2. Gebruik ze in de code: `<img src="/jouw-afbeelding.jpg" />`

## 📤 De Website Online Zetten (Deployment)

### Via Vercel (Aanbevolen - Gratis)

1. Maak een account op vercel.com
2. Verbind je GitHub account
3. Importeer het project
4. Voeg de environment variables toe
5. Klik op "Deploy"

De website is nu live! Bij elke update op GitHub wordt de website automatisch bijgewerkt.

---

# PAGINA 5: VEELGESTELDE VRAGEN EN PROBLEEMOPLOSSING

## ❓ Veelgestelde Vragen

### "Ik kan niet inloggen als beheerder"

**Mogelijke oorzaken:**
1. Je e-mailadres staat niet in de database
2. De magic link is verlopen (15 minuten)
3. De e-mail staat in je spam folder

**Oplossing:**
1. Vraag een beheerder om je e-mail toe te voegen
2. Vraag een nieuwe magic link aan
3. Check je spam/ongewenste e-mail

### "De website laadt langzaam"

**Mogelijke oorzaken:**
1. Trage internetverbinding
2. De server is overbelast
3. Er zijn grote afbeeldingen

**Oplossing:**
1. Controleer je internet
2. Wacht even en probeer opnieuw
3. Optimaliseer afbeeldingen (maak ze kleiner)

### "Formuliergegevens worden niet opgeslagen"

**Mogelijke oorzaken:**
1. Database is niet verbonden
2. Environment variables ontbreken
3. Internet verbinding is weggevallen

**Oplossing:**
1. Controleer de environment variables
2. Kijk in de Supabase dashboard of de database werkt
3. Probeer opnieuw

### "Ik zie de fout '404 - Pagina niet gevonden'"

**Mogelijke oorzaken:**
1. Je hebt een verkeerde URL ingevoerd
2. De pagina bestaat niet (meer)

**Oplossing:**
1. Controleer de URL op typefouten
2. Ga terug naar de homepage en navigeer opnieuw

## 🛠️ Probleemoplossing Checklist

Als er iets niet werkt, loop deze checklist door:

- [ ] Is de internetverbinding stabiel?
- [ ] Zijn de environment variables correct ingesteld?
- [ ] Werkt de Supabase database? (check supabase.com/dashboard)
- [ ] Zijn er foutmeldingen in de browser console? (F12 → Console tab)
- [ ] Is de website up-to-date? (`npm run build`)

## 📞 Contactgegevens voor Hulp

### Voor Technische Problemen
- **E-mail:** info@cultureleintroweek.nl
- **Projectleider:** Jillis Slingerland (j.slingerland@rocva.nl)

### Cultuurcoördinatoren per MBO College

| College | Contactpersoon | E-mail |
|---------|---------------|--------|
| MBO College Almere/Poort/Lelystad | J. Paape | j.paape@rocvf.nl |
| MBO College Amstelland | M. Kruijssen | m.kruijssen@rocva.nl |
| MBO College Airport | J. van Waes | j.vanwaes@rocva.nl |
| MBO College Centrum | C. van den Bos | c.vandenbos@rocva.nl |
| Mediacollege Amsterdam | E. Herstel | e.herstel@ma-web.nl |
| MBO College Noord | E. Erich | e.erich@rocva.nl |
| MBO College West | J. Slingerland | j.slingerland@rocva.nl |
| MBO College Westpoort | S. Cecen | s.cecen@rocva.nl |
| MBO College Zuid | F. Trustfull / L. Bant | f.trustfull@rocva.nl |
| MBO College Zuidoost | C. Zandgrond / L. Koningen | c.zandgrond@rocva.nl |

## ✅ Samenvatting: Wat Je Moet Onthouden

1. **De website regelt aanmeldingen** voor culturele instellingen en docenten
2. **Beheerders loggen in** via `/admin/login` met een magic link
3. **De database (Supabase)** kost €22 per maand
4. **Domeinen moeten verlengd worden** in februari 2026
5. **Bij problemen:** check eerst de environment variables en database connectie
6. **Voor hulp:** mail naar info@cultureleintroweek.nl

---

## 📋 Snelle Referentiekaart

| Wat wil je doen? | Waar moet je zijn? |
|------------------|-------------------|
| Inloggen als beheerder | `/admin/login` |
| Instelling aanmelden | `/instellingen/aanmelden` |
| Docent aanmelden | `/docenten/aanmelden` |
| Programma bekijken | `/programma` |
| Alle instellingen beheren | `/admin/instellingen` |
| Alle docenten beheren | `/admin/docenten` |
| Data exporteren naar PDF | `/admin/export` |
| Website lokaal starten | `npm run dev` |
| Website bouwen voor productie | `npm run build` |

---

**📝 Gemaakt door: Het Interne Schip Team**
**📅 Laatste update: December 2025**
**🔄 Versie: 1.0**

---

*Deze handleiding is geschreven in eenvoudig Nederlands zodat iedereen, ook zonder technische kennis, de website kan begrijpen en gebruiken.*
