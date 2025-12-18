/**
 * Google Maps Distance Matrix API Service
 * Uses public transit mode for calculating travel times between locations
 */

export interface DistanceMatrixResult {
  origin: string
  destination: string
  distanceMeters: number
  durationSeconds: number
  durationText: string
  distanceText: string
}

export interface TravelTimeMatrix {
  [originAddress: string]: {
    [destinationAddress: string]: {
      durationSeconds: number
      durationMinutes: number
      distanceMeters: number
    }
  }
}

interface GoogleDistanceMatrixResponse {
  destination_addresses: string[]
  origin_addresses: string[]
  rows: Array<{
    elements: Array<{
      distance?: { text: string; value: number }
      duration?: { text: string; value: number }
      status: string
    }>
  }>
  status: string
  error_message?: string
}

const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY

/**
 * Calculate travel times between multiple origins and destinations using public transit
 * @param origins - Array of origin addresses (school addresses)
 * @param destinations - Array of destination addresses (institution addresses)
 * @param departureTime - Optional departure time (defaults to 9:00 AM on event day)
 */
export async function getDistanceMatrix(
  origins: string[],
  destinations: string[],
  departureTime?: Date
): Promise<TravelTimeMatrix> {
  if (!GOOGLE_MAPS_API_KEY) {
    console.warn('[Google Maps] API key not configured, using fallback distance calculation')
    return getFallbackDistanceMatrix(origins, destinations)
  }

  // Google Maps API has limits: max 25 origins, max 25 destinations per request
  // We'll batch if needed
  const MAX_ELEMENTS = 25
  const matrix: TravelTimeMatrix = {}

  // Initialize matrix
  for (const origin of origins) {
    matrix[origin] = {}
    for (const dest of destinations) {
      matrix[origin][dest] = {
        durationSeconds: 0,
        durationMinutes: 0,
        distanceMeters: 0,
      }
    }
  }

  // Process in batches
  for (let originStart = 0; originStart < origins.length; originStart += MAX_ELEMENTS) {
    const originBatch = origins.slice(originStart, originStart + MAX_ELEMENTS)

    for (let destStart = 0; destStart < destinations.length; destStart += MAX_ELEMENTS) {
      const destBatch = destinations.slice(destStart, destStart + MAX_ELEMENTS)

      try {
        const result = await fetchDistanceMatrixBatch(originBatch, destBatch, departureTime)

        // Map results back to matrix
        for (let i = 0; i < originBatch.length; i++) {
          for (let j = 0; j < destBatch.length; j++) {
            const element = result.rows[i]?.elements[j]
            if (element?.status === 'OK') {
              matrix[originBatch[i]][destBatch[j]] = {
                durationSeconds: element.duration?.value || 0,
                durationMinutes: Math.ceil((element.duration?.value || 0) / 60),
                distanceMeters: element.distance?.value || 0,
              }
            } else {
              // Fallback for failed lookups - estimate based on Amsterdam geography
              matrix[originBatch[i]][destBatch[j]] = estimateTravelTime(originBatch[i], destBatch[j])
            }
          }
        }
      } catch (error) {
        console.error('[Google Maps] Batch request failed:', error)
        // Fill in fallback values for this batch
        for (const origin of originBatch) {
          for (const dest of destBatch) {
            matrix[origin][dest] = estimateTravelTime(origin, dest)
          }
        }
      }
    }
  }

  return matrix
}

async function fetchDistanceMatrixBatch(
  origins: string[],
  destinations: string[],
  departureTime?: Date
): Promise<GoogleDistanceMatrixResponse> {
  const baseUrl = 'https://maps.googleapis.com/maps/api/distancematrix/json'

  // Default departure time: 9:00 AM on a Monday (for consistent transit schedules)
  const defaultDeparture = new Date()
  defaultDeparture.setHours(9, 0, 0, 0)
  // Find next Monday for consistent transit times
  const daysUntilMonday = (8 - defaultDeparture.getDay()) % 7
  defaultDeparture.setDate(defaultDeparture.getDate() + daysUntilMonday)

  const departure = departureTime || defaultDeparture
  const departureTimeUnix = Math.floor(departure.getTime() / 1000)

  const params = new URLSearchParams({
    origins: origins.join('|'),
    destinations: destinations.join('|'),
    mode: 'transit',
    departure_time: departureTimeUnix.toString(),
    key: GOOGLE_MAPS_API_KEY!,
    language: 'nl',
    region: 'nl',
  })

  const response = await fetch(`${baseUrl}?${params.toString()}`)

  if (!response.ok) {
    throw new Error(`Google Maps API error: ${response.status} ${response.statusText}`)
  }

  const data: GoogleDistanceMatrixResponse = await response.json()

  if (data.status !== 'OK') {
    throw new Error(`Google Maps API error: ${data.status} - ${data.error_message || 'Unknown error'}`)
  }

  return data
}

