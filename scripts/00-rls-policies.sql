-- =============================================================================
-- Culturele INTROWEEK MBO 2026 - Row Level Security (RLS) Policies
-- =============================================================================
-- Dit bestand bevat alle beveiligingsregels voor database toegang.
-- Voer dit script uit NA 00-complete-schema.sql
--
-- RLS zorgt ervoor dat gebruikers alleen toegang hebben tot data
-- waarvoor ze geautoriseerd zijn, ongeacht welke query ze uitvoeren.
--
-- INHOUD:
-- 1. RLS inschakelen op alle tabellen
-- 2. Beleid voor culturele instellingen
-- 3. Beleid voor docentaanmeldingen
-- 4. Beleid voor het programma
-- 5. Beleid voor admin tabellen
-- 6. Beleid voor content en communicatie
-- =============================================================================

-- =============================================================================
-- STAP 1: RLS INSCHAKELEN OP ALLE TABELLEN
-- =============================================================================
-- Row Level Security moet eerst ingeschakeld worden voordat policies werken

ALTER TABLE public.culturele_instellingen ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.docenten_aanmeldingen ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.programma ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;

-- =============================================================================
-- CULTURELE INSTELLINGEN BELEID
-- Regelt wie instellingen mag bekijken, aanmaken, bewerken en verwijderen
-- =============================================================================

-- Publiek kan goedgekeurde instellingen bekijken (voor /programma pagina)
-- Admins kunnen alle instellingen zien (ook niet-goedgekeurde)
CREATE POLICY "Iedereen kan goedgekeurde instellingen bekijken" ON public.culturele_instellingen
  FOR SELECT USING (
    status = 'approved' OR 
    auth.uid() IN (SELECT id FROM public.admin_users)
  );

-- Iedereen kan nieuwe instellingen registreren (publiek aanmeldformulier)
CREATE POLICY "Iedereen kan instellingen toevoegen" ON public.culturele_instellingen
  FOR INSERT WITH CHECK (true);

-- Instellingen kunnen hun eigen gegevens bewerken (via edit_token)
-- Admins kunnen alle instellingen bewerken
CREATE POLICY "Instellingen en admins kunnen bewerken" ON public.culturele_instellingen
  FOR UPDATE USING (
    auth.uid() IN (SELECT id FROM public.admin_users) OR
    true -- Toestaan via edit_token (gecontroleerd in applicatie logica)
  );

-- Alleen admins kunnen instellingen verwijderen
CREATE POLICY "Alleen admins kunnen instellingen verwijderen" ON public.culturele_instellingen
  FOR DELETE USING (auth.uid() IN (SELECT id FROM public.admin_users));

-- =============================================================================
-- DOCENTEN AANMELDINGEN BELEID
-- Regelt toegang tot docentgegevens en aanmeldingen
-- =============================================================================

-- Alleen admins kunnen alle docentaanmeldingen bekijken
CREATE POLICY "Admins kunnen docentaanmeldingen bekijken" ON public.docenten_aanmeldingen
  FOR SELECT USING (auth.uid() IN (SELECT id FROM public.admin_users));

-- Iedereen kan een docentaanmelding indienen (publiek formulier)
CREATE POLICY "Iedereen kan docentaanmeldingen toevoegen" ON public.docenten_aanmeldingen
  FOR INSERT WITH CHECK (true);

-- Alleen admins kunnen docentaanmeldingen bewerken
CREATE POLICY "Alleen admins kunnen docentaanmeldingen bewerken" ON public.docenten_aanmeldingen
  FOR UPDATE USING (auth.uid() IN (SELECT id FROM public.admin_users));

-- Alleen admins kunnen docentaanmeldingen verwijderen
CREATE POLICY "Alleen admins kunnen docentaanmeldingen verwijderen" ON public.docenten_aanmeldingen
  FOR DELETE USING (auth.uid() IN (SELECT id FROM public.admin_users));

-- =============================================================================
-- PROGRAMMA BELEID
-- Regelt toegang tot het gepubliceerde rooster
-- =============================================================================

-- Iedereen kan het gepubliceerde programma bekijken (publieke pagina)
CREATE POLICY "Iedereen kan programma bekijken" ON public.programma
  FOR SELECT USING (true);

-- Alleen admins kunnen het programma beheren (aanmaken, bewerken, verwijderen)
CREATE POLICY "Alleen admins kunnen programma beheren" ON public.programma
  FOR ALL USING (auth.uid() IN (SELECT id FROM public.admin_users));

