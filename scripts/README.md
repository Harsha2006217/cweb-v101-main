# Database Scripts - Culturele INTROWEEK MBO 2026

Dit mapje bevat alle SQL-scripts voor het opzetten en beheren van de database.

## Bestandsoverzicht

| Bestand | Beschrijving | Uitvoervolgorde |
|---------|--------------|-----------------|
| `00-complete-schema.sql` | Volledige database schema met alle tabellen, indexen en triggers | 1 |
| `00-rls-policies.sql` | Row Level Security beleid voor toegangscontrole | 2 |
| `00-seed-data.sql` | Testgegevens en standaard content (optioneel) | 3 (optioneel) |
| `01-schedule-schema.sql` | Aanvullende configuratie voor rooster tabellen | 4 (optioneel) |
| `02-student-capacity-schema.sql` | Student-gebaseerde capaciteit uitbreidingen | 5 (optioneel) |

## Snel Starten

### Via Supabase SQL Editor

1. Open je Supabase project → SQL Editor
2. Kopieer en plak de inhoud van `00-complete-schema.sql` → Run
3. Kopieer en plak de inhoud van `00-rls-policies.sql` → Run
4. (Optioneel) Kopieer en plak `00-seed-data.sql` voor testgegevens

### Via psql (command line)

```bash
# Verbind met je database
psql -h <HOST> -U <USER> -d <DATABASE>

# Voer scripts uit in volgorde
\i scripts/00-complete-schema.sql
\i scripts/00-rls-policies.sql

# Alleen voor ontwikkeling/testen:
\i scripts/00-seed-data.sql
```

## Gedetailleerde Beschrijving per Script

### 00-complete-schema.sql
**Doel:** Aanmaken van alle database tabellen en structuur

**Bevat:**
- `culturele_instellingen` - Culturele instellingen die deelnemen
- `docenten_aanmeldingen` - Docentaanmeldingen met klassen
- `programma` - Het gegenereerde rooster
- `admin_users` - Beheerders accounts
- `admin_sessions` - Actieve sessies
- `admin_profiles` - Admin voorkeuren
- `schedule_generations` - Roostergeneratie runs
- `docent_schedules` - Roosters per docent
- `instelling_schedules` - Roosters per instelling
- `site_content` - Website content
- `newsletter_subscriptions` - Nieuwsbrief abonnementen
- `contact_messages` - Contactformulier berichten
- `analytics_events` - Gebruiksstatistieken

### 00-rls-policies.sql
**Doel:** Beveiligingsregels voor database toegang

**Beleid per tabel:**
- Publiek kan goedgekeurde instellingen bekijken
- Iedereen kan aanmeldingen indienen
- Alleen admins kunnen gegevens bewerken/verwijderen
- Superadmins kunnen admin accounts beheren

### 00-seed-data.sql
**Doel:** Testgegevens voor ontwikkeling

**Bevat:**
- Standaard website content (titels, teksten)
- 4 voorbeeld instellingen (Rijksmuseum, NEMO, etc.)
- 2 voorbeeld docentaanmeldingen
- Sample analytics events
- Standaard superadmin account

⚠️ **Let op:** Pas het admin e-mailadres aan voor productie!

### 01-schedule-schema.sql
**Doel:** Extra configuratie voor rooster tabellen

**Voegt toe:**
- Extra indexen voor prestatie
- Views voor gecombineerde data opvragen
- RLS policies voor rooster tabellen

### 02-student-capacity-schema.sql
**Doel:** Student-gebaseerde capaciteit i.p.v. klassen

**Voegt toe:**
- `max_studenten_per_tijdslot` kolom
- `activiteiten` JSONB voor meerdere activiteiten
- `slot_capacity` tabel voor real-time tracking
- Views voor capaciteitsbeheer

## Validatie Checklist

Na het uitvoeren van de scripts, controleer:

```sql
-- Controleer of alle tabellen bestaan
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public';

-- Controleer of RLS actief is
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public';

-- Bekijk alle policies
SELECT policyname, tablename 
FROM pg_policies 
WHERE schemaname = 'public';
```

## Database Reset (alleen voor ontwikkeling!)

⚠️ **WAARSCHUWING:** Dit verwijdert ALLE data!

```sql
-- Verwijder alle tabellen
DROP TABLE IF EXISTS slot_capacity CASCADE;
DROP TABLE IF EXISTS docent_schedules CASCADE;
DROP TABLE IF EXISTS instelling_schedules CASCADE;
DROP TABLE IF EXISTS schedule_generations CASCADE;
DROP TABLE IF EXISTS programma CASCADE;
DROP TABLE IF EXISTS docenten_aanmeldingen CASCADE;
DROP TABLE IF EXISTS culturele_instellingen CASCADE;
DROP TABLE IF EXISTS admin_sessions CASCADE;
DROP TABLE IF EXISTS admin_profiles CASCADE;
DROP TABLE IF EXISTS admin_users CASCADE;
DROP TABLE IF EXISTS site_content CASCADE;
DROP TABLE IF EXISTS newsletter_subscriptions CASCADE;
DROP TABLE IF EXISTS contact_messages CASCADE;
DROP TABLE IF EXISTS analytics_events CASCADE;
```

Voer daarna de scripts opnieuw uit.

## Naamgevingsconventies

| Type | Conventie | Voorbeeld |
|------|-----------|-----------|
| Tabellen | Nederlands, snake_case | `culturele_instellingen` |
| Kolommen | Nederlands, snake_case | `naam_instelling` |
| Tijdstempels | Engels | `created_at`, `updated_at` |
| JSON velden | Nederlands | `beschikbaarheid`, `voorkeuren` |
| Primaire sleutels | `id` (UUID) | `gen_random_uuid()` |
| Indexen | `idx_<tabel>_<kolom>` | `idx_instellingen_status` |

## Prestatie Tips

Aanbevolen indexen zijn al opgenomen in de scripts. Extra indexen kunnen worden toegevoegd:

```sql
-- Index op e-mail voor snelle login checks
CREATE INDEX IF NOT EXISTS idx_docenten_email 
ON docenten_aanmeldingen(email_docent);

-- Index op datum voor programma queries
CREATE INDEX IF NOT EXISTS idx_programma_datum 
ON programma(dag);
```

## Beveiliging

- **RLS is verplicht** op alle tabellen met gevoelige data
- **Service Role key** nooit client-side gebruiken
- **Edit tokens** worden gebruikt voor anonieme bewerkingen
- **Magic links** verlopen na 15 minuten

## Meer Informatie

- Zie `DATABASE_SETUP.md` in de root voor uitgebreide uitleg
- Zie `PROJECTOVERZICHT.md` voor algemene project documentatie
- Supabase documentatie: https://supabase.com/docs

## Volgende Stappen

Na succesvolle database setup:

1. Configureer environment variabelen (zie root `README.md`)
2. Test de registratie flows
3. Maak een superadmin account aan
4. Importeer echte data (indien beschikbaar)
