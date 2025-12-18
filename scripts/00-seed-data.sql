-- =============================================================================
-- Culturele INTROWEEK MBO 2026 - Standaard Content en Testgegevens
-- =============================================================================
-- Dit bestand bevat standaard website content en testgegevens voor ontwikkeling.
-- Voer dit script uit NA 00-complete-schema.sql en 00-rls-policies.sql
--
-- INHOUD:
-- 1. Standaard website content (teksten, datums, contactgegevens)
-- 2. Voorbeeld culturele instellingen (voor testen)
-- 3. Voorbeeld docentaanmeldingen (voor testen)
-- 4. Voorbeeld analytics events
-- 5. Standaard superadmin account
--
-- LET OP: Dit bestand bevat testgegevens. Pas voor productie de
-- admin e-mail aan naar het juiste adres.
-- =============================================================================

-- =============================================================================
-- STANDAARD WEBSITE CONTENT
-- Bewerkbare teksten die op de website worden getoond
-- =============================================================================

INSERT INTO public.site_content (key, content, section) VALUES
  -- Homepage content
  ('homepage_title', 'Culturele INTROWEEK MBO 2026', 'homepage'),
  ('homepage_subtitle', '31 AUGUSTUS - 4 SEPTEMBER 2026', 'homepage'),
  ('homepage_intro', 'Hoe en waar kun je het nieuwe collegejaar beter beginnen dan in inspirerend Amsterdam? In week 36 van 31 augustus t/m 4 september 2026 opent de cultuursector in Amsterdam haar deuren voor alle mbo-studenten in Amsterdam.', 'homepage'),
  ('homepage_description', 'Ook deze derde editie van de Culturele INTROWEEK MBO brengt mbo-studenten in contact met de stad door middel van kunst en cultuur. Studenten leren elkaar beter kennen, ontdekken Amsterdam en maken kennis met het brede culturele aanbod van de stad.', 'homepage'),
  
  -- Contactgegevens
  ('contact_email', 'cultureleintroweek@rocva.nl', 'contact'),
  
  -- Belangrijke datums
  ('registration_deadline_institutions', '1 maart 2026', 'general'),   -- Deadline instellingen aanmelden
  ('registration_deadline_teachers', '1 maart 2026', 'general'),       -- Deadline docenten aanmelden
  ('program_available_date', '1 juni 2026', 'general'),                -- Wanneer programma beschikbaar is
  ('event_start_date', '2026-08-31', 'general'),                       -- Startdatum evenement
  ('event_end_date', '2026-09-04', 'general')                          -- Einddatum evenement
ON CONFLICT (key) DO NOTHING;

-- =============================================================================
-- VOORBEELD CULTURELE INSTELLINGEN (voor testen en demonstratie)
-- =============================================================================

