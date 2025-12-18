-- =============================================================================
-- Culturele INTROWEEK MBO 2026 - Student-Based Capaciteit Schema
-- =============================================================================
-- Dit bestand bevat schema-updates voor student-gebaseerde capaciteit en
-- meerdere activiteiten per instelling.
-- 
-- Voer dit script uit NA 01-schedule-schema.sql
--
-- WIJZIGINGEN:
-- - Capaciteit per student i.p.v. per klas (nauwkeuriger)
-- - Ondersteuning voor meerdere activiteiten per instelling
-- - Real-time capaciteitstracking per tijdslot
--
-- INHOUD:
-- 1. Updates aan culturele_instellingen tabel
-- 2. Updates aan programma tabel
-- 3. Updates aan rooster tabellen
-- 4. Nieuwe capaciteitstracking tabel
-- 5. Handige views voor capaciteitsbeheer
-- 6. RLS policies
-- =============================================================================

-- =============================================================================
-- UPDATES AAN CULTURELE_INSTELLINGEN TABEL
-- Toevoegen van kolommen voor student-gebaseerde capaciteit
-- =============================================================================

-- Maximaal aantal studenten per tijdslot (i.p.v. klassen)
-- Nauwkeuriger voor capaciteitsplanning
ALTER TABLE public.culturele_instellingen 
  ADD COLUMN IF NOT EXISTS max_studenten_per_tijdslot INTEGER DEFAULT 100;

-- Meerdere activiteiten per instelling (max 2 per dag)
-- Bijvoorbeeld: rondleiding EN workshop
ALTER TABLE public.culturele_instellingen 
  ADD COLUMN IF NOT EXISTS activiteiten JSONB DEFAULT '[]'::jsonb;
-- Formaat activiteiten:
-- [
--   {
--     "id": "activity-1",                    -- Unieke ID voor de activiteit
--     "naam": "Rondleiding Museum",          -- Naam van de activiteit
--     "beschrijving": "90 minuten durende rondleiding...",
--     "tijdsduur_minuten": 90,               -- Duur in minuten
--     "max_studenten": 100                   -- Max. capaciteit voor deze activiteit
--   },
--   {
--     "id": "activity-2", 
--     "naam": "Workshop Kunst",
--     "beschrijving": "60 minuten durende workshop...",
--     "tijdsduur_minuten": 60,
--     "max_studenten": 50
--   }
-- ]

-- Nieuw formaat voor beschikbaarheid met activiteit referentie:
-- [
--   {
--     "date": "2026-08-31",         -- Datum
--     "start_time": "09:00",        -- Starttijd
--     "end_time": "10:30",          -- Eindtijd
--     "activity_id": "activity-1",  -- Welke activiteit wordt aangeboden
--     "max_studenten": 100          -- Override per slot (optioneel)
--   }
-- ]

-- Markeer oude kolom als verouderd voor backwards compatibility
COMMENT ON COLUMN public.culturele_instellingen.aantal_klassen_per_tijdslot 
  IS 'VEROUDERD: Gebruik max_studenten_per_tijdslot in plaats hiervan';

-- =============================================================================
-- UPDATES AAN PROGRAMMA TABEL
-- Toevoegen van velden voor studenttracking
-- =============================================================================

-- Aantal studenten in deze boeking (voor capaciteitstracking)
ALTER TABLE public.programma
  ADD COLUMN IF NOT EXISTS aantal_studenten INTEGER DEFAULT 0;

-- Referentie naar specifieke activiteit binnen instelling
ALTER TABLE public.programma
  ADD COLUMN IF NOT EXISTS activiteit_id TEXT;

-- =============================================================================
-- UPDATES AAN ROOSTER TABELLEN
-- =============================================================================

-- Nieuw formaat voor docent_schedules.schedule_data:
-- [
--   {
--     "activityNumber": 1,              -- Activiteitnummer (1 of 2)
--     "time": "09:00",                  -- Starttijd
--     "endTime": "10:30",               -- Eindtijd
--     "className": "1A",                -- Klasnaam
--     "studentCount": 25,               -- Exact aantal studenten (niet meer range)
--     "institution": { ... },           -- Instellingsgegevens
--     "activityName": "Rondleiding",    -- Naam van de activiteit
--     "travelTimeMinutes": 15           -- Reistijd in minuten
--   }
-- ]

-- Nieuw formaat voor instelling_schedules.schedule_data:
-- [
--   {
--     "time": "09:00",                  -- Starttijd
--     "endTime": "10:30",               -- Eindtijd
--     "activityId": "activity-1",       -- Welke activiteit
--     "activityName": "Rondleiding",    -- Naam activiteit
--     "maxStudenten": 100,              -- Maximale capaciteit
--     "currentStudenten": 75,           -- Huidige bezetting
--     "capacityRemaining": 25,          -- Resterende capaciteit
--     "classes": [                      -- Geboekte klassen
--       {
--         "className": "1A",
--         "docentName": "Jan Jansen",
--         "college": "MBO Noord",
--         "studentCount": 25
--       },
--       {
--         "className": "2B",
--         "docentName": "Piet Pietersen", 
--         "college": "MBO Zuid",
--         "studentCount": 30
--       }
--     ]
--   }
-- ]

