-- =============================================================================
-- Culturele INTROWEEK MBO 2026 - Volledige Database Schema
-- =============================================================================
-- Dit bestand bevat alle tabeldefinities voor de Culturele INTROWEEK applicatie.
-- Voer dit script als eerste uit bij het opzetten van de database.
--
-- INHOUD:
-- 1. Hoofdtabellen (instellingen, docenten, programma)
-- 2. Admin en authenticatie tabellen (magic link auth)
-- 3. Planning generatie tabellen (roosters per docent/instelling)
-- 4. Content en communicatie tabellen (nieuwsbrief, contact, analytics)
-- 5. Indexen voor prestatie-optimalisatie
-- 6. Triggers en functies
-- =============================================================================

-- =============================================================================
-- HOOFDTABELLEN - Kerngegevens van de applicatie
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Tabel: culturele_instellingen
-- Doel: Opslag van culturele instellingen die deelnemen aan de INTROWEEK
-- Gebruikt door: 
--   - /instellingen/aanmelden (publieke aanmelding)
--   - /admin/instellingen (beheer door admins)
--   - Planning algoritme (roosterplanning)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.culturele_instellingen (
  -- Primaire sleutel - unieke identificatie
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Basisgegevens instelling
  naam_instelling TEXT NOT NULL,                    -- Naam van de culturele instelling
  naam_contactpersoon TEXT NOT NULL,                -- Naam van de contactpersoon
  email_contactpersoon TEXT NOT NULL,               -- E-mail van de contactpersoon
  algemeen_email TEXT,                              -- Algemeen e-mailadres instelling
  website TEXT,                                     -- Website URL van de instelling
  logo_url TEXT,                                    -- URL naar het logo van de instelling
  
  -- Adresgegevens (opgeslagen als JSONB voor flexibiliteit)
  postadres JSONB,                                  -- Postadres van de instelling
  bezoekadres JSONB,                                -- Bezoekadres (waar studenten naartoe gaan)
  same_address BOOLEAN DEFAULT false,               -- Of post- en bezoekadres gelijk zijn
  address_unknown BOOLEAN DEFAULT false,            -- Of het adres onbekend is
  
  -- Beschrijvingen
  beschrijving_instelling TEXT NOT NULL,            -- Beschrijving van de instelling
  beschrijving_activiteit TEXT NOT NULL,            -- Beschrijving van de aangeboden activiteit
  
  -- Capaciteit instellingen
  aantal_klassen_per_tijdslot INTEGER NOT NULL DEFAULT 1,  -- VEROUDERD: gebruik max_studenten_per_tijdslot
  max_studenten_per_tijdslot INTEGER DEFAULT 100,          -- Maximaal aantal studenten per tijdslot
  
  -- Activiteiten (meerdere activiteiten per instelling mogelijk)
  activiteiten JSONB DEFAULT '[]'::jsonb,           -- Array van activiteiten met details
  
  -- Tijdsinstellingen
  tijdsduur_minuten INTEGER NOT NULL CHECK (tijdsduur_minuten >= 60 AND tijdsduur_minuten <= 90),  -- Duur activiteit (60-90 min)
  beschikbaarheid JSONB NOT NULL DEFAULT '[]'::jsonb,  -- Beschikbare tijdsloten per dag
  
  -- Overige velden
  opmerkingen TEXT,                                 -- Extra opmerkingen van de instelling
  edit_token TEXT UNIQUE,                           -- Token voor bewerken zonder login
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),  -- Goedkeuringsstatus
  
  -- Tijdstempels
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),  -- Aanmaakdatum
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()   -- Laatste wijzigingsdatum
);

