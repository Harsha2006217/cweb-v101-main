# Database Schema and Deployment Guide

## Overview
This guide covers the proper setup and deployment of the Culturele INTROWEEK MBO 2026 database schema for Supabase (PostgreSQL).

## ⚠️ Important Notes
- All SQL files are written for **PostgreSQL** (Supabase backend)
- The VS Code SQL linter may show errors expecting SQL Server syntax - **ignore these warnings**
- Always test in a development/staging environment first
- Backup existing data before running migrations in production

## File Execution Order

### 1. Complete Schema Setup
```bash
# Execute in Supabase SQL Editor or via psql
\i scripts/00-complete-schema.sql
```
**Purpose:** Creates all tables, indexes, triggers, and base structure
**Tables Created:**
- `culturele_instellingen` (cultural institutions)
- `docenten_aanmeldingen` (teacher registrations) 
- `programma` (program/planning data)
- `admin_users` (admin authentication)
- `site_content` (CMS content)
- `analytics_events` (analytics tracking)

### 2. Security Policies
```bash
# Execute after schema creation
\i scripts/00-rls-policies.sql
```
**Purpose:** Sets up Row Level Security (RLS) policies for all tables
**Security Features:**
- Public read access for approved institutions
- Admin-only write access for sensitive tables
- Proper isolation between different user roles

### 3. Sample Data (Optional)
```bash
# Execute for development/testing only
\i scripts/00-seed-data.sql
```
**Purpose:** Populates database with realistic test data
**Includes:**
- Sample cultural institutions (Rijksmuseum, Van Gogh Museum, etc.)
- Example teacher registrations
- Default site content
- Analytics sample events

## Migration from Existing Schema

If you have an existing database with old schema files, you may need to migrate:

### Check Current Schema
```sql
-- Check existing tables
SELECT table_name, column_name, data_type 
FROM information_schema.columns 
WHERE table_schema = 'public'
ORDER BY table_name, ordinal_position;

-- Check for old English column names
SELECT table_name FROM information_schema.tables 
WHERE table_name IN ('institutions', 'teacher_registrations', 'programs');
```

### Migration Strategy

#### Option 1: Clean Install (Recommended for Development)
```sql
-- Drop old tables (⚠️ THIS WILL DELETE ALL DATA)
DROP TABLE IF EXISTS institutions CASCADE;
DROP TABLE IF EXISTS teacher_registrations CASCADE; 
DROP TABLE IF EXISTS programs CASCADE;

-- Then run new schema files in order
\i scripts/00-complete-schema.sql
\i scripts/00-rls-policies.sql
\i scripts/00-seed-data.sql  -- Optional
```

#### Option 2: Data Migration (Production)
```sql
-- Example migration for institutions -> culturele_instellingen
INSERT INTO culturele_instellingen (
  naam_instelling, naam_contactpersoon, email_contactpersoon,
  -- ... map other fields
) 
SELECT 
  institution_name, contact_person, contact_email,
  -- ... map from old schema
FROM institutions;

-- Repeat for other tables as needed
```

## Environment Variables Required

Ensure these are set in your `.env.local`:
```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Database URL (for direct connections if needed)
DATABASE_URL=postgresql://[user]:[password]@db.[project-id].supabase.co:5432/postgres
```

## API Compatibility Check

The new schema is designed to be compatible with current API endpoints:

### Planning Algorithm (`lib/planning-algorithm.ts`)
- Expects `culturele_instellingen.beschikbaarheid` (JSONB array)
- Uses `docenten_aanmeldingen.voorkeuren` (JSONB object)
- Generates `programma` entries with proper relationships

### Admin Export (`app/admin/export/page.tsx`)
- Reads from `programma` table for PDF generation
- Uses Dutch column names throughout
- Compatible with current jsPDF export logic

### Authentication
- `admin_users` table for admin login system
- Integrates with Supabase Auth for password resets
- Supports role-based access control

## Testing Checklist

After deployment, verify:

- [ ] All tables created successfully
- [ ] RLS policies active (`SELECT rls_enabled FROM pg_tables WHERE schemaname = 'public'`)
- [ ] Sample data loads (if using seed file)
- [ ] Admin login works
- [ ] Institution registration form submits
- [ ] Teacher registration form submits  
- [ ] Planning algorithm can generate schedules
- [ ] Export functionality works
- [ ] Analytics events are recorded

## Troubleshooting

### Common Issues

**RLS Policy Errors:**
```sql
-- Check active policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies WHERE schemaname = 'public';
```

**JSONB Field Issues:**
```sql
-- Test JSONB structure
SELECT naam_instelling, beschikbaarheid->'0'->>'date' as first_date
FROM culturele_instellingen 
WHERE beschikbaarheid IS NOT NULL;
```

**Foreign Key Violations:**
```sql
-- Check constraints
SELECT conname, contype, confrelid::regclass, conkey 
FROM pg_constraint 
WHERE conrelid::regclass::text LIKE '%culturele%';
```

### Performance Optimization

```sql
-- Add indexes for common queries
CREATE INDEX IF NOT EXISTS idx_programma_datum ON programma(datum);
CREATE INDEX IF NOT EXISTS idx_instellingen_status ON culturele_instellingen(status);
CREATE INDEX IF NOT EXISTS idx_docenten_email ON docenten_aanmeldingen(email_docent);
```

## Admin Authentication (Magic Link)

The admin panel uses passwordless authentication via magic links:

### How it Works
1. **Login**: Admin enters email → receives magic link via email → clicks link → logged in
2. **Invite**: Superadmin invites new admin → new admin receives invite email → activates account → can request magic links

### Database Tables
- `admin_users`: Stores admin accounts with email, name, role, tokens
- `admin_sessions`: Tracks active login sessions

### Creating the First Superadmin
After running the schema, create your first superadmin manually:

```sql
INSERT INTO public.admin_users (
  email,
  first_name,
  last_name,
  role,
  invitation_accepted
) VALUES (
  'your-email@example.com',  -- Replace with your email
  'Your',
  'Name',
  'superadmin',
  true
);
```

Then go to `/admin/login`, enter your email, and you'll receive a magic link.

### Required Environment Variables
```bash
POSTMARK_API_KEY=your-postmark-api-key
POSTMARK_FROM_EMAIL=noreply@yourdomain.com
NEXT_PUBLIC_SITE_URL=https://your-domain.com
```

### Token Expiration
- Magic links expire after 15 minutes
- Invitation links expire after 7 days
- Sessions expire after 7 days

## Contact & Support

For issues with this schema:
1. Check Supabase logs in your dashboard
2. Verify environment variables are correct
3. Test queries in Supabase SQL editor first
4. Review Next.js console for API errors

Remember: The schema uses **Dutch naming conventions** to match the existing codebase. All new development should follow this pattern for consistency.