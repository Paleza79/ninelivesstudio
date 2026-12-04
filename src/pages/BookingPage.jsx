import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { calculatePrice, calculateSurcharges, calculateBackdropPrice, generateReferenceCode, isWithinOperatingHours, formatTime, formatDate, formatCurrency, SHOOT_TYPES, BACKDROP_COLOURS } from '../lib/booking';
import { getSpaces, checkSlotAvailability } from '../lib/availability';
import StripePaymentForm from '../components/StripePaymentForm';
import '../booking.css';
import { lightingOptions, supportPolicy, lightingPolicy, attendantEstimate } from '../lib/studioSupport';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;

const STEPS = ['Space','Date & Time','Add-ons','Your Details','Review & Pay'];

// ── Step 1: Choose Space ─────────────────────────────────────────────────────
function Step1({ spaces, selected, onSelect }) {
  return (
    <div>
      <h2 className="bs-h2" style={{marginBottom:8}}>Choose your space</h2>
      <p className="bs-body" style={{marginBottom:32}}>Select the studio that fits your creative vision.</p>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))',gap:16}}>
        {spaces.map(s => (
          <div key={s.id} className={`bs-card${selected?.id===s.id?' selected':''}`}
            style={{cursor:'pointer'}} onClick={()=>onSelect(s)}>
            <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:12}}>
              <div className="space-dot" style={{background:s.color_hex}} />
              <span style={{fontWeight:500,fontSize:16}}>{s.name}</span>
            </div>
            <p className="bs-small" style={{marginBottom:16,lineHeight:1.6}}>{s.description}</p>
            <div style={{fontWeight:500,color:'var(--terracotta)'}}>from {formatCurrency(s.price_2h)} for 2h</div>
            <p className="bs-gst-note">excl. GST</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Step 2: Date & Time ──────────────────────────────────────────────────────
function Step2({ space, spaces, date, setDate, startHour, setStartHour, duration, setDuration, pricing, setPricing, onDayClosed, onSlotChecked }) {
  const today = new Date(); today.setHours(0,0,0,0);
  const [conflict, setConflict] = useState(false);
  const [checking, setChecking] = useState(false);
  const [dayClosed, setDayClosed] = useState(false);
  const HOURS = Array.from({length:16},(_,i)=>7+i);
  const DURATIONS = [2,4,8];

  // Check if the entire day is blocked (full-day close) when date changes
  useEffect(() => {
    if (!date) { setDayClosed(false); onDayClosed?.(false); return; }
    // Check a wide slot (07:00–23:00) — if it conflicts, the day is closed
    checkSlotAvailability(space.id, space.slug, date, '07:00', '23:00', spaces)
      .then(r => {
        const closed = !r.available && r.conflicts?.some(c => c.start_time.slice(0,5) <= '07:00' && c.end_time.slice(0,5) >= '23:00');
        setDayClosed(closed);
        onDayClosed?.(closed);
      }).catch(() => { setDayClosed(true); onDayClosed?.(true); });
  }, [date, space.id]);

  useEffect(() => {
    onSlotChecked(false);
    let active = true;
    if (!date || startHour === null) return;
    const endHour = startHour + duration;
    const surcharges = calculateSurcharges(date, startHour, endHour);
    const base = calculatePrice(space, duration);
    setPricing({ base, surcharges, endHour });
    setChecking(true);
    const start = `${String(startHour).padStart(2,'0')}:00`;
    const end = `${String(endHour).padStart(2,'0')}:00`;
    checkSlotAvailability(space.id, space.slug, date, start, end, spaces)
      .then(r => { if (active) { setConflict(!r.available); onSlotChecked(r.available); } })
      .catch(() => { if (active) { setConflict(true); onSlotChecked(false); } })
      .finally(() => { if (active) setChecking(false); });
    return () => { active = false; };
  }, [date, startHour, duration]);

  return (
    <div>
      <h2 className="bs-h2" style={{marginBottom:8}}>Date & Time</h2>
      <p className="bs-body" style={{marginBottom:32}}>Pick your session date and time for <strong>{space.name}</strong>. Open daily, 7 AM–11 PM, Melbourne time. One AUD 35 + GST surcharge per booking applies on weekends or outside 9 AM–6 PM; never both.</p>
      <div className="bs-field" style={{marginBottom:20}}>
        <label className="bs-label-field">Date</label>
        <input type="date" className="bs-input"
          min={today.toISOString().slice(0,10)}
          value={date||''}
          onChange={e=>{setDate(e.target.value); setStartHour(null); setPricing(null);}} />
      </div>

      {/* ── Day Closed banner ─────────────────────────────────────────── */}
      {dayClosed && date && (
        <div style={{
          background:'#FEF2F2', border:'1.5px solid #FECACA', borderRadius:'var(--radius-md)',
          padding:'16px 20px', marginBottom:20, display:'flex', alignItems:'center', gap:12,
        }}>
          <span style={{fontSize:24}}>🚫</span>
          <div>
            <div style={{fontWeight:600, fontSize:14, color:'#991B1B', marginBottom:2}}>Studio Closed on this date</div>
            <div style={{fontSize:13, color:'#B91C1C'}}>The studio is not available on the selected date. Please choose a different day.</div>
          </div>
        </div>
      )}

      {!dayClosed && (
        <>
          <div className="bs-field" style={{marginBottom:20}}>
            <label className="bs-label-field">Start Time</label>
            <select className="bs-select" value={startHour??''} onChange={e=>setStartHour(Number(e.target.value))}>
              <option value="">Select start time</option>
              {HOURS.filter(h => isWithinOperatingHours(h, h + duration)).map(h=><option key={h} value={h}>{formatTime(h)}</option>)}
            </select>
          </div>
          <div className="bs-field" style={{marginBottom:20}}>
            <label className="bs-label-field">Duration</label>
            <div style={{display:'flex',gap:12,flexWrap:'wrap'}}>
              {DURATIONS.map(d=>(
                <button key={d} onClick={()=>setDuration(d)}
                  className={duration===d?'btn-primary':'btn-secondary'}
                  style={{padding:'10px 24px'}}>
                  {d}h — {formatCurrency(calculatePrice(space,d))}
                </button>
              ))}
            </div>
            <p className="bs-gst-note" style={{marginTop:6}}>All prices exclude GST · Minimum 2 hours</p>
          </div>
          {pricing && date && startHour !== null && (
            <div style={{background:'var(--bg-alt)',borderRadius:'var(--radius-md)',padding:20,marginTop:8}}>
              <div style={{display:'flex',justifyContent:'space-between',marginBottom:8}}>
                <span className="bs-small">Session ({duration}h)</span>
                <span style={{fontWeight:500}}>{formatCurrency(pricing.base)}</span>
              </div>
              {pricing.surcharges.weekend>0&&<div style={{display:'flex',justifyContent:'space-between',marginBottom:4}}>
                <span className="bs-small">Weekend surcharge</span><span className="bs-small">+{formatCurrency(pricing.surcharges.weekend)}</span></div>}
              {pricing.surcharges.afterhours>0&&<div style={{display:'flex',justifyContent:'space-between',marginBottom:4}}>
                <span className="bs-small">Outside 9 AM–6 PM surcharge</span><span className="bs-small">+{formatCurrency(pricing.surcharges.afterhours)}</span></div>}
              {pricing.surcharges.holiday>0&&<div style={{display:'flex',justifyContent:'space-between',marginBottom:4}}>
                <span className="bs-small">Public holiday surcharge</span><span className="bs-small">+{formatCurrency(pricing.surcharges.holiday)}</span></div>}
              {conflict&&<p style={{color:'var(--red-full)',fontSize:13,marginTop:8}}>⚠ This slot is already booked. Please choose another time.</p>}
              {checking&&<p className="bs-small" style={{marginTop:8}}>Checking availability…</p>}
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ── Step 3: Add-ons ──────────────────────────────────────────────────────────
function Step3({ space, duration, addons, setAddons }) {
  const canBackdrop = ['full-studio','studio-hire'].includes(space.slug);
  const backdropPrice = calculateBackdropPrice(duration);

  return (
    <div>
      <h2 className="bs-h2" style={{marginBottom:8}}>Add-ons</h2>
      <p className="bs-body" style={{marginBottom:32}}>Enhance your session with optional extras.</p>
      {canBackdrop && (
        <div className="bs-card" style={{marginBottom:16}}>
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:12}}>
            <div>
              <div style={{fontWeight:500,fontSize:15}}>Coloured Backdrop</div>
              <p className="bs-small">+{formatCurrency(80)}/hr · Total: {formatCurrency(backdropPrice)}</p>
              <p style={{fontSize:11,color:'var(--ink-muted)',marginTop:4}}>Damage to backdrop paper: $50/metre</p>
            </div>
            <input type="checkbox" checked={addons.backdrop} style={{width:20,height:20,cursor:'pointer'}}
              onChange={e=>setAddons(a=>({...a,backdrop:e.target.checked,backdropColor:''}))} />
          </div>
          {addons.backdrop && (
            <div>
              <p className="bs-small" style={{marginBottom:10}}>Select colour:</p>
              <div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
                {BACKDROP_COLOURS.map(c=>(
                  <div key={c.id} onClick={()=>setAddons(a=>({...a,backdropColor:c.id}))}
                    title={c.label}
                    style={{width:36,height:36,borderRadius:'50%',background:c.hex,cursor:'pointer',
                      border:`3px solid ${addons.backdropColor===c.id?'var(--terracotta)':'var(--rule)'}`,
                      outline:c.hex==='#FFFFFF'?'1px solid #ccc':'none'}} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
      <div className="bs-card" style={{marginBottom:16}}>
        <label className="bs-label-field" htmlFor="liability">Do you have public liability insurance?</label>
        <select id="liability" className="bs-select" required value={addons.publicLiability} onChange={e => setAddons(a => ({...a, publicLiability:e.target.value}))}>
          <option value="">Please select</option><option value="yes">Yes</option><option value="no">No — I need a studio attendant</option><option value="unsure">I am not sure — please advise</option>
        </select><p className="bs-small">{supportPolicy}</p>
      </div>
      <div className="bs-card" style={{marginBottom:16}}>
        <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',gap:12}}>
          <div style={{flex:1}}>
            <div style={{fontWeight:500,fontSize:15,marginBottom:4}}>Lighting advice & gear hire</div>
            <p className="bs-small">{lightingPolicy}</p>
            {addons.gear && <label className="bs-label-field">Lighting support<select className="bs-select" value={addons.lightingChoice} onChange={e => setAddons(a => ({...a, lightingChoice:e.target.value}))}>{lightingOptions.filter(x => x !== 'I will bring my own lighting').map(x => <option key={x}>{x}</option>)}</select></label>}
            {addons.gear && <textarea className="bs-textarea" style={{marginTop:10}}
              placeholder="What are you creating? Ask us which lights you need…" value={addons.gearNotes}
              onChange={e=>setAddons(a=>({...a,gearNotes:e.target.value}))} />}
          </div>
          <input type="checkbox" checked={addons.gear} style={{width:20,height:20,cursor:'pointer',marginTop:2}}
            onChange={e=>setAddons(a=>({...a,gear:e.target.checked}))} />
        </div>
      </div>
      <div className="bs-card">
        <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',gap:12}}>
          <div style={{flex:1}}>
            <div style={{fontWeight:500,fontSize:15,marginBottom:4}}>Makeup, Styling & Catering</div>
            <p className="bs-small">Let us know what you have in mind — we'll follow up with a quote.</p>
            {addons.styling && <textarea className="bs-textarea" style={{marginTop:10}}
              placeholder="Describe what you need…" value={addons.stylingNotes}
              onChange={e=>setAddons(a=>({...a,stylingNotes:e.target.value}))} />}
          </div>
          <input type="checkbox" checked={addons.styling} style={{width:20,height:20,cursor:'pointer',marginTop:2}}
            onChange={e=>setAddons(a=>({...a,styling:e.target.checked}))} />
        </div>
      </div>
    </div>
  );
}

// ── Step 4: Client Details ───────────────────────────────────────────────────
function Step4({ details, setDetails }) {
  const upd = k => e => setDetails(d=>({...d,[k]:e.target.value}));
  return (
    <div>
      <h2 className="bs-h2" style={{marginBottom:8}}>Your Details</h2>
      <p className="bs-body" style={{marginBottom:32}}>We'll use these to confirm your booking.</p>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:20}} className="details-grid">
        <div className="bs-field">
          <label className="bs-label-field">Full Name *</label>
          <input className="bs-input" placeholder="Jane Smith" required value={details.name} onChange={upd('name')} />
        </div>
        <div className="bs-field">
          <label className="bs-label-field">Phone *</label>
          <input className="bs-input" placeholder="+61 4XX XXX XXX" required value={details.phone} onChange={upd('phone')} />
        </div>
        <div className="bs-field">
          <label className="bs-label-field">Email *</label>
          <input className="bs-input" type="email" placeholder="jane@example.com" required value={details.email} onChange={upd('email')} />
        </div>
        <div className="bs-field">
          <label className="bs-label-field">Company / Brand (optional)</label>
          <input className="bs-input" placeholder="Acme Studio" value={details.company} onChange={upd('company')} />
        </div>
        <div className="bs-field" style={{gridColumn:'1/-1'}}>
          <label className="bs-label-field">Shoot Type *</label>
          <select className="bs-select" value={details.shootType} onChange={upd('shootType')}>
            <option value="">Select shoot type…</option>
            {SHOOT_TYPES.map(t=><option key={t} value={t}>{t}</option>)}
          </select>
        </div>
      </div>
      <style>{`@media(max-width:600px){.details-grid{grid-template-columns:1fr!important}}`}</style>
    </div>
  );
}

// ── Step 5: Review & Pay ─────────────────────────────────────────────────────
function Step5({ space, date, startHour, duration, addons, details, pricing, onConfirm, submitting }) {
  const endHour = startHour + duration;
  const backdropPrice = addons.backdrop ? calculateBackdropPrice(duration) : 0;
  const surchargeTotal = pricing?.surcharges?.total || 0;
  const total = (pricing?.base || 0) + surchargeTotal + backdropPrice;
  const gstAmount = total * 0.1;
  const needsQuote = addons.publicLiability !== 'yes' || addons.gear;
  const backdropColour = BACKDROP_COLOURS.find(c=>c.id===addons.backdropColor);

  return (
    <div>
      <h2 className="bs-h2" style={{marginBottom:8}}>Review & Confirm</h2>
      <p className="bs-body" style={{marginBottom:32}}>Check your booking details before confirming.</p>
      <div className="bs-card" style={{marginBottom:24}}>
        <p className="bs-label" style={{marginBottom:16}}>Booking Summary</p>
        {[
          ['Space', space.name],
          ['Date', formatDate(date)],
          ['Time', `${formatTime(startHour)} – ${formatTime(endHour)}`],
          ['Duration', `${duration} hours`],
          ['Client', details.name],
          ['Email', details.email],
          ['Phone', details.phone],
          details.company && ['Company', details.company],
          ['Shoot Type', details.shootType],
          ['Public liability insurance', addons.publicLiability],
          addons.gear && ['Lighting request', addons.lightingChoice],
        ].filter(Boolean).map(([k,v])=>(
          <div key={k} style={{display:'flex',justifyContent:'space-between',padding:'8px 0',borderBottom:'1px solid var(--rule)'}}>
            <span className="bs-small">{k}</span>
            <span style={{fontSize:14,fontWeight:500}}>{v}</span>
          </div>
        ))}
      </div>
      <div className="bs-card" style={{marginBottom:24}}>
        <p className="bs-label" style={{marginBottom:16}}>Pricing</p>
        <div style={{display:'flex',justifyContent:'space-between',padding:'8px 0',borderBottom:'1px solid var(--rule)'}}>
          <span className="bs-small">Base price ({duration}h)</span>
          <span style={{fontWeight:500}}>{formatCurrency(pricing?.base||0)}</span>
        </div>
        {addons.backdrop&&<div style={{display:'flex',justifyContent:'space-between',padding:'8px 0',borderBottom:'1px solid var(--rule)'}}>
          <span className="bs-small">Coloured Backdrop ({backdropColour?.label||''}) ×{duration}h</span>
          <span style={{fontWeight:500}}>{formatCurrency(backdropPrice)}</span>
        </div>}
        {pricing?.surcharges?.weekend>0&&<div style={{display:'flex',justifyContent:'space-between',padding:'8px 0',borderBottom:'1px solid var(--rule)'}}>
          <span className="bs-small">Weekend surcharge</span><span style={{fontWeight:500}}>{formatCurrency(pricing.surcharges.weekend)}</span></div>}
        {pricing?.surcharges?.afterhours>0&&<div style={{display:'flex',justifyContent:'space-between',padding:'8px 0',borderBottom:'1px solid var(--rule)'}}>
          <span className="bs-small">After-hours surcharge</span><span style={{fontWeight:500}}>{formatCurrency(pricing.surcharges.afterhours)}</span></div>}
        {pricing?.surcharges?.holiday>0&&<div style={{display:'flex',justifyContent:'space-between',padding:'8px 0',borderBottom:'1px solid var(--rule)'}}>
          <span className="bs-small">Public holiday surcharge</span><span style={{fontWeight:500}}>{formatCurrency(pricing.surcharges.holiday)}</span></div>}
        <div style={{display:'flex',justifyContent:'space-between',padding:'16px 0 0',marginTop:8,borderTop:'2px solid var(--ink)'}}>
          <span style={{fontWeight:500,fontSize:18}}>Total</span>
          <span style={{fontWeight:500,fontSize:22,color:'var(--terracotta)'}}>{formatCurrency(total)}</span>
        </div>
        <p className="bs-gst-note" style={{marginTop:4}}>All prices exclude GST</p>
      </div>
      <div style={{background:'#FEF3C7',borderRadius:'var(--radius-md)',padding:16,marginBottom:24,fontSize:13,color:'#92400E'}}>
        💳 Secure payment processed by Stripe. We do not store card details.
      </div>
      <div style={{display:'flex',justifyContent:'space-between',fontSize:12,color:'var(--ink-muted)',marginBottom:4}}>
        <span>GST (10%)</span><span>+{formatCurrency(gstAmount)}</span>
      </div>
      <div style={{display:'flex',justifyContent:'space-between',fontWeight:700,fontSize:18,marginBottom:20}}>
        <span>Total incl. GST</span><span style={{color:'var(--terracotta)'}}>{formatCurrency(total + gstAmount)}</span>
      </div>
      {needsQuote && <p className="bs-body">{addons.publicLiability === 'no' ? `Required attendant: AUD ${attendantEstimate(duration)} + GST, in addition to the studio total above. ` : ''}Assistance and equipment must be confirmed by our team. Continue to WhatsApp for a quote before payment; this does not confirm a booking.</p>}
      <button className="btn-primary full-width" onClick={onConfirm} disabled={submitting} style={{fontSize:16,padding:'16px'}}>
        {needsQuote ? 'Request confirmation via WhatsApp ↗' : submitting ? 'Preparing payment...' : `Continue to Payment — ${formatCurrency(total + gstAmount)}`}
      </button>
      <p className="bs-gst-note" style={{textAlign:'center',marginTop:8}}>Base prices exclude GST · GST included in total</p>
    </div>
  );
}

// ── Google Calendar URL builder ──────────────────────────────────────────────
function buildGoogleCalendarUrl(booking, spaceName) {
  const date = booking.booking_date.replace(/-/g, '');
  const [sh] = booking.start_time.split(':').map(Number);
  const [eh] = booking.end_time.split(':').map(Number);
  const start = `${date}T${String(sh).padStart(2,'0')}0000`;
  const end   = `${date}T${String(eh).padStart(2,'0')}0000`;
  const text  = encodeURIComponent(`Ninelives Studio — ${spaceName}`);
  const loc   = encodeURIComponent('Unit 12/30 Willandra Dr, Epping VIC 3076');
  const detail= encodeURIComponent(`Booking ref: ${booking.reference_code}\nNinelives Studio\nninelivesstudio.com.au`);
  return `https://calendar.google.com/calendar/r/eventedit?text=${text}&dates=${start}/${end}&details=${detail}&location=${loc}`;
}

// ── Confirmation ─────────────────────────────────────────────────────────────
function Confirmation({ booking, space }) {
  const navigate = useNavigate();
  const calUrl = buildGoogleCalendarUrl(booking, space.name);
  return (
    <div style={{textAlign:'center',maxWidth:560,margin:'0 auto',padding:'80px 0'}}>
      <div style={{fontSize:64,marginBottom:16}}>🎉</div>
      <h1 className="bs-h1" style={{marginBottom:12,color:'var(--terracotta)'}}>You're booked!</h1>
      <p className="bs-body" style={{marginBottom:8}}>Booking reference: <strong>{booking.reference_code}</strong></p>
      <p className="bs-body" style={{marginBottom:32}}>A confirmation email has been sent to <strong>{booking.client_email}</strong></p>
      <div className="bs-card" style={{textAlign:'left',marginBottom:24}}>
        <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:12}}>
          <div className="space-dot" style={{background:space.color_hex}} />
          <span style={{fontWeight:500}}>{space.name}</span>
        </div>
        <p className="bs-small">{formatDate(booking.booking_date)}</p>
        <p className="bs-small">{formatTime(parseInt(booking.start_time))} – {formatTime(parseInt(booking.end_time))}</p>
      </div>
      {/* Add to Calendar */}
      <a
        href={calUrl}
        target="_blank"
        rel="noopener noreferrer"
        style={{
          display:'flex',alignItems:'center',justifyContent:'center',gap:10,
          background:'#fff',border:'1.5px solid var(--rule)',borderRadius:'var(--radius-pill)',
          padding:'12px 24px',marginBottom:24,textDecoration:'none',color:'var(--ink)',
          fontFamily:'var(--font)',fontWeight:500,fontSize:14,
          transition:'border-color 0.2s,box-shadow 0.2s',
        }}
        onMouseEnter={e=>{e.currentTarget.style.borderColor='#4285F4';e.currentTarget.style.boxShadow='0 0 0 3px rgba(66,133,244,0.12)';}}
        onMouseLeave={e=>{e.currentTarget.style.borderColor='var(--rule)';e.currentTarget.style.boxShadow='none';}}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
          <rect x="3" y="4" width="18" height="18" rx="2" stroke="#4285F4" strokeWidth="2"/>
          <path d="M16 2v4M8 2v4M3 10h18" stroke="#4285F4" strokeWidth="2" strokeLinecap="round"/>
          <path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01" stroke="#4285F4" strokeWidth="2" strokeLinecap="round"/>
        </svg>
        Add to Google Calendar
      </a>
      <div style={{display:'flex',gap:12,justifyContent:'center',flexWrap:'wrap'}}>
        <a href="https://wa.me/61468704268" target="_blank" rel="noopener noreferrer" className="btn-primary">WhatsApp Us</a>
        <button className="btn-secondary" onClick={()=>navigate('/')}>Back to Home</button>
      </div>
    </div>
  );
}

// ── Main Booking Page ────────────────────────────────────────────────────────
export default function BookingPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [step, setStep] = useState(1);
  const [spaces, setSpaces] = useState([]);
  const [space, setSpace] = useState(null);
  const [date, setDate] = useState('');
  const [startHour, setStartHour] = useState(null);
  const [duration, setDuration] = useState(2);
  const [addons, setAddons] = useState({backdrop:false,backdropColor:'',gear:false,gearNotes:'',lightingChoice:'Lighting assistant',publicLiability:'',styling:false,stylingNotes:''});
  const [details, setDetails] = useState({name:'',email:'',phone:'',company:'',shootType:''});
  const [pricing, setPricing] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState(null);
  const [dayClosed, setDayClosed] = useState(false);
  const [slotChecked, setSlotChecked] = useState(false);
  // Stripe payment state
  const [paymentScreen, setPaymentScreen] = useState(false);
  const [clientSecret, setClientSecret] = useState(null);
  const [pendingBooking, setPendingBooking] = useState(null);

  useEffect(()=>{
    getSpaces().then(s=>{
      setSpaces(s);
      const slug=params.get('space');
      if(slug){const found=s.find(x=>x.slug===slug);if(found){setSpace(found);setStep(2);}}
      const d=params.get('date');
      if(d)setDate(d);
    });
  },[]);

  const canNext = ()=>{
    if(step===1)return !!space;
    if(step===2)return slotChecked&&!dayClosed&&date&&startHour!==null&&isWithinOperatingHours(startHour, startHour+duration);
    if(step===3)return !!addons.publicLiability;
    if(step===4)return details.name&&details.email&&details.phone&&details.shootType;
    return true;
  };

  const handleConfirm = async () => {
    if (addons.publicLiability !== 'yes' || addons.gear) {
      const message = [
        'Hi Ninelives Studio, I would like to enquire about a booking.',
        `Space: ${space.name}`, `Date: ${date}`, `Time: ${formatTime(startHour)}–${formatTime(startHour + duration)} (Melbourne)`,
        `Duration: ${duration} hours`, `Name: ${details.name}`, `Email: ${details.email}`, `Phone: ${details.phone}`, `Shoot: ${details.shootType}`,
        `Public liability insurance: ${addons.publicLiability || 'Please help me check'}`, supportPolicy,
        addons.publicLiability === 'no' ? `Required attendant estimate: AUD ${attendantEstimate(duration)} + GST.` : '',
        addons.gear ? `Lighting: ${addons.lightingChoice}. ${addons.gearNotes}. ${lightingPolicy}` : '',
        addons.backdrop ? `Backdrop requested: ${addons.backdropColor}` : '',
        addons.styling ? `Styling request: ${addons.stylingNotes}` : '',
        `Studio base: AUD ${pricing?.base || 0} + GST. Weekend/after-hours surcharge: AUD ${pricing?.surcharges?.total || 0} + GST.`,
        'Please confirm availability, all additional costs and the final total before booking.'
      ].filter(Boolean).join('\n');
      window.location.assign(`https://wa.me/61468704268?text=${encodeURIComponent(message)}`);
      return;
    }
    setSubmitting(true);
    try {
      const endHour = startHour + duration;
      const backdropPrice = addons.backdrop ? calculateBackdropPrice(duration) : 0;
      const surcharges = pricing?.surcharges || { weekend:0, afterhours:0, holiday:0, total:0 };
      const subtotal = (pricing?.base || 0) + surcharges.total + backdropPrice;
      const totalWithGST = subtotal * 1.1;
      const ref = generateReferenceCode();

      const current = await checkSlotAvailability(space.id, space.slug, date, `${String(startHour).padStart(2,'0')}:00`, `${String(endHour).padStart(2,'0')}:00`, spaces);
      if (!current.available) throw new Error('This time is no longer available. Please choose another time.');

      // 1. Save booking as 'pending' (holds the slot)
      const { data, error } = await supabase.from('bookings').insert({
        reference_code: ref, space_id: space.id,
        client_name: details.name, client_email: details.email, client_phone: details.phone,
        company_name: details.company || null, shoot_type: details.shootType,
        booking_date: date,
        start_time: `${String(startHour).padStart(2,'0')}:00:00`,
        end_time: `${String(endHour).padStart(2,'0')}:00:00`,
        duration_hours: duration,
        base_price: pricing?.base || 0,
        surcharge_weekend: surcharges.weekend, surcharge_afterhours: surcharges.afterhours, surcharge_holiday: surcharges.holiday,
        addon_backdrop: addons.backdrop, addon_backdrop_color: addons.backdropColor || null, addon_backdrop_price: backdropPrice,
        addon_gear_requested: addons.gear, addon_gear_notes: addons.gearNotes || null,
        addon_styling_requested: addons.styling, addon_styling_notes: addons.stylingNotes || null,
        total_price: totalWithGST, booking_type: 'online', status: 'pending',
      }).select().single();
      if (error) throw error;

      // 2. Create PaymentIntent via Edge Function
      const piRes = await fetch(`${SUPABASE_URL}/functions/v1/create-payment-intent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount_aud: totalWithGST,
          booking_id: data.id,
          reference_code: ref,
          description: `Ninelives Studio — ${space.name} — ${ref}`,
        }),
      });
      const piData = await piRes.json();
      if (!piRes.ok || !piData.client_secret) throw new Error(piData.error || 'Could not initiate payment');

      // Save payment intent ID
      await supabase.from('bookings')
        .update({ stripe_payment_intent_id: piData.payment_intent_id, stripe_payment_status: 'pending' })
        .eq('id', data.id);

      // 3. Show Stripe payment form
      setPendingBooking(data);
      setClientSecret(piData.client_secret);
      setPaymentScreen(true);
    } catch (e) {
      alert('Error: ' + e.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handlePaymentSuccess = async (paymentIntentId) => {
    try {
      // Update booking to confirmed
      await supabase.from('bookings')
        .update({ status: 'confirmed', stripe_payment_status: 'succeeded' })
        .eq('id', pendingBooking.id);

      // Send confirmation emails + Google Calendar
      try {
        const fnRes = await fetch(`${SUPABASE_URL}/functions/v1/send-booking-email`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...pendingBooking, space_name: space.name, space_color: space.color_hex }),
        });
        const fnData = await fnRes.json();
        if (fnData?.calendar_event_id) {
          await supabase.from('bookings').update({ calendar_event_id: fnData.calendar_event_id }).eq('id', pendingBooking.id);
        }
      } catch (emailErr) {
        console.warn('Email/calendar failed (non-blocking):', emailErr);
      }

      setConfirmed(pendingBooking);
      setPaymentScreen(false);
    } catch (e) {
      alert('Payment successful but error confirming booking: ' + e.message);
    }
  };

  if (confirmed) return (
    <div className="bs-page">
      <nav className="bs-nav"><img src="/images/Logo_black.svg" alt="Ninelives Studio" className="bs-nav-logo" onClick={()=>navigate('/')} /></nav>
      <div className="bs-container-sm"><Confirmation booking={confirmed} space={space} /></div>
    </div>
  );

  // ── Payment Screen ──────────────────────────────────────────────────────────
  if (paymentScreen && clientSecret && pendingBooking) {
    const subtotal = pendingBooking.total_price / 1.1;
    const gst = pendingBooking.total_price - subtotal;
    return (
      <div className="bs-page">
        <nav className="bs-nav">
          <img src="/images/Logo_black.svg" alt="Ninelives Studio" className="bs-nav-logo" onClick={()=>navigate('/')} />
        </nav>
        <div className="bs-container-sm" style={{paddingTop:40,paddingBottom:80}}>
          <div style={{textAlign:'center',marginBottom:32}}>
            <div style={{fontSize:13,letterSpacing:'0.1em',textTransform:'uppercase',opacity:0.5,marginBottom:8}}>Final step</div>
            <h1 className="bs-h1" style={{marginBottom:8}}>Complete your payment</h1>
            <p className="bs-body">Your booking <strong>{pendingBooking.reference_code}</strong> is being processed.</p>
          </div>
          <div className="bs-card" style={{marginBottom:24}}>
            <p className="bs-label" style={{marginBottom:12}}>Summary</p>
            {[
              ['Space', space.name],
              ['Date', formatDate(pendingBooking.booking_date)],
              ['Time', `${formatTime(parseInt(pendingBooking.start_time))} – ${formatTime(parseInt(pendingBooking.end_time))}`],
              ['Subtotal', formatCurrency(subtotal)],
              ['GST (10%)', `+${formatCurrency(gst)}`],
            ].map(([k,v])=>(
              <div key={k} style={{display:'flex',justifyContent:'space-between',padding:'6px 0',borderBottom:'1px solid var(--rule)'}}>
                <span className="bs-small">{k}</span><span style={{fontWeight:500}}>{v}</span>
              </div>
            ))}
            <div style={{display:'flex',justifyContent:'space-between',padding:'12px 0 0',fontWeight:700,fontSize:18}}>
              <span>Total</span><span style={{color:'var(--terracotta)'}}>{formatCurrency(pendingBooking.total_price)}</span>
            </div>
          </div>
          <StripePaymentForm
            clientSecret={clientSecret}
            total={pendingBooking.total_price}
            onSuccess={handlePaymentSuccess}
            onError={(msg) => console.error('Payment error:', msg)}
          />
          <button className="btn-ghost" style={{marginTop:16,width:'100%'}}
            onClick={()=>{ setPaymentScreen(false); setClientSecret(null); setPendingBooking(null); }}>
            ← Go back & edit booking
          </button>
        </div>
      </div>
    );
  }

  const total=(()=>{
    const b=pricing?.base||0;
    const s=pricing?.surcharges?.total||0;
    const bp=addons.backdrop?calculateBackdropPrice(duration):0;
    return b+s+bp;
  })();

  return(
    <div className="bs-page">
      <nav className="bs-nav">
        <img src="/images/Logo_black.svg" alt="Ninelives Studio" className="bs-nav-logo" onClick={()=>navigate('/')} />
        <button className="btn-ghost" onClick={()=>navigate('/availability')}>View Availability</button>
      </nav>
      <div className="bs-container" style={{paddingTop:40,paddingBottom:80}}>
        {/* Step progress */}
        <div style={{maxWidth:700,margin:'0 auto 40px'}}>
          <div className="step-progress">
            {STEPS.map((label,i)=>{
              const n=i+1;
              const s=n<step?'done':n===step?'active':'pending';
              return(
                <div key={n} className="step-item">
                  <div className="step-wrapper">
                    <div className={`step-circle ${s}`}>{s==='done'?'✓':n}</div>
                    <div className={`step-label ${n===step?'active':''}`}>{label}</div>
                  </div>
                  {i<STEPS.length-1&&<div className="step-connector" />}
                </div>
              );
            })}
          </div>
        </div>
        {/* Content + Sidebar */}
        <div style={{display:'grid',gridTemplateColumns:'1fr 320px',gap:48,alignItems:'start'}} className="booking-layout">
          <div>
            {step===1&&<Step1 spaces={spaces} selected={space} onSelect={s=>{setSpace(s);setStep(2);}} />}
            {step===2&&space&&<Step2 space={space} spaces={spaces} date={date} setDate={setDate}
              startHour={startHour} setStartHour={setStartHour} duration={duration} setDuration={setDuration}
              pricing={pricing} setPricing={setPricing} onDayClosed={setDayClosed} onSlotChecked={setSlotChecked} />}
            {step===3&&space&&<Step3 space={space} duration={duration} addons={addons} setAddons={setAddons} />}
            {step===4&&<Step4 details={details} setDetails={setDetails} />}
            {step===5&&space&&<Step5 space={space} date={date} startHour={startHour} duration={duration}
              addons={addons} details={details} pricing={pricing} onConfirm={handleConfirm} submitting={submitting} />}
            {/* Nav buttons */}
            <div style={{display:'flex',gap:16,marginTop:32}}>
              {step>1&&step<5&&<button className="btn-secondary" onClick={()=>setStep(s=>s-1)}>← Back</button>}
              {step<5&&<button className="btn-primary" disabled={!canNext()}
                onClick={()=>setStep(s=>s+1)}>
                {step===4?'Review Booking':'Continue →'}
              </button>}
            </div>
          </div>
          {/* Sidebar */}
          {space&&(
            <div className="booking-summary-desktop">
              <div className="booking-summary">
                <p style={{fontSize:11,letterSpacing:'0.12em',textTransform:'uppercase',opacity:0.6,marginBottom:12}}>Booking Summary</p>
                <div className="summary-row"><span style={{opacity:0.7}}>Space</span><span style={{fontWeight:500}}>{space.name}</span></div>
                {date&&<div className="summary-row"><span style={{opacity:0.7}}>Date</span><span>{new Date(date+'T00:00:00').toLocaleDateString('en-AU',{day:'numeric',month:'short',year:'numeric'})}</span></div>}
                {startHour!==null&&<div className="summary-row"><span style={{opacity:0.7}}>Time</span><span>{formatTime(startHour)}–{formatTime(startHour+duration)}</span></div>}
                <div className="summary-row"><span style={{opacity:0.7}}>Duration</span><span>{duration}h</span></div>
                {pricing&&<div className="summary-row"><span style={{opacity:0.7}}>Base</span><span>{formatCurrency(pricing.base)}</span></div>}
                {addons.backdrop&&<div className="summary-row"><span style={{opacity:0.7}}>Backdrop</span><span>+{formatCurrency(calculateBackdropPrice(duration))}</span></div>}
                {pricing?.surcharges?.total>0&&<div className="summary-row"><span style={{opacity:0.7}}>Surcharges</span><span>+{formatCurrency(pricing.surcharges.total)}</span></div>}
                {pricing&&<div className="summary-total"><span>Total</span><span style={{color:'#f59e0b'}}>{formatCurrency(total)}</span></div>}
                <p style={{fontSize:11,opacity:0.5,marginTop:8}}>All prices exclude GST</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
