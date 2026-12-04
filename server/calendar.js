import { createSign } from 'node:crypto';
export const TIME_ZONE = 'Australia/Melbourne';
const formatter = new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
export function localParts(value) {
  const p = Object.fromEntries(formatter.formatToParts(new Date(value)).map(x => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}:${p.second}` };
}
export function nextDate(date) { return new Date(Date.parse(`${date}T12:00:00Z`) + 86400000).toISOString().slice(0, 10); }
export function spacesForTitle(title = '') {
  const t = title.toLowerCase();
  const result = [];
  if (/cyclorama|white[ -]cyclorama|studio\s*0?1\b/.test(t)) result.push('cyclorama');
  if (/green|chroma|studio\s*0?2\b/.test(t)) result.push('green-studio');
  if (/paper|backdrop|studio\s*0?3\b/.test(t)) result.push('backdrop-paper');
  if (/full[ -]studio|studio\s*0?4\b/.test(t)) result.push('full-studio');
  if (/upstairs|studio\s*0?5\b/.test(t)) result.push('upstairs');
  return result.length ? result : ['all'];
}
export function blocksSpace(slugs, target) {
  return slugs.includes('all') || slugs.includes(target) ||
    (slugs.includes('full-studio') && target !== 'upstairs') ||
    (target === 'full-studio' && slugs.some(s => s !== 'upstairs'));
}
export function privateEventsToSlots(events, month) {
  const slots = [];
  for (const event of events) {
    if (event.status === 'cancelled' || event.transparency === 'transparent') continue;
    const start = event.start?.date ? { date: event.start.date, time: '00:00:00' } : localParts(event.start?.dateTime);
    const end = event.end?.date ? { date: event.end.date, time: '00:00:00' } : localParts(event.end?.dateTime);
    const monthStart = `${month}-01`;
    // Google can return long-running events spanning many months. Only iterate this month.
    let day = start.date < monthStart ? monthStart : start.date;
    for (; day.startsWith(month) && day <= end.date; day = nextDate(day)) {
      const startTime = day === start.date ? start.time : '00:00:00';
      const endTime = day === end.date ? end.time : '24:00:00';
      if (endTime <= startTime) continue;
      slots.push({ date: day, start: startTime, end: endTime, spaces: spacesForTitle(event.summary) });
    }
  }
  return slots;
}
export async function readCalendarMonth(month, env = process.env, fetcher = fetch) {
  const email = env.GOOGLE_CALENDAR_CLIENT_EMAIL;
  const key = env.GOOGLE_CALENDAR_PRIVATE_KEY?.replace(/\\n/g, '\n');
  const calendarId = env.GOOGLE_CALENDAR_ID || 'ninelivesstudioau@gmail.com';
  if (!email || !key) throw new Error('Calendar not configured');
  const now = Math.floor(Date.now() / 1000);
  const encode = x => Buffer.from(JSON.stringify(x)).toString('base64url');
  const input = `${encode({ alg: 'RS256', typ: 'JWT' })}.${encode({ iss: email, scope: 'https://www.googleapis.com/auth/calendar.readonly', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 })}`;
  const signer = createSign('RSA-SHA256'); signer.update(input); signer.end();
  const assertion = `${input}.${signer.sign(key, 'base64url')}`;
  const tokenResponse = await fetcher('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }), signal: AbortSignal.timeout(8000) });
  if (!tokenResponse.ok) throw new Error('Calendar authentication unavailable');
  const { access_token } = await tokenResponse.json();
  const [year, m] = month.split('-').map(Number);
  // Query a padded UTC range, then project onto Melbourne dates (including DST).
  const min = new Date(Date.UTC(year, m - 1, 0)).toISOString();
  const max = new Date(Date.UTC(year, m, 2)).toISOString();
  const events = [];
  let pageToken;
  do {
    const url = new URL(`https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events`);
    Object.entries({ timeMin: min, timeMax: max, singleEvents: 'true', timeZone: TIME_ZONE, maxResults: '2500', fields: 'nextPageToken,items(summary,status,transparency,start,end)' }).forEach(([k,v]) => url.searchParams.set(k,v));
    if (pageToken) url.searchParams.set('pageToken', pageToken);
    const response = await fetcher(url, { headers: { Authorization: `Bearer ${access_token}` }, signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error('Calendar unavailable');
    const data = await response.json();
    if (!Array.isArray(data.items)) throw new Error('Invalid calendar response');
    events.push(...data.items); pageToken = data.nextPageToken;
    if (events.length > 10000) throw new Error('Calendar result too large');
  } while (pageToken);
  return privateEventsToSlots(events, month);
}