/**
 * Get travel time between a single origin and destination
 */
export async function getTravelTime(
  origin: string,
  destination: string,
  departureTime?: Date
): Promise<{ durationMinutes: number; durationSeconds: number; distanceMeters: number }> {
  const matrix = await getDistanceMatrix([origin], [destination], departureTime)
  return matrix[origin][destination]
}

/**
 * Fallback distance calculation when Google Maps API is unavailable
 * Uses Amsterdam zone-based estimation
 */
function getFallbackDistanceMatrix(origins: string[], destinations: string[]): TravelTimeMatrix {
  const matrix: TravelTimeMatrix = {}

  for (const origin of origins) {
    matrix[origin] = {}
    for (const dest of destinations) {
      matrix[origin][dest] = estimateTravelTime(origin, dest)
    }
  }

  return matrix
}

/**
 * Estimate travel time based on Amsterdam zones
 * This is a fallback when Google Maps API is not available
 */
function estimateTravelTime(
  origin: string,
  destination: string
): { durationSeconds: number; durationMinutes: number; distanceMeters: number } {
  const originZone = getAmsterdamZone(origin)
  const destZone = getAmsterdamZone(destination)

  // Estimated travel times in minutes for public transit in Amsterdam
  const travelTimes: Record<string, Record<string, number>> = {
    centrum: { centrum: 10, noord: 20, oost: 15, west: 15, zuid: 15, zuidoost: 25, nieuwwest: 25 },
    noord: { centrum: 20, noord: 10, oost: 25, west: 30, zuid: 30, zuidoost: 30, nieuwwest: 35 },
    oost: { centrum: 15, noord: 25, oost: 10, west: 25, zuid: 15, zuidoost: 20, nieuwwest: 30 },
    west: { centrum: 15, noord: 30, oost: 25, west: 10, zuid: 20, zuidoost: 35, nieuwwest: 15 },
    zuid: { centrum: 15, noord: 30, oost: 15, west: 20, zuid: 10, zuidoost: 20, nieuwwest: 25 },
    zuidoost: { centrum: 25, noord: 30, oost: 20, west: 35, zuid: 20, zuidoost: 10, nieuwwest: 40 },
    nieuwwest: { centrum: 25, noord: 35, oost: 30, west: 15, zuid: 25, zuidoost: 40, nieuwwest: 10 },
  }

  const durationMinutes = travelTimes[originZone]?.[destZone] ?? 30 // Default 30 minutes

  return {
    durationSeconds: durationMinutes * 60,
    durationMinutes,
    distanceMeters: durationMinutes * 400, // Rough estimate: 400m per minute of transit
  }
}

/**
 * Determine Amsterdam zone from address
 */
function getAmsterdamZone(address: string): string {
  const addressLower = address.toLowerCase()

  // Check for specific neighborhoods and postcodes
  const zonePatterns: Record<string, string[]> = {
    centrum: ['centrum', '1011', '1012', '1013', '1014', '1015', '1016', '1017', '1018', 'dam', 'rokin', 'kalverstraat'],
    noord: ['noord', '1021', '1022', '1023', '1024', '1025', '1026', '1027', '1028', '1029', 'buiksloot', 'ndsm'],
    oost: ['oost', '1091', '1092', '1093', '1094', '1095', '1096', '1097', '1098', 'watergraafsmeer', 'indische buurt'],
    west: ['west', '1051', '1052', '1053', '1054', '1055', '1056', '1057', '1058', 'oud-west', 'westerpark'],
    zuid: ['zuid', '1071', '1072', '1073', '1074', '1075', '1076', '1077', '1078', '1079', 'de pijp', 'rivierenbuurt'],
    zuidoost: ['zuidoost', '1101', '1102', '1103', '1104', '1105', '1106', '1107', '1108', '1109', 'bijlmer', 'arena', 'amstel'],
    nieuwwest: ['nieuw-west', 'nieuw west', 'sloten', 'geuzenveld', 'osdorp', '1061', '1062', '1063', '1064', '1065', '1066', '1067', '1068', '1069'],
  }

  for (const [zone, patterns] of Object.entries(zonePatterns)) {
    if (patterns.some(pattern => addressLower.includes(pattern))) {
      return zone
    }
  }

  return 'centrum' // Default to centrum
}

