# components/README.md

Componenten bibliotheek voor de Culturele INTROWEEK MBO 2026 website.

## Overzicht
De `components/` map bevat zowel generieke UI bouwstenen (in `ui/`) als domein-specifieke, samengestelde componenten (multi-step formulieren, kalender, analytics, export, enz.). Doel: herbruikbaarheid, consistente styling, accessibility first.

## Categorieën
| Categorie | Voorbeelden | Doel |
|----------|-------------|------|
| Navigatie & Structuur | `breadcrumbs.tsx`, `back-to-top.tsx` | Oriëntatie & navigatie verbetering |
| Form Flow | `multi-step-form.tsx`, `progress-indicator.tsx`, `auto-save-indicator.tsx` | Gebruiksvriendelijke lange formulieren |
| Data & Interactie | `advanced-data-table.tsx`, `comparison-tool.tsx`, `favorites-system.tsx` | Presentatie & manipulatie van data |
| Kalender & Planning | `institution-calendar.tsx` | Beschikbaarheid selectie tijdslots |
| Media & Presentatie | `senses-carousel.tsx`, `testimonials-section.tsx`, `feature-grid.tsx` | Visuele storytelling |
| Feedback & Status | `loading-skeleton.tsx`, `animated-counter.tsx`, `animated-stats-card.tsx` | Progressie / statistiek weergave |
| Export & Print | `export-buttons.tsx`, `export-pdf-button.tsx`, `print-button.tsx` | Print/PDF functionaliteit |
| Marketing | `newsletter-section.tsx`, `share-buttons.tsx`, `instagram-embed.tsx` | Social & opt-in |
| Analytics | `analytics-tracker.tsx`, `analytics-dashboard.tsx` | Tracking en visualisatie |
| Accessibility & Theming | `accessibility-menu.tsx`, `theme-provider.tsx` | Toegankelijkheid (contrast, font, voorlezen) en thema beheer |
| Utility | `scroll-reveal.tsx`, `drag-drop-upload.tsx` | UX enhancers |
| Layout Secties | `cta-section.tsx`, `stats-section.tsx`, `faq-section.tsx` | Semantische secties |

## UI Submap (`components/ui`)
Op shadcn/ui gebaseerd + uitbreidingen. Richtlijnen:
- Export default component (pas naamgeving consistent: `Button`, `Dialog`, etc.)
- Houd API intuïtief: props duidelijk benoemd (`variant`, `size`, `intent`).
- Voeg aria-attributen waar nodig (focus states, role beschrijvingen).
- Vermijd inline styles (gebruik utility classes / varianten).

## Naming Conventions
- Bestand: `kebab-case.tsx`
- Component: `PascalCase` gelijk aan bestandsnaam (zonder extensie)
- Hooks in componenten folder alleen wanneer zeer component-specifiek; algemene hooks gaan naar `hooks/`

## Performance Richtlijnen
| Scenario | Aanpak |
|----------|--------|
| Zware lijsten / tabellen | Virtualisatie overwegen (react-virtual) bij > 200 rijen |
| Herhaalde animaties | Gebruik CSS transitions boven JS waar mogelijk |
| Grote afbeeldingen | Lazy load + `next/image` |
| Print/PDF generatie | Vermijd dure layout berekeningen tijdens export; gebruik statische markup |
| Kalender rendering | Memoize berekende tijdslot arrays |

## Accessibility Richtlijnen
- Focus volgorde logisch (tabindex vermijden tenzij nodig)
- Interactieve elementen: minimaal `role`, `aria-label`, duidelijke hit target
- Animaties: respecteer `prefers-reduced-motion`
- Contrast toetsen met tooling (Lighthouse / axe)

## State Management
- Lokale UI state: React `useState`, `useReducer`
- Form data: opslaan / auto-save via `auto-save-indicator` + localStorage/sessionStorage abstractie
- Geen globale state library nodig; deel alleen via props of context (`theme-provider.tsx`)

## Reusable Patterns
| Patroon | Beschrijving |
|---------|--------------|
| Compound Components | `Tabs`, `Accordion`, `DropdownMenu` volgen parent + child pattern |
| Render Props | Indien dynamische delen complex worden (nog beperkt gebruikt) |
| Slot Pattern | Voor wrappers (bijv. `Card` met children) |

## Nieuwe Component Toevoegen Checklist
1. Kies categorie & naam (beschrijvend, kort)
2. Bepaal props oppervlak (minimaal, uitbreidbaar)
3. Accessibility: focus, aria, keyboard interacties
4. Styling: consistent met bestaande Tailwind tokens
5. Performance: vermijd onnodige re-renders (memo waar zinvol)
6. Documenteer gebruik (mini voorbeeld onderaan bestand indien nodig)

## Voorbeeld Component Structuur
```tsx
// example-component.tsx
import React from 'react';

type ExampleProps = { title: string; count?: number };
export function ExampleComponent({ title, count = 0 }: ExampleProps) {
  return (
    <section aria-labelledby="example-title" className="space-y-2">
      <h2 id="example-title" className="text-lg font-semibold">{title}</h2>
      <p className="text-sm text-muted-foreground">Teller: {count}</p>
    </section>
  );
}
```

## Niet Doen
- Geen inline `onClick={() => ...}` met zware logica (verplaats naar handler)
- Geen ongedocumenteerde magic numbers
- Geen harde afhankelijkheid van Supabase client binnen UI componenten (injecteer data als props)

## Cross-Referenties
- Data logica: `lib/`
- Route integratie: `app/`
- Styling tokens: `styles/globals.css`
- Database structuur: `DATABASE_SETUP.md`

## Roadmap Ideeën
- Skeleton varianten uitbreiden (table, form)
- Dark mode uitbreidingen in accessibility menu
- Integratie real-time updates (Supabase realtime) voor dashboards
 - Uitbreiding text-to-speech (stem keuze, snelheid regeling)

## Onderhoud
Regelmatig controleren op ongebruikte componenten en duplicatie. Voer Lighthouse/axe scans uit bij grotere UI wijzigingen.