-- -----------------------------------------------------------------------------
-- Tabel: docenten_aanmeldingen
-- Doel: Opslag van docentaanmeldingen voor de INTROWEEK
-- Gebruikt door:
--   - /docenten/aanmelden (publieke aanmelding)
--   - /admin/docenten (beheer door admins)
--   - Planning algoritme (roosterplanning)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.docenten_aanmeldingen (
  -- Primaire sleutel
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Docentgegevens
  naam_docent TEXT NOT NULL,                        -- Naam van de docent
  functie TEXT NOT NULL,                            -- Functie/rol van de docent
  college TEXT NOT NULL,                            -- Naam van het MBO-college
  opleiding TEXT NOT NULL,                          -- Naam van de opleiding
  adres_opleiding TEXT NOT NULL,                    -- Adres van de opleiding (voor reistijdberekening)
  email_docent TEXT NOT NULL,                       -- E-mailadres van de docent
  
  -- Klasgegevens (JSONB array voor flexibiliteit)
  klassen JSONB NOT NULL DEFAULT '[]'::jsonb,
  -- Formaat klassen:
  -- [
  --   {
  --     "name": "1A",                    -- Klasnaam
  --     "studentCount": "<25",           -- Aantal studenten (of exacte telling)
  --     "year": "1",                     -- Leerjaar
  --     "previousParticipation": false,  -- Eerder deelgenomen?
  --     "previousVisits": [],            -- Eerder bezochte instellingen
  --     "mentorAttending": true,         -- Gaat mentor mee?
  --     "mentorName": "Jan Jansen",      -- Naam mentor
  --     "mentorPhone": "06-12345678",    -- Telefoonnummer mentor
  --     "mentorEmail": "mentor@school.nl" -- E-mail mentor
  --   }
  -- ]
  
  -- Voorkeuren voor dagindeling
  voorkeuren JSONB NOT NULL DEFAULT '{}'::jsonb,
  -- Formaat voorkeuren (meerdere dagen mogelijk):
  -- {
  --   "selectedDays": [
  --     { "day": "monday", "activityCount": 2, "dayPart": "morning" },
  --     { "day": "wednesday", "activityCount": 1, "dayPart": "both" }
  --   ]
  -- }
  
  -- Overige velden
  edit_token TEXT UNIQUE,                           -- Token voor bewerken zonder login
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled')),  -- Bevestigingsstatus
  
  -- Tijdstempels
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- Tabel: programma
-- Doel: Het gegenereerde programma/rooster voor de INTROWEEK
-- Gebruikt door:
--   - /admin/planning (generatie van het rooster)
--   - /admin/export (PDF export)
--   - /programma (publieke weergave van het programma)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.programma (
  -- Primaire sleutel
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Koppelingen
  klas_id TEXT NOT NULL,                            -- Klas ID (samengesteld: "docent-id-klasindex")
  instelling_id UUID REFERENCES public.culturele_instellingen(id) ON DELETE CASCADE,  -- Gekoppelde instelling
  
  -- Planning details
  dag DATE NOT NULL,                                -- Datum van de activiteit
  tijdstip TIME NOT NULL,                           -- Starttijd van de activiteit
  activiteit_nummer INTEGER NOT NULL CHECK (activiteit_nummer IN (1, 2)),  -- Activiteit 1 of 2 op die dag
  
  -- Capaciteit tracking
  aantal_studenten INTEGER DEFAULT 0,               -- Aantal studenten voor deze boeking
  activiteit_id TEXT,                               -- Referentie naar specifieke activiteit binnen instelling
  
  -- Tijdstempel
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================================================
-- ADMIN EN AUTHENTICATIE TABELLEN - Magic Link Authenticatie
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Tabel: admin_users
-- Doel: Beheerders van de applicatie (standalone, geen Supabase Auth afhankelijkheid)
-- Gebruikt door:
--   - /admin/login (inloggen via magic link)
--   - /admin/auth/verify (verificatie van magic link)
--   - Middleware auth checks (toegangscontrole)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_users (
  -- Primaire sleutel
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Basisgegevens
  email TEXT NOT NULL UNIQUE,                       -- E-mailadres (uniek, voor login)
  first_name TEXT NOT NULL,                         -- Voornaam
  last_name TEXT NOT NULL,                          -- Achternaam
  date_of_birth DATE,                               -- Geboortedatum
  college TEXT,                                     -- Bijbehorend college/instelling
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'superadmin')),  -- Rol (admin of superadmin)
  
  -- Magic link authenticatie velden
  magic_link_token TEXT UNIQUE,                     -- Token voor magic link login
  magic_link_expires TIMESTAMP WITH TIME ZONE,      -- Vervaldatum magic link
  magic_link_used BOOLEAN DEFAULT false,            -- Of de magic link al gebruikt is
  
  -- Uitnodigingssysteem (voor superadmin om nieuwe admins uit te nodigen)
  invitation_token TEXT UNIQUE,                     -- Uitnodigingstoken
  invitation_expires TIMESTAMP WITH TIME ZONE,      -- Vervaldatum uitnodiging
  invitation_accepted BOOLEAN DEFAULT false,        -- Of uitnodiging geaccepteerd is
  invited_by UUID REFERENCES public.admin_users(id), -- Door wie uitgenodigd
  
  -- Sessiebeheer
  session_token TEXT UNIQUE,                        -- Huidige sessietoken
  session_expires TIMESTAMP WITH TIME ZONE,         -- Vervaldatum sessie
  
  -- Tijdstempels
  last_login TIMESTAMP WITH TIME ZONE,              -- Laatste inlogdatum
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- Tabel: admin_sessions
-- Doel: Bijhouden van actieve admin sessies
-- Gebruikt door: Sessiebeheer en -validatie
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID NOT NULL REFERENCES public.admin_users(id) ON DELETE CASCADE,  -- Gekoppelde admin
  session_token TEXT NOT NULL UNIQUE,               -- Unieke sessietoken
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,     -- Vervaldatum sessie
  user_agent TEXT,                                  -- Browser/client informatie
  ip_address TEXT,                                  -- IP-adres van de gebruiker
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexen voor snelle sessie-opzoekingen
CREATE INDEX IF NOT EXISTS idx_admin_sessions_token ON public.admin_sessions(session_token);
CREATE INDEX IF NOT EXISTS idx_admin_sessions_expires ON public.admin_sessions(expires_at);
CREATE INDEX IF NOT EXISTS idx_admin_users_magic_link ON public.admin_users(magic_link_token);
CREATE INDEX IF NOT EXISTS idx_admin_users_invitation ON public.admin_users(invitation_token);
CREATE INDEX IF NOT EXISTS idx_admin_users_email ON public.admin_users(email);

-- =============================================================================
-- PLANNING GENERATIE TABELLEN - Roosterbeheer
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Tabel: schedule_generations
-- Doel: Bijhouden van elke keer dat het rooster gegenereerd wordt
-- Gebruikt door: /admin/planning voor het volgen van generatie-runs
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.schedule_generations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  generated_by UUID REFERENCES auth.users(id),      -- Door wie gegenereerd
  status TEXT DEFAULT 'completed' CHECK (status IN ('generating', 'completed', 'failed', 'cancelled')),  -- Status
  
  -- Statistieken van de generatie
  stats JSONB DEFAULT '{}'::jsonb,
  -- Formaat stats:
  -- {
  --   "total_docenten": 50,           -- Totaal aantal docenten
  --   "total_klassen": 120,           -- Totaal aantal klassen
  --   "total_instellingen": 60,       -- Totaal aantal instellingen
  --   "assigned_activities": 200,     -- Aantal toegewezen activiteiten
  --   "unassigned_activities": 10,    -- Aantal niet-toegewezen activiteiten
  --   "average_travel_time": 18,      -- Gemiddelde reistijd in minuten
  --   "diversity_score": 0.85         -- Diversiteitsscore (0-1)
  -- }
  
  conflicts JSONB DEFAULT '[]'::jsonb,              -- Lijst van conflicten/problemen
  error_message TEXT,                               -- Foutmelding bij mislukte generatie
  
  -- Tijdstempels
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE            -- Wanneer generatie voltooid was
);

