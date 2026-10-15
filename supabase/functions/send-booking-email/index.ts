import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const RESEND_API_KEY = 're_Zp2HdEtc_12uRbmJDy5qtARY3tUgsn1fX';
const STUDIO_EMAIL = 'ninelivesstudioau@gmail.com';
const STUDIO_NAME = 'Nine Lives Studio';
const STUDIO_ADDRESS = 'Unit 12/30 Willandra Dr, Epping VIC 3076';
const WHATSAPP_LINK = 'https://wa.me/61468704268';
const FROM_ADDRESS = 'Nine Lives Studio <bookings@ninelivesstudio.com.au>';
const CALENDAR_ID = 'ninelivesstudioau@gmail.com';

const SA_EMAIL = 'ninelives-calendar@nine-lives-studio.iam.gserviceaccount.com';
const SA_PRIVATE_KEY = `-----BEGIN PRIVATE KEY-----
MIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQDGFND0+i20v488
hNjpreoLoHRnaItr/Y5RkTWPYkzf2ZRA3UzWjWRdvQ0Ayef9XdRyD6JFp7fL4z1Z
TVqbrJnbTWw9pcA7kIF+fXnGjeE+DVvqHbTgVS1lpmJWE7b+Frq1DUQT8HPlXzei
bwX7xEENuzF4q5XNq+6zL6Vmfvh0BWqghEubHazT/Ef5tz6pQvkGC9sZRY9mceqm
9bf6OHpfkaIn3IuYk7J8aseyt2T6PGVGtyEI+zJWH6t2xt/5EJHlRefC1dKBBhRj
Z7BpR1C/CUUZsUDOtz8ABR/aYIs288bbL7SQMTVjVi0y5cCjBjXdGu7JTSH+3Cs1
dtFKUispAgMBAAECggEADyG+9r/35uNtX0uswGk7RGkdC1tGr1i+2wdTRqFVSxJ1
i2D8gjVp8elDyYgjE01sMcx08opF9arl4GES52qPlFu9RZZYcZRv+AhA2cSz7Mgb
ee6MB0kqfyXvRDEcXRvCZptdVIKdb+vOtbdyhxGugIyI0nWVK5GTWhftND/F3iL7
WLEC2XmD77IpJzwutdsrtv2kZTPTP8Wz/Rg+wvsIua/p/1X3XO/HMNkecD+fvZHT
zIo/QbmUDAaiaoXLTUOBiveznWNtvpZ3utYPMa/RUL/sWsuue64y6auIuWXaEWBb
nK6zF6oy+cuIBIAV9MfikCq467+sqV2Uk4xYiaIdwwKBgQDsWwc1qkOVdegMXLJ0
DtcW2Ojgk5NCigx12Rzp3wLkO9t8QlXnAEzKdSpEuRyo8z1Lm4Sf3Rm8ZzTGZRb9
cGHmTz4xnlwGcI2UaUydXY1aa5TCP4tUdD4Wx+RzwqxZBpezRvUh50KkCOeB0PEw
DyXzY/LmOIRFRp2p1EhT9FXk/wKBgQDWi2vGYLaifbM9grgK8+lCYDNl9jRcX/2q
3NErAR2435gzLbPpWUx/vCwRsgo0xO2yLmdPcgtZx2hal2qBdDaRR3n9n197bQl/
k/OmHmpFP0VPP0nUjsyTocWvfxeM3M+wojKooPCuwV0dW47waKALPxRkyU7PoKI3
/xX+A7Qn1wKBgQDn1jIwNZ6tUEYZOiPhK11Xj9R91MOxlO+7+QcfcBzJ+tzD+d2B
BQ5N2LdpSZoPLuiE7TseBCZmY2Wk5Suz1TRyUHBVA1yJBIYbeV4pTcaFVtlH4ESu
xobQmapA0kdz27+ZnpR8ePcpJ4LOF0E9Pt6e6v8rS2yS9z1XhF6d2yEVyQKBgAq2
8c35fIWG85Gp2pkpb0fSWB7Kefj3DksfNg8Iwjw+ZnJ/4NFRlWF3u1ey5ZGXGCvi
52PvVSPJsqt7jmUisar1v+DrubAHVQcbE3sDX9lPfJ2lkoFcFFl3JdFK7pkpWfH/
V7pWN07y9zyFGxFkmEGXh+Q0rYvvAMr9IVMLSk8HAoGAAZ35Jly+fh7BdfooM6Kx
bQ90Wot8f+L+Vqrx2rmV7o3zUU910RtrgRggL13/5vmxPzt0tRW1LWVBWa1ljJmP
cFmuLAuDIYGx6zzNC/xyF8kzA4sHm8AmJ6bb9qXV0IkNC+NqkvmQahumxSmm7YjG
qjtYa9R4M6rodevmG592yqs=
-----END PRIVATE KEY-----`;