INSERT INTO public.culturele_instellingen (
  naam_instelling,
  naam_contactpersoon, 
  email_contactpersoon,
  algemeen_email,
  website,
  postadres,
  bezoekadres,
  beschrijving_instelling,
  beschrijving_activiteit,
  aantal_klassen_per_tijdslot,
  tijdsduur_minuten,
  beschikbaarheid,
  status
) VALUES 
  -- Rijksmuseum: Nederlands kunst en geschiedenis museum
  (
    'Rijksmuseum',
    'Jan de Vries',
    'j.devries@rijksmuseum.nl',
    'info@rijksmuseum.nl',
    'https://www.rijksmuseum.nl',
    'Museumstraat 1, 1071 XX Amsterdam',
    'Museumstraat 1, 1071 XX Amsterdam',
    'Het Rijksmuseum is een Nederlands nationaal museum gewijd aan kunst en geschiedenis in Amsterdam. Het museum werd geopend in 1885 en toont 8.000 voorwerpen van kunst en geschiedenis.',
    'Studenten krijgen een rondleiding door de Nederlandse meesters, waaronder Rembrandt en Vermeer. Een inspirerende kennismaking met de Gouden Eeuw.',
    2,  -- Maximaal 2 klassen per tijdslot
    90, -- Activiteit duurt 90 minuten
    '[
      {"date": "2026-08-31", "start_time": "09:00", "end_time": "10:30"},
      {"date": "2026-08-31", "start_time": "11:00", "end_time": "12:30"},
      {"date": "2026-09-01", "start_time": "09:00", "end_time": "10:30"},
      {"date": "2026-09-01", "start_time": "13:30", "end_time": "15:00"}
    ]'::jsonb,
    'approved'  -- Goedgekeurd en zichtbaar in programma
  ),
  
  -- NEMO: Interactief wetenschapsmuseum
  (
    'NEMO Science Museum',
    'Sarah Johnson',
    's.johnson@nemo.nl',
    'info@nemosciencemuseum.nl',
    'https://www.nemosciencemuseum.nl',
    'Oosterdok 2, 1011 VX Amsterdam',
    'Oosterdok 2, 1011 VX Amsterdam',
    'NEMO Science Museum is het grootste wetenschapscentrum van Nederland. Het museum nodigt bezoekers uit om zelf te ontdekken hoe de wereld werkt.',
    'Hands-on experimenten waarbij studenten de wetenschap achter alledaagse verschijnselen ontdekken. Een interactieve ervaring die nieuwsgierigheid stimuleert.',
    3,  -- Maximaal 3 klassen per tijdslot
    75, -- Activiteit duurt 75 minuten
    '[
      {"date": "2026-09-02", "start_time": "10:00", "end_time": "11:15"},
      {"date": "2026-09-02", "start_time": "14:00", "end_time": "15:15"},
      {"date": "2026-09-03", "start_time": "09:30", "end_time": "10:45"}
    ]'::jsonb,
    'approved'
  ),
  
  -- Van Gogh Museum: Grootste collectie Van Gogh werken
  (
    'Van Gogh Museum',
    'Emma van der Berg',
    'e.vandenberg@vangogh.nl',
    'info@vangoghmuseum.nl',
    'https://www.vangoghmuseum.nl',
    'Museumplein 6, 1071 DJ Amsterdam',
    'Museumplein 6, 1071 DJ Amsterdam',
    'Het Van Gogh Museum herbergt ''s werelds grootste collectie werken van Vincent van Gogh, met meer dan 200 schilderijen, 500 tekeningen en 750 brieven.',
    'Een inspirerende rondleiding langs de meesterwerken van Van Gogh, waarbij studenten kennismaken met zijn leven, werk en de impact op de kunstwereld.',
    4,  -- Maximaal 4 klassen per tijdslot
    90, -- Activiteit duurt 90 minuten
    '[
      {"date": "2026-09-03", "start_time": "09:00", "end_time": "10:30"},
      {"date": "2026-09-03", "start_time": "11:30", "end_time": "13:00"},
      {"date": "2026-09-04", "start_time": "10:00", "end_time": "11:30"}
    ]'::jsonb,
    'approved'
  ),
  
  -- STRAAT Museum: Street art en graffiti
  (
    'STRAAT Museum',
    'Mike Peters',
    'm.peters@straat.nl',
    'info@straatmuseum.com',
    'https://www.straatmuseum.com',
    'NDSM-plein 1, 1033 WC Amsterdam',
    'NDSM-plein 1, 1033 WC Amsterdam',
    'STRAAT Museum is het grootste street art en graffiti museum ter wereld. Het museum toont werk van meer dan 150 kunstenaars uit alle hoeken van de wereld.',
    'Ontdek de wereld van street art en graffiti. Studenten leren over de geschiedenis en technieken, en krijgen een rondleiding door de indrukwekkende collectie.',
    2,  -- Maximaal 2 klassen per tijdslot
    60, -- Activiteit duurt 60 minuten
    '[
      {"date": "2026-09-04", "start_time": "13:00", "end_time": "14:00"},
      {"date": "2026-09-04", "start_time": "14:30", "end_time": "15:30"}
    ]'::jsonb,
    'approved'
  )
