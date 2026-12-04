import { studioOptions, findStudio } from './studioOptions.js';
export const calendarSpaces = studioOptions.map((s, i) => ({ id: `calendar-${s.id}`, slug: s.id, name: s.name, color_hex: ['#6e7b4d','#365943','#d27055','#857054','#526479'][i], enquiry_only: true }));
export function affectedBy(slugs, target) {
  return slugs.includes('all') || slugs.includes(target) ||
    (slugs.includes('full-studio') && target !== 'upstairs') ||
    (target === 'full-studio' && slugs.some(s => s !== 'upstairs'));
}
export async function googleBookings(year, month, spaces) {
  const response = await fetch(`/api/calendar?month=${year}-${String(month).padStart(2,'0')}`, { cache: 'no-store' });
  if (!response.ok) throw new Error('Google Calendar unavailable');
  const data = await response.json();
  if (!Array.isArray(data.slots)) throw new Error('Invalid calendar response');
  return data.slots.flatMap((slot, index) => studioOptions.flatMap(option => {
    const space = findStudio(option, spaces);
    if (!space || !affectedBy(slot.spaces, option.id)) return [];
    return [{ id: `calendar-${index}-${option.id}`, space_id: space.id, booking_date: slot.date, start_time: slot.start, end_time: slot.end, is_admin_block: true, source: 'google-calendar' }];
  }));
}
