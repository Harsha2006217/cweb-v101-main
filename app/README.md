# app/README.md

Route segmenten & app-specifieke configuratie voor Culturele INTROWEEK MBO 2026.

## Overzicht
`app/` gebruikt Next.js App Router (server + client components). Elke submap vertegenwoordigt een route segment. Speciale bestanden voor SEO / PWA aanwezig.

## Belangrijkste Bestanden
| Bestand | Doel |
|---------|------|
| `layout.tsx` | Root layout: HTML structuur, fonts, theming provider |
| `globals.css` | Basis styling & Tailwind imports |
| `page.tsx` | Homepage content |
| `manifest.ts` | PWA manifest configuratie |
| `robots.ts` | Robots.txt generatie |
| `sitemap.ts` | Dynamische sitemap generator |

## Segmenten
| Pad | Inhoud |
|-----|--------|
| `/admin` | Dashboard, login, register, export, planning, beheer paginas |
| `/instellingen` | Aanmeldflow voor culturele instellingen |
| `/docenten` | Aanmeldflow voor docenten & klassen |
| `/programma` | Overzicht + filters instellingen |
| `/bronnen` | Video's, evaluaties, aftermovies |
| `/contact` | Formulier + cultuurcoördinatoren |
| `/over-ons` | Informatieve pagina (organisatie context) |

## Route Strategie
| Type | Gebruik |
|------|--------|
| Server Components | Voor SSR en data ophalen waar mogelijk (lichte payload) |
| Client Components | Interactieve formulieren, stateful UI, drag & drop |
| API Routes | Onder `app/api/...` voor interne JSON endpoints |

## Data Fetching Richtlijnen
- Gebruik server component voor read-only data zonder interactiviteit
- Gebruik client component bij intensieve lokale state (multi-step forms)
- Vermijd dubbele fetch; centraliseer Supabase calls

## Metadata & SEO
- Statische metadata in layout / individuele page export (`export const metadata = { ... }`)
- Open Graph & Twitter integratie mogelijk via `metadata` extensies
- Sitemap bevat hoofdroutes (update bij toevoegen nieuwe segmenten)

## PWA & Manifest
`manifest.ts` definieert naam, beschrijving, icons. Aanpassen voor branding wijzigingen. Basis offline capability kan uitgebreid worden met service worker (niet inbegrepen).

## Error & Loading States
Optioneel per segment:
- `loading.tsx` voor skeleton / spinner
- `error.tsx` voor foutafhandeling (boundary)

## Formulieren
Aanmeldingen gebruiken multi-step pattern:
1. Client component met context voor progress
2. Validatie per stap (synchronous)
3. Auto-save (localStorage) via component in `components/`
4. Submit via API route of Supabase client insert

## Dynamic vs Static
- Programme pagina kan later ISR gebruiken bij frequent updates
- Aanmeld formulieren altijd dynamic (user input)

## Security Overwegingen
- Admin routes achter auth (middleware in `lib/supabase/middleware.ts`)
- Geen gevoelige data in client side props
- Validate request bodies server-side

## Styling & Theming
- Globale tokens in `globals.css`
- Theming via `theme-provider.tsx` (componenten map)
- Houd layout wijzigingen minimaal; componenten verantwoordelijk voor opmaak

## API Routes Structuur (indicatief)
| Route | Doel |
|-------|------|
| `/api/admin/...` | Beheer acties (gecontroleerd) |
| `/api/analytics` | Event ingest |
| `/api/contact` | Contact formulier verwerking |
| `/api/newsletter` | Newsletter inschrijving |

## Toevoegen Nieuwe Route Checklist
1. Maak map `app/<naam>/`
2. Voeg `page.tsx` toe
3. Bepaal of server/client component nodig is
4. Voeg metadata indien SEO relevant
5. Update sitemap indien publiek
6. Test navigatie & breadcrumbs (indien gebruikt)

## Lighthouse Doelen
| Metric | Doel |
|--------|------|
| Performance | > 90 |
| Accessibility | > 95 |
| Best Practices | > 95 |
| SEO | > 95 |

## Cross-Referenties
- Componenten: `components/`
- Logica & utils: `lib/`
- Database: `scripts/` & `DATABASE_SETUP.md`
- Root README voor algemene setup

## Toekomstige Uitbreidingen
- ISR caching op programma
- Route groups voor rol-gebaseerde segmenten (`(admin)` etc.)
- Service worker voor offline planning weergave

## Niet Doen
- Geen directe database queries in client components (gebruik API/server functies)
- Geen grote inline scripts / style tags
- Geen harde environment variabelen rechtstreeks in UI zonder abstractie

---
> Houd `app/` gefocust op routing & presentatie; verplaats complexe logica naar `lib/` en UI naar `components/`.
