# lib/README.md

Core logica & helpers van de Culturele INTROWEEK MBO 2026 applicatie.

## Overzicht
| Bestand | Doel |
|---------|------|
| `analytics.ts` | Abstraheert event logging (page views, interacties) naar Supabase of fallback |
| `planning-algorithm.ts` | Algoritme voor toekomstige programma generatie op basis van beschikbaarheid & voorkeuren |
| `types.ts` | Gedeelde TypeScript types & interfaces voor consistency |
| `utils.ts` | Kleine pure helpers (formatting, arrays, tijdsloten) |
| `supabase/` | Client, server helpers & middleware integratie |

## Supabase Map
| Bestand | Functie |
|---------|---------|
| `client.ts` | Browser client instantie (`createClient`) met public anon key |
| `server.ts` | Server-side client (service role / server component context) |
| `middleware.ts` | Auth checks / header injectie / RLS compatibiliteit |

Richtlijnen:
- Service Role key alleen server-side gebruiken
- Nooit geheime keys in client bundel
- Functies stateless houden waar mogelijk

## Types Richtlijnen
- Prefix domein types duidelijk (`Institution`, `TeacherRegistration`, `ProgramItem`)
- Exporteer bundel via `types.ts` (aggregatie) om import wildgroei te voorkomen
- Vermijd `any`; gebruik union types voor vaste set waarden (bijv. duur varianten: `60 | 75 | 90`)

## Analytics
Gebruik `trackEvent(name, payload?)` als hoofdingang.
```ts
import { trackEvent } from './analytics';
trackEvent('form_submit', { form: 'institution', step: 4 });
```
Fallback bij ontbrekende Supabase: console log + noop returning Promise.resolve().

## Planning Algoritme (Concept)
Doel: matchen van klassen en instellingen op beschikbare tijdsloten, rekening houdend met:
- Capaciteit per instelling
- Voorkeur dag / aantal activiteiten
- Pauze vereisten
- Diversiteit instellingen (geen herhaling)

Pseudo:
```ts
// planning-algorithm.ts (schematisch)
export function generateSchedule(inputs) {
  // 1. Normaliseer beschikbaarheden
  // 2. Sorteer instellingen op capaciteit / populariteit
  // 3. Itereer klassen, allocatie greedy met terugval
  // 4. Valideer conflicts & capaciteit
  // 5. Return schedule + waarschuwingen
}
```
Uitbreidingen gepland: backtracking / scoring heuristiek / reistijd minimalisatie.

## Utils
Kenmerken: klein, pure, testbaar.
Voorbeeld functies (indicatief):
- `formatTime('09:00') -> '09:00'`
- `generateTimeSlots(start, end, step)`
- `uniqueBy<T>(arr, key)`

## Error Handling
- Throw gecontroleerde errors met duidelijke message (`new Error('Capacity exceeded for slot 10:00')`)
- Laat UI bepalen hoe fout wordt getoond
- Logging via `trackEvent('error', {...})` voor kritieke failures

## Performance Richtlijnen
| Domein | Optimalisatie |
|--------|---------------|
| Planning | Gebruik memoization voor herhaalde slot berekening |
| Analytics | Batch events indien veel interacties tegelijk |
| Supabase | Selecteer alleen noodzakelijke kolommen |

## Testing (Aanbevolen)
Nog geen formele test suite. Suggestie:
- Unit: utils & planning
- Mock Supabase client voor analytics
- Property-based tests voor schedule generatie (random input sets)

## Security & Data Integriteit
- Valideer input in planning (geen negatieve aantallen, tijdslot formaat `HH:MM`)
- Scheid read vs write functies
- Vermijd directe mutatie van input objecten (kopieën maken)

## Uitbreidingsideeën
- Real-time analytics streaming (Supabase Realtime)
- Caching layer voor instellingen beschikbaarheid
- Schedulering met ranking functie (score per toewijzing)

## Cross-Referenties
- UI integratie: `components/analytics-tracker.tsx`
- Routes die logica aanroepen: `app/api/...`
- Database structuur: `DATABASE_SETUP.md`

## Contributie Richtlijn
Nieuwe logica toevoegen? Checklist:
1. Bepaal domein (analytics, planning, utils)
2. Schrijf type definities 
3. Voeg pure functies toe (geen side-effects behalve expliciete I/O)
4. Documenteer functie bovenaan (JSDoc) indien complex
5. Overweeg tests voor niet-triviale algoritmes

## Niet Doen
- Geen directe DOM manipulatie
- Geen framework-specifieke imports (React) hier
- Geen environment access buiten duidelijk server context

---
> Focus: `lib/` blijft schoon, testbaar en framework-agnostisch waar mogelijk.
