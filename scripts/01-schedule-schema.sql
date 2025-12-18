-- =============================================================================
-- Culturele INTROWEEK MBO 2026 - Aanvullend Rooster Schema
-- =============================================================================
-- Dit bestand bevat aanvullende configuratie voor de rooster tabellen.
-- Voer dit script uit NA 00-complete-schema.sql
--
-- LET OP: De hoofdtabellen (docent_schedules, instelling_schedules, 
-- schedule_generations) zijn al gedefinieerd in 00-complete-schema.sql.
-- Dit script voegt toe:
-- - Extra indexen voor prestatie
-- - Triggers voor automatische updates
-- - RLS policies voor beveiliging
-- - Views voor eenvoudig opvragen
--
-- INHOUD:
-- 1. Trigger functie (voor standalone gebruik)
-- 2. Indexen voor snelle queries
-- 3. Triggers voor updated_at
-- 4. RLS policies
-- 5. Handige views
-- =============================================================================

-- =============================================================================
-- TRIGGER FUNCTIE (voor het geval dit script los wordt uitgevoerd)
-- =============================================================================

-- Functie om updated_at automatisch bij te werken bij wijzigingen
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();  -- Zet updated_at op huidige tijd
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- =============================================================================
-- INDEXEN VOOR PRESTATIE-OPTIMALISATIE
-- =============================================================================

-- Indexen op docent_schedules voor snelle opzoekingen
CREATE INDEX IF NOT EXISTS idx_docent_schedules_docent_id 
  ON public.docent_schedules(docent_id);         -- Per docent opzoeken
CREATE INDEX IF NOT EXISTS idx_docent_schedules_generation_id 
  ON public.docent_schedules(generation_id);     -- Per generatie opzoeken
CREATE INDEX IF NOT EXISTS idx_docent_schedules_dag 
  ON public.docent_schedules(dag);               -- Per dag filteren
CREATE INDEX IF NOT EXISTS idx_docent_schedules_email_sent 
  ON public.docent_schedules(email_sent);        -- Niet-verzonden e-mails vinden

-- Indexen op instelling_schedules
CREATE INDEX IF NOT EXISTS idx_instelling_schedules_instelling_id 
  ON public.instelling_schedules(instelling_id);
CREATE INDEX IF NOT EXISTS idx_instelling_schedules_generation_id 
  ON public.instelling_schedules(generation_id);
CREATE INDEX IF NOT EXISTS idx_instelling_schedules_dag 
  ON public.instelling_schedules(dag);
CREATE INDEX IF NOT EXISTS idx_instelling_schedules_email_sent 
  ON public.instelling_schedules(email_sent);

-- Indexen op schedule_generations
CREATE INDEX IF NOT EXISTS idx_schedule_generations_status 
  ON public.schedule_generations(status);        -- Filteren op status
CREATE INDEX IF NOT EXISTS idx_schedule_generations_created_at 
  ON public.schedule_generations(created_at DESC);  -- Nieuwste eerst

-- =============================================================================
-- TRIGGERS VOOR AUTOMATISCHE UPDATED_AT
-- (DROP IF EXISTS om conflicten met 00-complete-schema.sql te voorkomen)
-- =============================================================================

-- Trigger voor docent_schedules: update updated_at bij wijzigingen
DROP TRIGGER IF EXISTS update_docent_schedules_updated_at ON public.docent_schedules;
CREATE TRIGGER update_docent_schedules_updated_at
  BEFORE UPDATE ON public.docent_schedules
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Trigger voor instelling_schedules: update updated_at bij wijzigingen
DROP TRIGGER IF EXISTS update_instelling_schedules_updated_at ON public.instelling_schedules;
CREATE TRIGGER update_instelling_schedules_updated_at
  BEFORE UPDATE ON public.instelling_schedules
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =============================================================================
-- RLS POLICIES (DROP IF EXISTS om opnieuw uitvoeren mogelijk te maken)
-- =============================================================================

-- RLS inschakelen op rooster tabellen
ALTER TABLE public.docent_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.instelling_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schedule_generations ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- Policies voor docent_schedules
-- -----------------------------------------------------------------------------

