# Planning Algorithm Documentation

## Overview

The planning algorithm creates an optimized schedule for the Culturele INTROWEEK MBO 2026, matching "docenten" (teachers) with "culturele instellingen" (cultural institutions) based on proximity using public transportation.

## Key Features

### 1. Google Maps Integration
- Uses Google Maps Distance Matrix API with public transit mode
- Calculates actual travel times between schools and institutions
- Falls back to zone-based estimation if API is unavailable

### 2. Schedule Optimization
- Prioritizes assigning teachers to nearby institutions (shortest travel time)
- Respects working hours: 09:00-16:30
- Mandatory break period: 12:00-13:00
- Activity duration: 60-90 minutes
- Maximum 2 activities per teacher per day

### 3. Student-Based Capacity
- Each institution slot can hold **up to 100 students** (configurable via `max_studenten_per_tijdslot`)
- Multiple classes from different teachers can be assigned to the same time slot
- Slots are filled until student capacity is reached
- Capacity tracking is based on actual student counts, not class counts

### 4. Multiple Activities per Institution
- Institutions can register up to 2 different activities per day
- Each activity can have its own duration and capacity
- Activities are tracked via the `activiteiten` JSONB column

### 5. Constraint Handling
- Respects institution student capacity per time slot (default: 100 students)
- Honors teacher preferences (day, time of day)
- Avoids assigning classes to previously visited institutions
- Maximizes diversity (different colleges at same institution)

## Database Schema

### Updated `culturele_instellingen` Columns
```sql
- max_studenten_per_tijdslot: INTEGER (default 100) -- Max students per time slot
- activiteiten: JSONB -- Array of activities with {id, name, description, duration, maxStudents}
```

### New Tables

#### `slot_capacity`
Tracks real-time capacity per time slot.
```sql
- id: UUID (primary key)
- instelling_id: UUID (references culturele_instellingen)
- datum: DATE
- tijdslot: TIME
- activiteit_id: TEXT (optional, for specific activity)
- max_studenten: INTEGER (default 100)
- huidige_studenten: INTEGER (current count)
- created_at, updated_at: timestamps
```

#### `programma` (updated)
```sql
- aantal_studenten: INTEGER -- Actual student count for this assignment
- activiteit_id: TEXT -- Which activity at the institution
```

#### `schedule_generations`
Tracks each time the schedule is generated.
```sql
- id: UUID (primary key)
- generated_by: UUID (admin who generated)
- status: 'generating' | 'completed' | 'failed' | 'cancelled'
- stats: JSONB (statistics about the generation)
- conflicts: JSONB (list of unresolved conflicts)
- created_at, completed_at: timestamps
```

#### `docent_schedules`
Stores individual schedules per teacher per day.
```sql
- id: UUID (primary key)
- docent_id: UUID (references docenten_aanmeldingen)
- generation_id: UUID (references schedule_generations)
- dag: DATE
- schedule_data: JSONB (array of activities)
- total_travel_time_minutes: INTEGER
- email_sent: BOOLEAN
- email_sent_at: TIMESTAMP
```

#### `instelling_schedules`
Stores schedules per institution per day.
```sql
- id: UUID (primary key)
- instelling_id: UUID (references culturele_instellingen)
- generation_id: UUID (references schedule_generations)
- dag: DATE
- schedule_data: JSONB (array of time slots with classes)
- total_classes: INTEGER
- total_students_estimate: INTEGER
- email_sent: BOOLEAN
- email_sent_at: TIMESTAMP
```

## API Endpoints

### Generate Schedule
```
POST /api/admin/planning
```
Generates a new optimized schedule using Google Maps for travel time calculations.

**Response:**
```json
{
  "success": true,
  "generationId": "uuid",
  "stats": {
    "totalDocenten": 50,
    "totalClasses": 120,
    "totalInstitutions": 60,
    "assignedActivities": 200,
    "unassignedActivities": 5,
    "averageTravelTimeMinutes": 18,
    "diversityScore": 0.85
  },
  "conflicts": ["..."],
  "assignedCount": 200
}
```

### Get Schedule
```
GET /api/admin/planning
```
Retrieves the latest generated schedule.

### Send Schedule Emails
```
POST /api/admin/planning/send-schedules
```
Sends schedule emails via Postmark.

**Body:**
```json
{
  "type": "docent" | "instelling",  // or omit for both
  "sendAll": true,                   // send all pending emails
  "scheduleId": "uuid"               // send specific schedule (optional)
}
```

### Check Email Status
```
GET /api/admin/planning/send-schedules
```
Returns counts of sent/pending emails.

## Environment Variables

```env
# Required for Google Maps optimization
GOOGLE_MAPS_API_KEY=your-api-key

# Required for email notifications
POSTMARK_API_KEY=your-api-key
FROM_EMAIL=noreply@cultureleintroweek.nl

# Supabase (existing)
NEXT_PUBLIC_SUPABASE_URL=your-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-key
```

## Algorithm Flow

1. **Data Collection**
   - Fetch approved institutions with availability
   - Fetch confirmed teacher registrations

2. **Travel Time Calculation**
   - Collect all unique school and institution addresses
   - Request distance matrix from Google Maps (public transit)
   - Build travel time lookup table

3. **Scheduling**
   - Sort teachers by constraints (more constrained first)
   - For each teacher and their classes:
     - Score all possible institution/time combinations
     - Consider: travel time, previous visits, preferences, capacity
     - Assign best option, update capacity tracking

4. **Schedule Generation**
   - Generate per-teacher schedules (activities with times and locations)
   - Generate per-institution schedules (time slots with visiting classes)

5. **Storage**
   - Store in `programma` table (legacy format)
   - Store in `docent_schedules` table
   - Store in `instelling_schedules` table

6. **Notification**
   - Send emails via Postmark with formatted schedules
   - Track sent status per schedule

## Scoring Function

The algorithm scores each potential assignment based on:

| Factor | Weight | Description |
|--------|--------|-------------|
| Travel time | -10 per minute | Shorter travel = higher score |
| Short travel bonus | +200 | Extra bonus for <15 min travel |
| Previous visit | -500 | Avoid institutions visited before |
| Time preference match | -150 | Penalty for wrong day part |
| Diversity | +50 | Bonus for mixing colleges |
| Capacity utilization | +30 | Bonus for filling slots |

## Event Schedule

- **Week**: 31 augustus - 4 september 2026
- **Daily schedule**: 09:00 - 16:30
- **Mandatory break**: 12:00 - 13:00
- **Activity duration**: 60-90 minutes

## Files

- `lib/google-maps.ts` - Google Maps Distance Matrix integration
- `lib/planning-algorithm-v2.ts` - Main scheduling algorithm (student-based capacity)
- `app/api/admin/planning/route.ts` - Planning API endpoint
- `app/api/admin/planning/send-schedules/route.ts` - Email sending endpoint
- `app/admin/planning/page.tsx` - Admin UI for generating/sending schedules
- `scripts/01-schedule-schema.sql` - Database schema for schedules
- `scripts/02-student-capacity-schema.sql` - Database updates for student-based capacity
- `lib/types.ts` - TypeScript type definitions