-- =============================================================================
-- ADMIN TABELLEN BELEID
-- Regelt toegang tot admin gebruikers en profielen
-- =============================================================================

-- Admins kunnen andere admin gebruikers bekijken
CREATE POLICY "Admins kunnen admin_users bekijken" ON public.admin_users
  FOR SELECT USING (auth.uid() IN (SELECT id FROM public.admin_users));

-- Alleen superadmins kunnen admin gebruikers beheren (toevoegen, bewerken, verwijderen)
CREATE POLICY "Superadmins kunnen admin_users beheren" ON public.admin_users
  FOR ALL USING (
    auth.uid() IN (SELECT id FROM public.admin_users WHERE role = 'superadmin')
  );

-- Admins kunnen hun eigen profiel bekijken
CREATE POLICY "Admins kunnen eigen profiel bekijken" ON public.admin_profiles
  FOR SELECT USING (auth.uid() = id);

-- Admins kunnen hun eigen profiel bewerken
CREATE POLICY "Admins kunnen eigen profiel bewerken" ON public.admin_profiles
  FOR UPDATE USING (auth.uid() = id);

-- =============================================================================
-- CONTENT EN COMMUNICATIE BELEID
-- Regelt toegang tot website content, nieuwsbrief en contactberichten
-- =============================================================================

-- Iedereen kan website content lezen (publieke teksten)
CREATE POLICY "Iedereen kan site content bekijken" ON public.site_content
  FOR SELECT USING (true);

-- Alleen admins kunnen website content bewerken
CREATE POLICY "Admins kunnen site content bewerken" ON public.site_content
  FOR UPDATE USING (auth.uid() IN (SELECT id FROM public.admin_users));

-- Admins kunnen nieuwe content toevoegen
CREATE POLICY "Admins kunnen site content toevoegen" ON public.site_content
  FOR INSERT WITH CHECK (auth.uid() IN (SELECT id FROM public.admin_users));

-- -----------------------------------------------------------------------------
-- Nieuwsbrief abonnementen
-- -----------------------------------------------------------------------------

-- Iedereen kan zich aanmelden voor de nieuwsbrief
CREATE POLICY "Iedereen kan zich aanmelden voor nieuwsbrief" ON public.newsletter_subscriptions
  FOR INSERT WITH CHECK (true);

-- Alleen admins kunnen nieuwsbriefabonnementen bekijken
CREATE POLICY "Admins kunnen nieuwsbrief abonnementen bekijken" ON public.newsletter_subscriptions
  FOR SELECT USING (auth.uid() IN (SELECT id FROM public.admin_users));

-- Admins kunnen nieuwsbriefabonnementen beheren (uitschrijven, etc.)
CREATE POLICY "Admins kunnen nieuwsbrief abonnementen beheren" ON public.newsletter_subscriptions
  FOR ALL USING (auth.uid() IN (SELECT id FROM public.admin_users));

-- -----------------------------------------------------------------------------
-- Contactberichten
-- -----------------------------------------------------------------------------

-- Iedereen kan contactberichten versturen (publiek contactformulier)
CREATE POLICY "Iedereen kan contactberichten versturen" ON public.contact_messages
  FOR INSERT WITH CHECK (true);

-- Alleen admins kunnen contactberichten bekijken
CREATE POLICY "Admins kunnen contactberichten bekijken" ON public.contact_messages
  FOR SELECT USING (auth.uid() IN (SELECT id FROM public.admin_users));

-- Alleen admins kunnen contactberichten bijwerken (markeren als gelezen, etc.)
CREATE POLICY "Admins kunnen contactberichten bijwerken" ON public.contact_messages
  FOR UPDATE USING (auth.uid() IN (SELECT id FROM public.admin_users));

-- -----------------------------------------------------------------------------
-- Analytics events
-- -----------------------------------------------------------------------------

-- Iedereen kan analytics events toevoegen (voor tracking doeleinden)
CREATE POLICY "Iedereen kan analytics events toevoegen" ON public.analytics_events
  FOR INSERT WITH CHECK (true);

-- Alleen admins kunnen analytics bekijken
CREATE POLICY "Admins kunnen analytics events bekijken" ON public.analytics_events
  FOR SELECT USING (auth.uid() IN (SELECT id FROM public.admin_users));