ON CONFLICT DO NOTHING;

-- =============================================================================
-- VOORBEELD DOCENTAANMELDINGEN (voor testen en demonstratie)
-- =============================================================================

INSERT INTO public.docenten_aanmeldingen (
  naam_docent,
  functie,
  college,
  opleiding,
  adres_opleiding,
  email_docent,
  klassen,
  voorkeuren,
  status
) VALUES 
  -- Docent 1: Maria van den Berg - ROC van Amsterdam
  (
    'Maria van den Berg',
    'Docent Nederlandse Taal',
    'ROC van Amsterdam',
    'Media, Vormgeving & ICT',
    'Fraijlemaborg 133, 1102 CV Amsterdam',
    'm.vandenberg@rocva.nl',
    '[
      {"naam": "Klas 3A", "student_count": 24, "jaar": "3", "previous_visits": []},
      {"naam": "Klas 3B", "student_count": 22, "jaar": "3", "previous_visits": []}
    ]'::jsonb,
    '{
      "selected_day": "2026-09-01",
      "aantal_activiteiten": 2,
      "day_part": "ochtend"
    }'::jsonb,
    'confirmed'  -- Bevestigde deelname
  ),
  
  -- Docent 2: Ahmed Hassan - Mediacollege Amsterdam
  (
    'Ahmed Hassan',
    'Docent Geschiedenis',
    'Mediacollege Amsterdam', 
    'Media & Entertainment Management',
    'Contactweg 36, 1014 AN Amsterdam',
    'a.hassan@ma-web.nl',
    '[
      {"naam": "MEM-2A", "student_count": 18, "jaar": "2", "previous_visits": ["Rijksmuseum"]}
    ]'::jsonb,
    '{
      "selected_day": "2026-09-02", 
      "aantal_activiteiten": 1,
      "day_part": "middag"
    }'::jsonb,
    'confirmed'
  )
ON CONFLICT DO NOTHING;

-- =============================================================================
-- VOORBEELD ANALYTICS EVENTS (voor testen van dashboard)
-- =============================================================================

INSERT INTO public.analytics_events (event_type, event_data) VALUES
  -- Paginaweergaven en registratie events
  ('page_view', '{"page": "/", "timestamp": "2026-01-15T10:00:00Z", "user_agent": "Mozilla/5.0"}'::jsonb),
  ('institution_registration_start', '{"timestamp": "2026-01-15T11:30:00Z"}'::jsonb),
  ('institution_registration_complete', '{"institution": "Test Museum", "timestamp": "2026-01-15T11:45:00Z"}'::jsonb),
  ('teacher_registration_start', '{"timestamp": "2026-01-15T14:20:00Z"}'::jsonb),
  ('teacher_registration_complete', '{"college": "ROC Amsterdam", "timestamp": "2026-01-15T14:35:00Z"}'::jsonb),
  ('newsletter_signup', '{"timestamp": "2026-01-15T16:10:00Z"}'::jsonb)
ON CONFLICT DO NOTHING;

-- =============================================================================
-- STANDAARD SUPERADMIN ACCOUNT (voor testen)
-- =============================================================================
-- LET OP: Vervang het e-mailadres door het juiste admin e-mailadres
-- voordat je dit in productie gebruikt!

INSERT INTO public.admin_users (
  email,
  first_name,
  last_name,
  role,
  invitation_accepted
) VALUES (
  'admin@cultuurconnect.nl',    -- Wijzig naar je eigen e-mailadres
  'Admin',
  'Superuser',
  'superadmin',
  true  -- Al geactiveerd, kan direct magic link aanvragen
) ON CONFLICT (email) DO NOTHING;
