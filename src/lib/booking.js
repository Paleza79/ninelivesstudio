/**
 * Business logic: pricing, surcharges, conflict detection, availability
 */

// ─── VIC Public Holidays (approximate — update annually) ────────────────────
const VIC_HOLIDAYS_2025 = [
  '2025-01-01','2025-01-27','2025-03-10','2025-04-18',
  '2025-04-19','2025-04-21','2025-04-25','2025-06-09',
  '2025-09-26','2025-11-04','2025-12-25','2025-12-26',
];
const VIC_HOLIDAYS_2026 = [
  '2026-01-01','2026-01-26','2026-03-09','2026-04-03',
  '2026-04-04','2026-04-06','2026-04-25','2026-06-08',
  '2026-09-25','2026-11-03','2026-12-25','2026-12-28',
];
export const VIC_HOLIDAYS = [...VIC_HOLIDAYS_2025, ...VIC_HOLIDAYS_2026];

// ─── Space slugs that Full Studio blocks ────────────────────────────────────
export const FULL_STUDIO_BLOCKS = ['studio-hire', 'cyclorama'];

// ─── Price calculation ───────────────────────────────────────────────────────
export function calculatePrice(space, durationHours) {
  if (durationHours === 2) return space.price_2h;
  if (durationHours === 4) return space.price_4h;
  if (durationHours === 8) return space.price_8h;
  // Custom: closest bracket + extra hours
  if (durationHours < 2) return space.price_2h;
  if (durationHours < 4) return space.price_2h + (durationHours - 2) * space.price_extra_hr;
  if (durationHours < 8) return space.price_4h + (durationHours - 4) * space.price_extra_hr;
  return space.price_8h + (durationHours - 8) * space.price_extra_hr;
}

// ─── Surcharge calculation ───────────────────────────────────────────────────
export function calculateSurcharges(dateStr, startHour, endHour) {
  // The selected date/time is the studio's Melbourne local date/time.
  const dayOfWeek = new Date(dateStr + 'T00:00:00Z').getUTCDay();
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
  const isAfterHours = startHour < 9 || endHour > 18;
  return {
    weekend: isWeekend ? 35 : 0,
    afterhours: !isWeekend && isAfterHours ? 35 : 0,
    holiday: 0,
    total: isWeekend || isAfterHours ? 35 : 0,
  };
}

// ─── Backdrop pricing ────────────────────────────────────────────────────────
export function calculateBackdropPrice(durationHours) {
  return 80 * durationHours;
}

// ─── Operating hours check ───────────────────────────────────────────────────
export function isWithinOperatingHours(startHour, endHour) {
  return Number.isFinite(startHour) && Number.isFinite(endHour) && startHour >= 7 && endHour <= 23 && endHour > startHour;
}

// ─── Generate reference code ─────────────────────────────────────────────────
export function generateReferenceCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

// ─── Get spaces blocked by a given space ─────────────────────────────────────
export function getDerivedBlocks(space, allSpaces) {
  if (space.slug === 'full-studio') {
    return allSpaces.filter(s => FULL_STUDIO_BLOCKS.includes(s.slug)).map(s => s.id);
  }
  return [];
}

// ─── Time overlap check ──────────────────────────────────────────────────────
export function timesOverlap(aStart, aEnd, bStart, bEnd) {
  // Times as "HH:MM" strings
  return aStart < bEnd && aEnd > bStart;
}

// ─── Format helpers ──────────────────────────────────────────────────────────
export function formatTime(hour) {
  if (hour === 12) return '12:00 PM';
  if (hour === 0) return '12:00 AM';
  return hour < 12 ? `${hour}:00 AM` : `${hour - 12}:00 PM`;
}

export function formatTimeStr(timeStr) {
  // "HH:MM:SS" → "H:MM AM/PM"
  if (!timeStr) return '';
  const [h, m] = timeStr.split(':').map(Number);
  const ampm = h < 12 ? 'AM' : 'PM';
  const hr = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${hr}:${m.toString().padStart(2,'0')} ${ampm}`;
}

export function formatDate(dateStr) {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' }).format(amount);
}

export const SHOOT_TYPES = [
  'E-commerce',
  'Branding',
  'Social content',
  'Video production',
  'Podcast / Streaming',
  'Newborn photography',
  'Event',
  'Other',
];

export const BACKDROP_COLOURS = [
  { id: 'white', label: 'White', hex: '#FFFFFF' },
  { id: 'black', label: 'Black', hex: '#1a1a1a' },
  { id: 'sage', label: 'Sage Green', hex: '#8FAF8B' },
  { id: 'dusty-pink', label: 'Dusty Pink', hex: '#D4A5A5' },
  { id: 'slate-blue', label: 'Slate Blue', hex: '#7A9BB5' },
  { id: 'warm-grey', label: 'Warm Grey', hex: '#B8B0A8' },
];
