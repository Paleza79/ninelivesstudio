/**
 * Availability helpers — query Supabase for booked/blocked slots
 */
import { supabase } from './supabase';
import { FULL_STUDIO_BLOCKS } from './booking';
import { calendarSpaces, googleBookings } from './calendarClient.js';
import { studioOptions, findStudio } from './studioOptions.js';
const databaseConfigured = !!(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY);
export async function getAvailabilitySpaces() {
  const spaces = databaseConfigured ? await getSpaces() : [];
  return studioOptions.map(option => findStudio(option, spaces) || calendarSpaces.find(s => s.slug === option.id));
}

/**
 * Returns all active bookings for a given month (for the month calendar)
 */
async function getDatabaseMonthBookings(year, month) {
  const startDate = `${year}-${String(month).padStart(2,'0')}-01`;
  const endDate = `${year}-${String(month).padStart(2,'0')}-${new Date(year, month, 0).getDate()}`;

  const { data, error } = await supabase
    .from('bookings')
    .select('id, space_id, booking_date, start_time, end_time, is_admin_block')
    .gte('booking_date', startDate)
    .lte('booking_date', endDate)
    .neq('status', 'cancelled');

  if (error) throw error;
  return data || [];
}

/**
 * Returns all active bookings for a specific date
 */
async function getDatabaseDayBookings(dateStr) {
  const { data, error } = await supabase
    .from('bookings')
    .select('id, space_id, booking_date, start_time, end_time, is_admin_block, booking_type')
    .eq('booking_date', dateStr)
    .neq('status', 'cancelled');

  if (error) throw error;
  return data || [];
}

/**
 * Returns all spaces
 */
export async function getSpaces() {
  const { data, error } = await supabase
    .from('spaces')
    .select('*')
    .order('sort_order');
  if (error) throw error;
  return data || [];
}

/**
 * Check if a specific slot is available for a space
 * Returns { available: bool, conflicts: [] }
 */
export async function checkSlotAvailability(spaceId, spaceSlug, dateStr, startTime, endTime, spaces) {
  // Build list of space IDs to check
  const spaceIdsToCheck = [spaceId];
  
  // If booking Full Studio, also check studio-hire and cyclorama
  if (spaceSlug === 'full-studio') {
    const blocked = spaces.filter(s => FULL_STUDIO_BLOCKS.includes(s.slug)).map(s => s.id);
    spaceIdsToCheck.push(...blocked);
  }
  
  // Also check if Full Studio is booked (which would block this space)
  const fullStudio = spaces.find(s => s.slug === 'full-studio');
  const isBlockedByFullStudio = FULL_STUDIO_BLOCKS.includes(spaceSlug);
  if (isBlockedByFullStudio && fullStudio) {
    spaceIdsToCheck.push(fullStudio.id);
  }

  const { data, error } = await supabase
    .from('bookings')
    .select('id, space_id, start_time, end_time')
    .in('space_id', spaceIdsToCheck)
    .eq('booking_date', dateStr)
    .neq('status', 'cancelled');

  if (error) throw error;

  const [year, month] = dateStr.split('-').map(Number);
  const calendar = (await googleBookings(year, month, spaces)).filter(b => b.booking_date === dateStr && spaceIdsToCheck.includes(b.space_id));
  const conflicts = [...(data || []), ...calendar].filter(b => {
    const bStart = b.start_time.slice(0,5);
    const bEnd = b.end_time.slice(0,5);
    return startTime < bEnd && endTime > bStart;
  });

  return { available: conflicts.length === 0, conflicts };
}

/**
 * Get availability slots for a specific space on a specific date
 * Returns array of { hour, available } for hours 8–20
 */
export async function getSpaceDayAvailability(spaceId, spaceSlug, dateStr, spaces) {
  const bookings = await getDayBookings(dateStr);
  
  // Collect all space IDs to cross-check
  const fullStudio = spaces.find(s => s.slug === 'full-studio');
  const isBlockedByFullStudio = FULL_STUDIO_BLOCKS.includes(spaceSlug);
  
  const relevantSpaceIds = [spaceId];
  if (isBlockedByFullStudio && fullStudio) relevantSpaceIds.push(fullStudio.id);
  
  const relevant = bookings.filter(b => relevantSpaceIds.includes(b.space_id));
  
  return relevant.map(b => ({
    startTime: b.start_time.slice(0,5),
    endTime: b.end_time.slice(0,5),
    isBlock: b.is_admin_block,
  }));
}

export async function getMonthBookings(year, month) {
  const spaces = await getAvailabilitySpaces();
  const [google, database] = await Promise.all([
    googleBookings(year, month, spaces),
    databaseConfigured ? getDatabaseMonthBookings(year, month) : Promise.resolve([]),
  ]);
  return [...database, ...google];
}
export async function getDayBookings(dateStr) {
  const [year, month] = dateStr.split('-').map(Number);
  return (await getMonthBookings(year, month)).filter(b => b.booking_date === dateStr);
}
