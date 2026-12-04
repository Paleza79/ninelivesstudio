import { supportPolicy, lightingPolicy, attendantEstimate } from './studioSupport.js';
export const packages = [
  { id: 'mini', name: 'Pocket & Mini Session', price: 300, image: 'portrait', details: '30 minutes · Unlimited photos', description: 'A little time. A fresh perspective. Portraits with Fotografa AU at Ninelives Studio.' },
  { id: 'lifestyle', name: 'Lifestyle Studio Hire & Branding', price: 500, image: 'lifestyle', details: '1 hour · Studio hire · Unlimited photos', description: 'Space to create your next chapter, with photography by Fotografa AU.' },
  { id: 'branding', name: 'Branding Session Package', price: 650, image: 'branding', details: '1 hour · Standard photo retouch · One 1–3 minute video reel', description: 'Bring your brand to life with unlimited photos by Fotografa AU and a video reel with SGPhoto.' },
];
export const services = {
  studio: 'Full Studio Hire', cyclorama: 'White Cyclorama', chroma: 'Green Screen / Chroma Key',
  lighting: 'Studio Hire with Lighting Options', photography: 'Photo Sessions with Fotografa AU',
  passport: 'Passport Photos', upstairs: 'Upstairs Space Hire', workshop: 'Workshop Space Hire',
};
export function buildBookingMessage(data) {
  const photo = data.service === 'photography';
  const passport = data.service === 'passport';
  const selected = packages.find(p => p.id === data.package);
  const lines = ['Hi Ninelives Studio, I would like to enquire about a booking.', '', `Service: ${services[data.service]}`, `Name: ${data.name.trim()}`, `Preferred date: ${data.date}`, `Preferred time: ${data.time || 'Flexible'}`];
  if (photo && selected) lines.push(`Package: ${selected.name} — AUD ${selected.price} + GST`);
  if (photo) lines.push(`Brand / session idea: ${data.idea.trim()}`);
  if (passport) lines.push('Price: AUD 50 per person + GST (digital photos only; printing not included)', `People: ${data.people}`, `Passport country: ${data.country.trim()}`);
  if (!photo && !passport) lines.push(`Duration: ${data.hours} hours`, `Group size: ${data.people}`, `Lighting: ${data.lighting}`, `Planned use: ${data.idea.trim()}`);
  lines.push('Opening hours: Monday–Sunday, 7 AM–11 PM (Melbourne time).', 'One AUD 35 + GST surcharge per booking applies on weekends or outside 9 AM–6 PM. Charged once even when both apply.');
  if (!photo && !passport) lines.push('I understand lighting is not included in studio hire. Please confirm any lighting costs separately.');
  if (!photo && !passport) {
    lines.push(`Public liability insurance: ${data.publicLiability === 'yes' ? 'Yes' : data.publicLiability === 'no' ? 'No' : 'Please help me check'}`, supportPolicy, lightingPolicy);
    if (data.publicLiability === 'no') lines.push(`Required studio attendant: AUD ${attendantEstimate(data.hours)} + GST for ${Math.max(2, Number(data.hours))} hours. Please confirm availability.`);
  }
  if (data.notes.trim()) lines.push(`Additional details: ${data.notes.trim()}`);
  lines.push('', 'Please confirm availability, the final price and the next steps to secure my booking.');
  return lines.join('\n');
}
export const bookingUrl = data => `https://wa.me/61468704268?text=${encodeURIComponent(buildBookingMessage(data))}`;