-- Capaciteitstracking kolommen toevoegen aan instelling_schedules
ALTER TABLE public.instelling_schedules
  ADD COLUMN IF NOT EXISTS total_capacity INTEGER DEFAULT 0;    -- Totale capaciteit

ALTER TABLE public.instelling_schedules
  ADD COLUMN IF NOT EXISTS used_capacity INTEGER DEFAULT 0;     -- Gebruikte capaciteit

-- =============================================================================
-- NIEUWE TABEL: SLOT_CAPACITY
-- Real-time capaciteitstracking per instelling per tijdslot
-- =============================================================================

-- Tabel voor het bijhouden van beschikbare en geboekte capaciteit per slot
CREATE TABLE IF NOT EXISTS public.slot_capacity (
  -- Primaire sleutel
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Relaties
  instelling_id UUID NOT NULL REFERENCES public.culturele_instellingen(id) ON DELETE CASCADE,
  generation_id UUID NOT NULL,                      -- Gekoppelde roostergeneratie
  
  -- Tijdslot gegevens
  dag DATE NOT NULL,                                -- Datum
  tijdstip TIME NOT NULL,                           -- Starttijd
  activiteit_id TEXT,                               -- Welke activiteit
  
  -- Capaciteit tracking
  max_studenten INTEGER NOT NULL DEFAULT 100,       -- Maximale capaciteit
  geboekt_studenten INTEGER NOT NULL DEFAULT 0,     -- Aantal geboekte studenten
  
  -- Berekende kolom: automatisch berekende beschikbare plekken
  beschikbaar_studenten INTEGER GENERATED ALWAYS AS (max_studenten - geboekt_studenten) STORED,
  
  -- Tijdstempels
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Uniciteit: één record per slot per instelling per generatie
  UNIQUE(instelling_id, generation_id, dag, tijdstip, activiteit_id)
);

-- Indexen voor snelle capaciteitsqueries
CREATE INDEX IF NOT EXISTS idx_slot_capacity_instelling 
  ON public.slot_capacity(instelling_id);           -- Per instelling opzoeken
CREATE INDEX IF NOT EXISTS idx_slot_capacity_generation 
  ON public.slot_capacity(generation_id);           -- Per generatie opzoeken
CREATE INDEX IF NOT EXISTS idx_slot_capacity_dag 
  ON public.slot_capacity(dag);                     -- Per dag filteren
CREATE INDEX IF NOT EXISTS idx_slot_capacity_beschikbaar 
  ON public.slot_capacity(beschikbaar_studenten);   -- Beschikbare slots vinden

-- =============================================================================
-- VIEWS VOOR CAPACITEITSBEHEER
-- =============================================================================

-- -----------------------------------------------------------------------------
-- View: v_available_slots
-- Doel: Toon alleen slots met beschikbare capaciteit
-- Gebruik: Planning algoritme, capaciteitsoverzicht
-- -----------------------------------------------------------------------------
CREATE OR REPLACE VIEW public.v_available_slots AS
SELECT 
  sc.*,                           -- Alle capaciteitsgegevens
  ci.naam_instelling,             -- Naam instelling
  ci.bezoekadres,                 -- Locatie
  ci.tijdsduur_minuten            -- Duur activiteit
FROM public.slot_capacity sc
JOIN public.culturele_instellingen ci ON sc.instelling_id = ci.id
WHERE sc.beschikbaar_studenten > 0;  -- Alleen slots met ruimte

-- -----------------------------------------------------------------------------
-- View: v_slot_utilization
-- Doel: Samenvatting van capaciteitsgebruik per dag per instelling
-- Gebruik: Dashboard, rapportages
-- -----------------------------------------------------------------------------
CREATE OR REPLACE VIEW public.v_slot_utilization AS
SELECT 
  instelling_id,
  generation_id,
  dag,
  COUNT(*) as total_slots,                          -- Totaal aantal slots
  SUM(max_studenten) as total_capacity,             -- Totale capaciteit
  SUM(geboekt_studenten) as total_booked,           -- Totaal geboekt
  -- Gemiddeld bezettingspercentage
  ROUND(AVG(geboekt_studenten::numeric / NULLIF(max_studenten, 0) * 100), 1) as avg_utilization_pct
FROM public.slot_capacity
GROUP BY instelling_id, generation_id, dag;

-- =============================================================================
-- RLS POLICIES (DROP IF EXISTS om opnieuw uitvoeren mogelijk te maken)
-- =============================================================================

-- RLS inschakelen op slot_capacity
ALTER TABLE public.slot_capacity ENABLE ROW LEVEL SECURITY;

-- Admins kunnen capaciteitsgegevens beheren
DROP POLICY IF EXISTS "Admins kunnen slot_capacity beheren" ON public.slot_capacity;
CREATE POLICY "Admins kunnen slot_capacity beheren" ON public.slot_capacity
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.admin_users WHERE id = auth.uid())
  );

-- Publiek kan capaciteitsgegevens lezen (voor beschikbaarheidsweergave)
DROP POLICY IF EXISTS "Publiek kan slot_capacity lezen" ON public.slot_capacity;
CREATE POLICY "Publiek kan slot_capacity lezen" ON public.slot_capacity
  FOR SELECT USING (true);