function base64url(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  const b64 = btoa(String.fromCharCode(...bytes));
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

async function getGoogleAccessToken(): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: 'RS256', typ: 'JWT' };
  const payload = { iss: SA_EMAIL, scope: 'https://www.googleapis.com/auth/calendar', aud: 'https://oauth2.googleapis.com/token', exp: now + 3600, iat: now };
  const enc = new TextEncoder();
  const h = base64url(enc.encode(JSON.stringify(header)).buffer);
  const p = base64url(enc.encode(JSON.stringify(payload)).buffer);
  const sigInput = enc.encode(`${h}.${p}`);
  const pemBody = SA_PRIVATE_KEY.replace(/-----BEGIN PRIVATE KEY-----/, '').replace(/-----END PRIVATE KEY-----/, '').replace(/\n/g, '').trim();
  const keyBuf = Uint8Array.from(atob(pemBody), c => c.charCodeAt(0));
  const cryptoKey = await crypto.subtle.importKey('pkcs8', keyBuf.buffer, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const sig = base64url(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', cryptoKey, sigInput));
  const jwt = `${h}.${p}.${sig}`;
  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${jwt}`,
  });
  const tokenData = await tokenRes.json();
  if (!tokenRes.ok) throw new Error('Token error: ' + JSON.stringify(tokenData));
  return tokenData.access_token;
}

async function addToGoogleCalendar(booking: Record<string, unknown>, spaceName: string) {
  const token = await getGoogleAccessToken();
  const [sh] = (booking.start_time as string).split(':').map(Number);
  const [eh] = (booking.end_time as string).split(':').map(Number);
  const fmt = new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' });

  // NOTE: No 'attendees' field — service accounts cannot invite without Domain-Wide Delegation
  const event = {
    summary: `📷 ${spaceName} — ${booking.client_name}`,
    location: STUDIO_ADDRESS,
    description: [
      `👤 Client: ${booking.client_name}`,
      `📧 Email: ${booking.client_email}`,
      `📞 Phone: ${booking.client_phone || 'N/A'}`,
      `🎬 Shoot Type: ${booking.shoot_type || 'Not specified'}`,
      `🔢 Ref: ${booking.reference_code}`,
      `💰 Total: ${fmt.format(Number(booking.total_price))} excl. GST`,
      ``,
      `📍 ${STUDIO_ADDRESS}`,
    ].join('\n'),
    start: { dateTime: `${booking.booking_date}T${String(sh).padStart(2,'0')}:00:00+10:00`, timeZone: 'Australia/Melbourne' },
    end:   { dateTime: `${booking.booking_date}T${String(eh).padStart(2,'0')}:00:00+10:00`, timeZone: 'Australia/Melbourne' },
    colorId: '6',
  };

  const res = await fetch(`https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(CALENDAR_ID)}/events`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(event),
  });
  const data = await res.json();
  if (!res.ok) throw new Error('Calendar error: ' + JSON.stringify(data));
  return data;
}

function formatCurrency(n: number) { return new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' }).format(n); }
function formatTimeStr(t: string) {
  if (!t) return '';
  const [h] = t.split(':').map(Number);
  const ampm = h < 12 ? 'AM' : 'PM';
  const hr = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${hr}:00 ${ampm}`;
}
function formatDate(d: string) { return new Date(d + 'T00:00:00').toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); }