-- -----------------------------------------------------------------------------
-- Tabel: docent_schedules
-- Doel: Individuele roosters per docent
-- Gebruikt door: /admin/planning, e-mailnotificaties
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.docent_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  docent_id UUID NOT NULL REFERENCES public.docenten_aanmeldingen(id) ON DELETE CASCADE,  -- Gekoppelde docent
  generation_id UUID NOT NULL REFERENCES public.schedule_generations(id) ON DELETE CASCADE,  -- Gekoppelde generatie
  dag DATE NOT NULL,                                -- Datum van het rooster
  
  -- Roostergegevens (JSONB voor flexibiliteit)
  schedule_data JSONB NOT NULL DEFAULT '[]'::jsonb,
  -- Formaat schedule_data:
  -- [
  --   {
  --     "activityNumber": 1,           -- Activiteitnummer (1 of 2)
  --     "time": "09:00",               -- Starttijd
  --     "endTime": "10:30",            -- Eindtijd
  --     "className": "1A",             -- Klasnaam
  --     "studentCount": 25,            -- Aantal studenten
  --     "institution": {               -- Instellingsgegevens
  --       "id": "...",
  --       "naam": "Museum X",
  --       "adres": "..."
  --     },
  --     "activityName": "Rondleiding", -- Naam van de activiteit
  --     "travelTimeMinutes": 15        -- Reistijd naar instelling
  --   }
  -- ]
  
  total_travel_time_minutes INTEGER DEFAULT 0,      -- Totale reistijd voor de dag
  email_sent BOOLEAN DEFAULT false,                 -- Of e-mail verzonden is
  email_sent_at TIMESTAMP WITH TIME ZONE,           -- Wanneer e-mail verzonden is
  
  -- Tijdstempels
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- Tabel: instelling_schedules
-- Doel: Roosters voor culturele instellingen (welke klassen wanneer komen)
-- Gebruikt door: /admin/planning, e-mailnotificaties naar instellingen
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.instelling_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  instelling_id UUID NOT NULL REFERENCES public.culturele_instellingen(id) ON DELETE CASCADE,
  generation_id UUID NOT NULL REFERENCES public.schedule_generations(id) ON DELETE CASCADE,
  dag DATE NOT NULL,
  
  -- Roostergegevens
  schedule_data JSONB NOT NULL DEFAULT '[]'::jsonb,
  -- Formaat schedule_data:
  -- [
  --   {
  --     "time": "09:00",               -- Starttijd
  --     "endTime": "10:30",            -- Eindtijd
  --     "activityId": "activity-1",    -- Welke activiteit
  --     "activityName": "Rondleiding", -- Naam activiteit
  --     "maxStudenten": 100,           -- Maximale capaciteit
  --     "currentStudenten": 75,        -- Huidige bezetting
  --     "classes": [                   -- Lijst van klassen
  --       {
  --         "className": "1A",
  --         "docentName": "Jan Jansen",
  --         "college": "MBO Noord",
  --         "studentCount": 25
  --       }
  --     ]
  --   }
  -- ]
  
  -- Capaciteitstracking
  total_classes INTEGER DEFAULT 0,                  -- Totaal aantal klassen
  total_students_estimate INTEGER DEFAULT 0,        -- Geschat totaal aantal studenten
  capacity_used INTEGER DEFAULT 0,                  -- Gebruikte capaciteit
  capacity_max INTEGER DEFAULT 100,                 -- Maximale capaciteit
  
  -- E-mail status
  email_sent BOOLEAN DEFAULT false,
  email_sent_at TIMESTAMP WITH TIME ZONE,
  
  -- Tijdstempels
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================================================
-- ADMIN PROFIELEN TABEL
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Tabel: admin_profiles
-- Doel: Aanvullende instellingen en voorkeuren voor admin gebruikers
-- Gebruikt door: /admin/instellingen voor admin voorkeuren
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_profiles (
  id UUID PRIMARY KEY REFERENCES public.admin_users(id) ON DELETE CASCADE,  -- Gekoppeld aan admin_users
  avatar_url TEXT,                                  -- URL naar profielafbeelding
  preferences JSONB DEFAULT '{}'::jsonb,            -- Gebruikersvoorkeuren
  notifications_enabled BOOLEAN DEFAULT true,       -- Of notificaties ingeschakeld zijn
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================================================
-- CONTENT EN COMMUNICATIE TABELLEN
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Tabel: site_content
-- Doel: Beheerbare tekstinhoud van de website
-- Gebruikt door: /admin/content voor het bewerken van websiteteksten
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.site_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT UNIQUE NOT NULL,                         -- Unieke sleutel voor de content
  content TEXT NOT NULL,                            -- De daadwerkelijke inhoud
  section TEXT NOT NULL,                            -- Sectie waar de content bij hoort
  updated_by UUID REFERENCES auth.users(id),        -- Door wie laatst bijgewerkt
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- Tabel: newsletter_subscriptions
-- Doel: Nieuwsbriefabonnementen
-- Gebruikt door: Nieuwsbrief component, /admin/newsletter
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.newsletter_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,                       -- E-mailadres abonnee
  subscribed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),  -- Datum aanmelding
  is_active BOOLEAN DEFAULT true                    -- Of abonnement actief is
);