/**
 * Sort destinations by travel time from a given origin
 * Returns destinations sorted from closest to farthest
 */
export function sortByTravelTime(
  origin: string,
  destinations: string[],
  matrix: TravelTimeMatrix
): string[] {
  return [...destinations].sort((a, b) => {
    const timeA = matrix[origin]?.[a]?.durationMinutes ?? Infinity
    const timeB = matrix[origin]?.[b]?.durationMinutes ?? Infinity
    return timeA - timeB
  })
}

/**
 * Find the closest institution for a given school address
 */
export function findClosestDestination(
  origin: string,
  destinations: string[],
  matrix: TravelTimeMatrix
): { destination: string; durationMinutes: number } | null {
  let closest: { destination: string; durationMinutes: number } | null = null

  for (const dest of destinations) {
    const duration = matrix[origin]?.[dest]?.durationMinutes ?? Infinity
    if (!closest || duration < closest.durationMinutes) {
      closest = { destination: dest, durationMinutes: duration }
    }
  }

  return closest
}

/**
 * Calculate if two activities can be scheduled with travel time between them
 * Considers the mandatory break period (12:00-13:00) and travel time
 */
export function canScheduleConsecutiveActivities(
  activity1EndTime: string, // e.g., "10:30"
  activity2StartTime: string, // e.g., "14:00"
  travelTimeMinutes: number,
  activity1Location: string,
  activity2Location: string
): { canSchedule: boolean; reason?: string } {
  const parseTime = (time: string) => {
    const [hours, minutes] = time.split(':').map(Number)
    return hours * 60 + minutes
  }

  const activity1EndMinutes = parseTime(activity1EndTime)
  const activity2StartMinutes = parseTime(activity2StartTime)

  // Check mandatory break period (12:00-13:00)
  const breakStart = 12 * 60 // 12:00
  const breakEnd = 13 * 60 // 13:00

  // If activity 1 ends before break and activity 2 starts after break
  if (activity1EndMinutes <= breakStart && activity2StartMinutes >= breakEnd) {
    // They have the break period between them, just need travel time
    const availableTime = activity2StartMinutes - activity1EndMinutes
    // Subtract break time from available time and check if travel fits
    const effectiveTime = availableTime - 60 // Remove the 1-hour break
    if (effectiveTime >= travelTimeMinutes) {
      return { canSchedule: true }
    }
    return {
      canSchedule: false,
      reason: `Onvoldoende tijd voor reizen (${travelTimeMinutes} min nodig, ${effectiveTime} min beschikbaar)`,
    }
  }

  // If both activities are before or after break
  const gapMinutes = activity2StartMinutes - activity1EndMinutes

  // Need at least travel time + 15 minutes buffer
  if (gapMinutes >= travelTimeMinutes + 15) {
    return { canSchedule: true }
  }

  return {
    canSchedule: false,
    reason: `Onvoldoende tijd voor reizen (${travelTimeMinutes} min nodig, ${gapMinutes} min beschikbaar)`,
  }
}

/**
 * Get time slots for a day, respecting the working hours (09:00-16:30)
 * and mandatory break (12:00-13:00)
 */
export function getAvailableTimeSlots(activityDuration: number): string[] {
  const slots: string[] = []
  const dayStart = 9 * 60 // 09:00
  const breakStart = 12 * 60 // 12:00
  const breakEnd = 13 * 60 // 13:00
  const dayEnd = 16 * 60 + 30 // 16:30

  // Morning slots
  let current = dayStart
  while (current + activityDuration <= breakStart) {
    const hours = Math.floor(current / 60)
    const minutes = current % 60
    slots.push(`${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`)
    current += 30 // 30-minute increments
  }

  // Afternoon slots
  current = breakEnd
  while (current + activityDuration <= dayEnd) {
    const hours = Math.floor(current / 60)
    const minutes = current % 60
    slots.push(`${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`)
    current += 30 // 30-minute increments
  }

  return slots
}

export default {
  getDistanceMatrix,
  getTravelTime,
  sortByTravelTime,
  findClosestDestination,
  canScheduleConsecutiveActivities,
  getAvailableTimeSlots,
}