async function sendEmail(to: string, subject: string, html: string) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: FROM_ADDRESS, to: [to], subject, html }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(JSON.stringify(data));
  return data;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, Authorization' } });
  }
  try {
    const booking = await req.json();
    const { reference_code, client_name, client_email, booking_date, start_time, end_time, duration_hours,
      space_name, base_price, surcharge_weekend, surcharge_afterhours, surcharge_holiday,
      addon_backdrop, addon_backdrop_price, addon_gear_requested, addon_gear_notes,
      addon_styling_requested, addon_styling_notes, total_price, shoot_type } = booking;

    const clientHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
      body{font-family:'Helvetica Neue',Arial,sans-serif;background:#F0EDE6;margin:0;padding:0}
      .wrap{max-width:600px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden}
      .header{background:#0e1411;padding:40px}.header h1{color:#f3f1e8;font-size:26px;font-weight:500;margin:8px 0 0}
      .header p{color:rgba(243,241,232,0.6);font-size:14px;margin:6px 0 0}.body{padding:36px}
      .ref{background:#F0EDE6;border-radius:10px;padding:16px 20px;margin-bottom:24px;font-size:13px;color:#5a6159}
      .ref strong{font-size:22px;color:#0e1411;display:block;margin-top:4px;letter-spacing:0.1em}
      .section{margin-bottom:24px}.section h3{font-size:11px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:#5a6159;margin-bottom:10px}
      .row{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #e8e5de;font-size:14px}
      .row:last-child{border-bottom:none}.row span:last-child{font-weight:500}
      .total-row{display:flex;justify-content:space-between;padding:14px 0 0;margin-top:8px;border-top:2px solid #0e1411;font-size:18px;font-weight:500}
      .total-row span:last-child{color:#D85A30}.gst{font-size:12px;color:#5a6159;font-style:italic;margin-top:4px}
      .rules{background:#FEF3C7;border-radius:10px;padding:20px;margin-bottom:24px}
      .rules h3{font-size:13px;font-weight:600;color:#92400E;margin-bottom:10px}
      .rules ul{margin:0;padding-left:18px;font-size:13px;color:#92400E;line-height:1.8}
      .cta{text-align:center;margin:28px 0}.cta a{background:#D85A30;color:#fff;padding:14px 32px;border-radius:100px;text-decoration:none;font-weight:500;font-size:15px}
      .footer{background:#F0EDE6;padding:24px 36px;font-size:12px;color:#5a6159;text-align:center}.footer a{color:#D85A30}
    </style></head><body>
    <div style="padding:24px;background:#F0EDE6"><div class="wrap">
      <div class="header"><div style="font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:rgba(243,241,232,0.5)">Nine Lives Studio · Epping, Melbourne</div>
        <h1>You're booked! 🎉</h1><p>Your session is confirmed. See you at the studio.</p></div>
      <div class="body">
        <div class="ref">Booking Reference<strong>${reference_code}</strong></div>
        <div class="section"><h3>Booking Details</h3>
          <div class="row"><span>Space</span><span>${space_name}</span></div>
          <div class="row"><span>Date</span><span>${formatDate(booking_date)}</span></div>
          <div class="row"><span>Time</span><span>${formatTimeStr(start_time)} – ${formatTimeStr(end_time)}</span></div>
          <div class="row"><span>Duration</span><span>${duration_hours} hours</span></div>
          ${shoot_type ? `<div class="row"><span>Shoot Type</span><span>${shoot_type}</span></div>` : ''}
        </div>
        <div class="section"><h3>Pricing</h3>
          <div class="row"><span>Base price (${duration_hours}h)</span><span>${formatCurrency(base_price)}</span></div>
          ${addon_backdrop ? `<div class="row"><span>Coloured Backdrop ×${duration_hours}h</span><span>${formatCurrency(addon_backdrop_price)}</span></div>` : ''}
          ${(surcharge_weekend||0)>0 ? `<div class="row"><span>Weekend surcharge</span><span>${formatCurrency(surcharge_weekend)}</span></div>` : ''}
          ${(surcharge_afterhours||0)>0 ? `<div class="row"><span>After-hours surcharge</span><span>${formatCurrency(surcharge_afterhours)}</span></div>` : ''}
          ${(surcharge_holiday||0)>0 ? `<div class="row"><span>Public holiday surcharge</span><span>${formatCurrency(surcharge_holiday)}</span></div>` : ''}
          <div class="total-row"><span>Total</span><span>${formatCurrency(total_price)}</span></div>
          <p class="gst">All prices exclude GST</p></div>
        ${(addon_gear_requested||addon_styling_requested) ? `<div class="section"><h3>Add-on Requests (we'll follow up)</h3>
          ${addon_gear_requested ? `<div class="row"><span>Gear Rentals</span><span>${addon_gear_notes||'Requested'}</span></div>` : ''}
          ${addon_styling_requested ? `<div class="row"><span>Styling / Catering</span><span>${addon_styling_notes||'Requested'}</span></div>` : ''}
        </div>` : ''}
        <div class="rules"><h3>📋 Studio Rules</h3><ul>
          <li>Please keep the cyclorama clean. Damage: $50/metre.</li>
          <li>Remove shoes at reception or ensure completely clean soles.</li>
          <li>Smoking, illegal substances, and unapproved animals are prohibited.</li>
        </ul></div>
        <div class="cta"><a href="${WHATSAPP_LINK}">Message us on WhatsApp</a></div>
        <div style="font-size:13px;color:#5a6159;text-align:center"><strong>${STUDIO_NAME}</strong><br>${STUDIO_ADDRESS}<br>
          <a href="mailto:${STUDIO_EMAIL}" style="color:#D85A30">${STUDIO_EMAIL}</a></div>
      </div>
      <div class="footer">© 2026 Nine Lives Studio · <a href="${WHATSAPP_LINK}">WhatsApp</a></div>
    </div></div></body></html>`;

    const adminHtml = `<!DOCTYPE html><html><body style="font-family:Arial,sans-serif;padding:24px;max-width:600px;margin:0 auto">
      <h2 style="color:#D85A30">🆕 New Booking — ${space_name}</h2>
      <p><strong>Reference:</strong> ${reference_code}</p>
      <p><strong>Client:</strong> ${client_name} &lt;${client_email}&gt;</p>
      <p><strong>Date:</strong> ${formatDate(booking_date)}</p>
      <p><strong>Time:</strong> ${formatTimeStr(start_time)} – ${formatTimeStr(end_time)} (${duration_hours}h)</p>
      <p><strong>Shoot Type:</strong> ${shoot_type||'Not specified'}</p>
      <p><strong>Total:</strong> ${formatCurrency(total_price)} excl. GST</p>
      ${addon_gear_requested ? `<p><strong>Gear:</strong> ${addon_gear_notes||'Yes'}</p>` : ''}
      ${addon_styling_requested ? `<p><strong>Styling/Catering:</strong> ${addon_styling_notes||'Yes'}</p>` : ''}
      <hr><p style="color:#888;font-size:12px">Nine Lives Studio Booking System</p>
    </body></html>`;

    const errors: string[] = [];
    if (client_email) {
      try { await sendEmail(client_email, `Your booking at Nine Lives Studio is confirmed — ${reference_code}`, clientHtml); }
      catch(e) { errors.push('client_email: '+String(e)); console.error(e); }
    }
    try { await sendEmail(STUDIO_EMAIL, `New booking: ${space_name} — ${booking_date} — ${client_name}`, adminHtml); }
    catch(e) { errors.push('admin_email: '+String(e)); console.error(e); }
    try { await addToGoogleCalendar(booking, space_name); }
    catch(e) { errors.push('calendar: '+String(e)); console.error('Calendar:', e); }

    return new Response(JSON.stringify({ success: true, errors }), {
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
    });
  } catch(err) {
    console.error('Fatal:', err);
    return new Response(JSON.stringify({ error: String(err) }), { status: 500, headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' } });
  }
});
