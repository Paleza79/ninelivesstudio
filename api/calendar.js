import { readCalendarMonth, TIME_ZONE } from '../server/calendar.js';
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return res.status(405).json({ error: 'Method not allowed' }); }
  const month = req.query?.month;
  if (typeof month !== 'string' || !/^20\d{2}-(0[1-9]|1[0-2])$/.test(month)) return res.status(400).json({ error: 'Valid month required' });
  try {
    const slots = await readCalendarMonth(month);
    return res.status(200).json({ slots, timeZone: TIME_ZONE, checkedAt: new Date().toISOString() });
  } catch {
    return res.status(503).json({ error: 'Availability cannot be confirmed. Please contact our team.' });
  }
}