-- -----------------------------------------------------------------------------
-- Tabel: contact_messages
-- Doel: Opslag van contactberichten
-- Gebruikt door: /contact formulier, /admin/contact voor beheer
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,                               -- Naam afzender
  email TEXT NOT NULL,                              -- E-mail afzender
  subject TEXT NOT NULL,                            -- Onderwerp
  message TEXT NOT NULL,                            -- Bericht
  status TEXT DEFAULT 'new' CHECK (status IN ('new', 'read', 'replied')),  -- Status bericht
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- Tabel: analytics_events
-- Doel: Tracking van gebruikersgedrag en statistieken
-- Gebruikt door: Analytics tracking door de hele site
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type TEXT NOT NULL,                         -- Type gebeurtenis
  event_data JSONB,                                 -- Details van de gebeurtenis
  user_agent TEXT,                                  -- Browser informatie
  ip_address INET,                                  -- IP-adres bezoeker
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================================================
-- INDEXEN VOOR PRESTATIE-OPTIMALISATIE
-- =============================================================================

-- Indexen op hoofdtabellen voor snelle queries
CREATE INDEX IF NOT EXISTS idx_instellingen_status ON public.culturele_instellingen(status);         -- Filter op status
CREATE INDEX IF NOT EXISTS idx_instellingen_created_at ON public.culturele_instellingen(created_at DESC);  -- Sorteren op datum
CREATE INDEX IF NOT EXISTS idx_instellingen_edit_token ON public.culturele_instellingen(edit_token);  -- Opzoeken via edit token
CREATE INDEX IF NOT EXISTS idx_docenten_status ON public.docenten_aanmeldingen(status);              -- Filter op status
CREATE INDEX IF NOT EXISTS idx_docenten_created_at ON public.docenten_aanmeldingen(created_at DESC); -- Sorteren op datum
CREATE INDEX IF NOT EXISTS idx_docenten_edit_token ON public.docenten_aanmeldingen(edit_token);      -- Opzoeken via edit token
CREATE INDEX IF NOT EXISTS idx_programma_dag ON public.programma(dag);                               -- Filter op dag
CREATE INDEX IF NOT EXISTS idx_programma_klas_id ON public.programma(klas_id);                       -- Opzoeken per klas
CREATE INDEX IF NOT EXISTS idx_programma_instelling_id ON public.programma(instelling_id);           -- Opzoeken per instelling