-- Admins kunnen alle docentroosters lezen en schrijven
DROP POLICY IF EXISTS "Admins kunnen docent_schedules beheren" ON public.docent_schedules;
CREATE POLICY "Admins kunnen docent_schedules beheren" ON public.docent_schedules
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.admin_users WHERE id = auth.uid())
  );

-- Publiek kan roosters lezen (voor bekijken via token)
DROP POLICY IF EXISTS "Publiek kan docent_schedules lezen" ON public.docent_schedules;
CREATE POLICY "Publiek kan docent_schedules lezen" ON public.docent_schedules
  FOR SELECT USING (true);

-- -----------------------------------------------------------------------------
-- Policies voor instelling_schedules
-- -----------------------------------------------------------------------------

-- Admins kunnen alle instellingsroosters lezen en schrijven
DROP POLICY IF EXISTS "Admins kunnen instelling_schedules beheren" ON public.instelling_schedules;
CREATE POLICY "Admins kunnen instelling_schedules beheren" ON public.instelling_schedules
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.admin_users WHERE id = auth.uid())
  );

-- Publiek kan instellingsroosters lezen
DROP POLICY IF EXISTS "Publiek kan instelling_schedules lezen" ON public.instelling_schedules;
CREATE POLICY "Publiek kan instelling_schedules lezen" ON public.instelling_schedules
  FOR SELECT USING (true);

-- -----------------------------------------------------------------------------
-- Policies voor schedule_generations
-- -----------------------------------------------------------------------------

-- Admins kunnen rooster generaties beheren
DROP POLICY IF EXISTS "Admins kunnen schedule_generations beheren" ON public.schedule_generations;
CREATE POLICY "Admins kunnen schedule_generations beheren" ON public.schedule_generations
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.admin_users WHERE id = auth.uid())
  );

-- =============================================================================
-- VIEWS VOOR EENVOUDIG OPVRAGEN
-- Deze views combineren data uit meerdere tabellen voor makkelijk gebruik
-- =============================================================================

-- -----------------------------------------------------------------------------
-- View: v_docent_schedules_complete
-- Doel: Compleet overzicht van docentroosters met gerelateerde gegevens
-- Gebruik: Voor het tonen van roosters met alle relevante informatie
-- -----------------------------------------------------------------------------
CREATE OR REPLACE VIEW public.v_docent_schedules_complete AS
SELECT 
  ds.*,                           -- Alle kolommen uit docent_schedules
  da.naam_docent,                 -- Naam van de docent
  da.email_docent,                -- E-mail van de docent
  da.college,                     -- College/school
  da.opleiding,                   -- Opleiding
  da.adres_opleiding,             -- Adres (voor reistijd)
  da.klassen,                     -- Klassen gegevens
  sg.status as generation_status, -- Status van de generatie
  sg.created_at as generation_date -- Datum van generatie
FROM public.docent_schedules ds
JOIN public.docenten_aanmeldingen da ON ds.docent_id = da.id
JOIN public.schedule_generations sg ON ds.generation_id = sg.id;

-- -----------------------------------------------------------------------------
-- View: v_instelling_schedules_complete
-- Doel: Compleet overzicht van instellingsroosters met gerelateerde gegevens
-- Gebruik: Voor het tonen van roosters aan instellingen
-- -----------------------------------------------------------------------------
CREATE OR REPLACE VIEW public.v_instelling_schedules_complete AS
SELECT 
  is_sched.*,                     -- Alle kolommen uit instelling_schedules
  ci.naam_instelling,             -- Naam van de instelling
  ci.email_contactpersoon,        -- E-mail contactpersoon
  ci.naam_contactpersoon,         -- Naam contactpersoon
  ci.bezoekadres,                 -- Bezoekadres
  ci.tijdsduur_minuten,           -- Duur van activiteiten
  ci.aantal_klassen_per_tijdslot, -- Capaciteit in klassen
  sg.status as generation_status, -- Status van de generatie
  sg.created_at as generation_date -- Datum van generatie
FROM public.instelling_schedules is_sched
JOIN public.culturele_instellingen ci ON is_sched.instelling_id = ci.id
JOIN public.schedule_generations sg ON is_sched.generation_id = sg.id;
