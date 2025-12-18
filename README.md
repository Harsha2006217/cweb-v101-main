<div align="center">
<h1>Culturele INTROWEEK MBO 2026</h1>
<strong>Complete Next.js 16 platform voor aanmeldingen, planning en presentatie van de Culturele INTROWEEK MBO in Amsterdam.</strong>
<br/>
🎓 Instellingen • 👨‍🏫 Docenten • 🔐 Beheerders • 📅 Programma • 📊 Analytics • ♿ Toegankelijkheid
</div>

---

## Inhoudsopgave
1. Overzicht & Doel
2. Kern Features
3. Snel Starten
4. Ontwikkel Workflow
5. Environment Variables
6. Database & Scripts
7. Architectuur & Mappen
8. Belangrijke Routes
9. Authenticatie & Security
10. Analytics & Tracking
11. Toegankelijkheid & UX
12. Performance & SEO
13. Print & Export
14. PWA Support
15. Testing & Validatie
16. Presentatie & Examen Documentatie
17. Troubleshooting
18. Licentie & Contact

---

## 1. Overzicht & Doel
Deze repository bevat de volledige broncode van de officiële Culturele INTROWEEK MBO 2026 website. Het platform digitaliseert aanmeldingen, centraliseert planning, en levert inzichtelijke statistieken voor organisatoren.

## 2. Kern Features
| Domein | Functionaliteit |
|--------|-----------------|
| Instellingen | Multi-step aanmelding, beschikbaarheid (kalender + custom slots), auto-save, logo upload |
| Docenten | Meerdere klassen, voorkeuren, validaties, pauze logica |
| Programma | Doorzoekbaar overzicht, filters, toekomstige planning generatie |
| Admin | Dashboard, CRUD, bulk acties, export, RLS security |
| UX | Responsive, animaties, toegankelijkheid menu, theming |
| Data | Supabase Postgres, RLS policies, analytics events |
| Export | Print geoptimaliseerde layout + PDF export |
| SEO | Sitemap, robots, metadata, structured data |

## 3. Snel Starten
```bash
# Install dependencies
npm install

# Development server
npm run dev

# Lint & type-check
npm run lint
npm run typecheck

# Build production
npm run build
npm start
```
Werkt zonder database: formulieren functioneren, data wordt niet persistent opgeslagen.

## 4. Ontwikkel Workflow
| Stap | Actie |
|------|------|
| 1 | Clone repo & installeer dependencies |
| 2 | Voeg optionele Supabase env vars toe |
| 3 | Run SQL schema (zie sectie 6) |
| 4 | Start dev server & test routes |
| 5 | Voeg content / assets toe in `public/` |
| 6 | Voer lint & type checks uit vóór commit |

## 5. Environment Variables
Minimaal voor Supabase integratie:
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=   # Alleen server-side nodig
```
Instagram captions (optioneel):
```
# Optie 1: Long-lived access token
INSTAGRAM_ACCESS_TOKEN=

# Optie 2: App credentials
INSTAGRAM_APP_ID=
INSTAGRAM_CLIENT_TOKEN=
```
Bewaar in `.env.local` (niet committen).

## 6. Database & Scripts
Zie `DATABASE_SETUP.md` voor volledige gids. Uitvoervolger:
1. `scripts/00-complete-schema.sql`
2. `scripts/00-rls-policies.sql`
3. `scripts/00-seed-data.sql` (optioneel)

RLS policies activeren beveiliging per rij. Test checklist staat in de database gids.

## 7. Architectuur & Mappen
Kernprincipes: scheiding van concerns, herbruikbaarheid, minimale side-effects.
```
app/          Route segmenten + server components
components/   UI & domein-specifieke componenten (zie components/README.md)
lib/          Core logic: planning, analytics, utilities (zie lib/README.md)
scripts/      SQL schema + seed (zie scripts/README.md)
public/       Statische assets (icons, images)
styles/       Globale CSS + theming
```
Supabase client configuratie staat onder `lib/supabase/`.

## 8. Belangrijke Routes
- `/` Homepage
- `/programma` Overzicht instellingen
- `/instellingen/aanmelden` Aanmelding instellingen
- `/docenten/aanmelden` Aanmelding docenten
- `/bronnen` Video's & evaluaties
- `/contact` Formulier & coördinatoren
- `/admin` Dashboard (login vereist)

SEO & PWA bestanden: `app/manifest.ts`, `app/robots.ts`, `app/sitemap.ts`.

## 9. Authenticatie & Security
- Supabase Auth voor admin gebruikers
- RLS (Row Level Security) op alle gevoelige tabellen
- Validatie van emails (dubbele invoer) in formulieren
- Beveiligde API routes onder `app/api/`

## 10. Analytics & Tracking
Automatisch verzameld:
- Page views
- Interacties (buttons, formulieren)
- Zoekopdrachten
- Downloads / exports
Configuratie: `components/analytics-tracker.tsx` & `lib/analytics.ts`.

## 11. Toegankelijkheid & UX
- Toetsenbord navigatie
- ARIA & semantic HTML
- Contrast & lettergrootte toggles (accessibility menu)
- Reduced motion respecteert OS voorkeur
- Duidelijke focus states

## 12. Performance & SEO
- App Router + server rendering waar zinvol
- Lazy loading voor media componenten
- Structured data & Open Graph tags
- Sitemap + robots automatisch gegenereerd

## 13. Print & Export
Print styles verbergen navigatie/footer, optimaliseren contrast & paginabreaks. PDF export beschikbaar in admin (zie `components/export-pdf-button.tsx`).

## 14. PWA Support
Manifest + icons inbegrepen. Basis offline mogelijk uitbreidbaar. Pas `app/manifest.ts` aan voor naam/branding.

## 15. Testing & Validatie
Aanpak (handmatig + toekomstige automatisering):
- Form validatie: edge cases (lege velden, dubbele email mismatch)
- RLS: controleer toegangsdenials voor niet-admin
- Print/PDF: visuele verificatie layout
- Lighthouse: toegankelijkheid & performance scores (streef >90)

## 16. Presentatie & Examen Documentatie
Aanvullende documenten:
- `PROJECTOVERZICHT.md` Volledig functioneel overzicht
- `PRESENTATIE.md` Slides & spreekpunten
- `EXAMEN_DOCUMENTATIE.md` Uitgebreide uitleg voor beoordeling
- `DATABASE_SETUP.md` Schema & migratie handleiding

## 17. Troubleshooting
| Probleem | Oplossing |
|----------|-----------|
| Geen data opgeslagen | Controleer Supabase env vars |
| Auth faalt | Her-genereer service role key |
| RLS errors | Verifieer policies via Supabase dashboard |
| Instagram caption leeg | Check token geldigheid / rate limits |
| PDF layout breekt | Controleer recente CSS wijzigingen |

## 18. Licentie & Contact
© 2026 Culturele INTROWEEK MBO Amsterdam.
Contact: `cultureleintroweek@rocva.nl` of gebruik `/contact` pagina.

---
> Tip: Zie aanvullende READMEs in `components/`, `lib/`, `scripts/`, en `app/` voor gerichte ontwikkelrichtlijnen.