-- Indexen op admin profielen
CREATE INDEX IF NOT EXISTS idx_admin_profiles_id ON public.admin_profiles(id);

-- Indexen op rooster tabellen
CREATE INDEX IF NOT EXISTS idx_docent_schedules_docent_id ON public.docent_schedules(docent_id);           -- Opzoeken per docent
CREATE INDEX IF NOT EXISTS idx_docent_schedules_generation_id ON public.docent_schedules(generation_id);   -- Opzoeken per generatie
CREATE INDEX IF NOT EXISTS idx_docent_schedules_dag ON public.docent_schedules(dag);                       -- Filter op dag
CREATE INDEX IF NOT EXISTS idx_docent_schedules_email_sent ON public.docent_schedules(email_sent);         -- Filter op e-mail status
CREATE INDEX IF NOT EXISTS idx_instelling_schedules_instelling_id ON public.instelling_schedules(instelling_id);
CREATE INDEX IF NOT EXISTS idx_instelling_schedules_generation_id ON public.instelling_schedules(generation_id);
CREATE INDEX IF NOT EXISTS idx_instelling_schedules_dag ON public.instelling_schedules(dag);
CREATE INDEX IF NOT EXISTS idx_instelling_schedules_email_sent ON public.instelling_schedules(email_sent);
CREATE INDEX IF NOT EXISTS idx_schedule_generations_status ON public.schedule_generations(status);
CREATE INDEX IF NOT EXISTS idx_schedule_generations_created_at ON public.schedule_generations(created_at DESC);

-- Indexen op communicatie tabellen
CREATE INDEX IF NOT EXISTS idx_contact_messages_status ON public.contact_messages(status);       -- Filter op status
CREATE INDEX IF NOT EXISTS idx_analytics_event_type ON public.analytics_events(event_type);      -- Filter op type
CREATE INDEX IF NOT EXISTS idx_analytics_created_at ON public.analytics_events(created_at DESC); -- Sorteren op datum

-- =============================================================================
-- TRIGGERS EN FUNCTIES
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Functie: update_updated_at_column
-- Doel: Automatisch bijwerken van updated_at bij elke wijziging
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers voor automatische updated_at bijwerking
CREATE TRIGGER update_culturele_instellingen_updated_at 
  BEFORE UPDATE ON public.culturele_instellingen
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_docenten_aanmeldingen_updated_at 
  BEFORE UPDATE ON public.docenten_aanmeldingen
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_admin_profiles_updated_at 
  BEFORE UPDATE ON public.admin_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_site_content_updated_at 
  BEFORE UPDATE ON public.site_content
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_admin_users_updated_at 
  BEFORE UPDATE ON public.admin_users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_docent_schedules_updated_at
  BEFORE UPDATE ON public.docent_schedules
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_instelling_schedules_updated_at
  BEFORE UPDATE ON public.instelling_schedules
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =============================================================================
-- EERSTE SUPERADMIN AANMAKEN (handmatig uitvoeren na schema creatie)
-- =============================================================================
-- Om de eerste superadmin aan te maken, voer uit:
-- INSERT INTO public.admin_users (email, first_name, last_name, role)
-- VALUES ('jouw-email@voorbeeld.nl', 'Jouw', 'Naam', 'superadmin');
