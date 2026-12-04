import React, { useRef, useState } from 'react';
import { packages, services, bookingUrl } from '../lib/whatsappBooking';
import '../sessions.css';
import { lightingOptions, supportPolicy, lightingPolicy, attendantEstimate } from '../lib/studioSupport';

export default function SessionsPage() {
  const [data, setData] = useState({ service: 'studio', package: 'lifestyle', name: '', date: '', time: '', people: '1', hours: '2', country: '', idea: '', publicLiability: '', lighting: 'Please advise me', notes: '' });
  const selectRef = useRef(null);
  const change = e => setData(old => ({ ...old, [e.target.name]: e.target.value }));
  const choose = (service, selectedPackage) => {
    setData(old => ({ ...old, service, ...(selectedPackage ? { package: selectedPackage } : {}) }));
    selectRef.current?.focus({ preventScroll: true });
    document.getElementById('enquire').scrollIntoView({ behavior: 'smooth' });
  };
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Australia/Melbourne', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const isPhoto = data.service === 'photography';
  const isPassport = data.service === 'passport';
  const submit = e => { e.preventDefault(); window.location.assign(bookingUrl(data)); };
  return <div className="sessions-page">
    <header className="sessions-nav"><a href="/" aria-label="Ninelives Studio home"><img src="/images/Logo_black.svg" alt="Ninelives Studio" /></a><a href="#enquire" className="sessions-button">Enquire via WhatsApp ↗</a></header>
    <main>
      <section className="sessions-hero sessions-wrap">
        <div><a className="sessions-back" href="/">← Back to the studio</a><p className="sessions-eyebrow">NINELIVES STUDIO × FOTOGRAFA AU</p><h1>Your space.<br />Your story.<br /><span>Your next chapter.</span></h1><p>Studio hire, portraits and brand stories in Epping, Melbourne. Find your fit, share your plans and let’s make it happen.</p><a className="sessions-button" href="#packages">Explore the sessions ↓</a></div>
        <figure><img src="/images/sessions/branding.jpg" alt="A colourful portrait session on the white cyclorama at Ninelives Studio" /><figcaption>Photography, video & room to create.</figcaption></figure>
      </section>
      <section id="packages" className="sessions-wrap sessions-section"><p className="sessions-eyebrow">01 / PHOTOGRAPHY & BRANDING</p><h2>Show up as you.</h2><p className="sessions-intro">Photography by Fotografa AU at Ninelives Studio. All prices are in AUD and exclude GST. One AUD 35 + GST surcharge per booking applies on weekends or outside 9 AM–6 PM. Charged once even when both apply.</p>
        <div className="sessions-cards">{packages.map(p => <article className="sessions-card" key={p.id}><img loading="lazy" src={`/images/sessions/${p.image}.jpg`} alt={p.id === 'mini' ? 'Studio portrait of a photographer holding her camera' : p.id === 'lifestyle' ? 'White cyclorama with studio lighting equipment' : 'Behind the scenes of a branding photo session'} /><div><h3>{p.name}</h3><p className="sessions-price">${p.price} <small>AUD + GST</small></p><p className="sessions-details">{p.details}</p><p>{p.description}</p><button className="sessions-button" onClick={() => choose('photography', p.id)}>Enquire about this session ↗</button></div></article>)}</div>
      </section>
      <section className="sessions-wrap sessions-passport"><div><p className="sessions-eyebrow">02 / PASSPORT PHOTOS</p><h2>Ready for your<br />next destination.</h2><p>Digital passport photos with Fotografa AU at Ninelives Studio. Tell us which country your application is for when booking.</p></div><div><p className="sessions-price">$50 <small>AUD per person + GST</small></p><p>Digital photos only. Printing is not included and will be available soon. One AUD 35 + GST surcharge per booking applies on weekends or outside 9 AM–6 PM. Charged once even when both apply.</p><button className="sessions-button" onClick={() => choose('passport')}>Enquire about passport photos ↗</button></div></section>
      <section className="sessions-wrap sessions-section"><p className="sessions-eyebrow">03 / MAKE ROOM FOR YOUR IDEAS</p><h2>A space for your next project.</h2><p className="sessions-intro">Hire the full studio, our white cyclorama or green screen. Ask about upstairs space, workshops and lighting options. Availability and hire prices are confirmed with our team.</p><div className="sessions-spaces">{[['cyclorama','White Cyclorama','A seamless backdrop for your photography or video project.'],['chroma','Green Screen / Chroma Key','Room to build a different world for your next production.']].map(([id,title,desc]) => <article key={id}><img loading="lazy" src={`/images/sessions/${id}.jpg`} alt={title + ' at Ninelives Studio'} /><h3>{title}</h3><p>{desc}</p><button className="sessions-text-button" onClick={() => choose(id)}>Enquire about this space ↗</button></article>)}</div><div className="sessions-options">{['studio','lighting','upstairs','workshop'].map(id => <button key={id} onClick={() => choose(id)}>{services[id]} ↗</button>)}</div></section>
      <section id="enquire" className="sessions-enquiry"><div className="sessions-wrap sessions-form-layout"><div><p className="sessions-eyebrow">04 / LET’S PLAN SOMETHING</p><h2>Tell us what<br />you have in mind.</h2><p>Choose your service and preferred date. We’ll prepare a message for you to send to our team on WhatsApp.</p><p className="sessions-note">This is a booking enquiry. Your date is confirmed only after our team checks availability and confirms the booking details with you.</p><p>WhatsApp: +61 468 704 268</p></div>
      <form onSubmit={submit} className="sessions-form">
        <label className="sessions-full">What would you like to book?<select ref={selectRef} name="service" value={data.service} onChange={change}>{Object.entries(services).map(([id,label]) => <option key={id} value={id}>{label}</option>)}</select></label>
        {isPhoto && <label className="sessions-full">Choose your package<select name="package" value={data.package} onChange={change}>{packages.map(p => <option key={p.id} value={p.id}>{p.name} — AUD {p.price} + GST</option>)}</select></label>}
        <label className="sessions-full">Your name<input required maxLength={120} autoComplete="name" name="name" value={data.name} onChange={change} /></label>
        <label>Preferred date<input required type="date" min={today} name="date" value={data.date} onChange={change} /></label><label>Preferred time (optional)<input type="time" min="07:00" max="23:00" name="time" value={data.time} onChange={change} /><small>Open daily, 7 AM–11 PM, Melbourne local time</small></label>
        {!isPhoto && <label>Number of people<input required type="number" min="1" max="500" name="people" value={data.people} onChange={change} /></label>}
        {isPassport && <label>Passport country<input required maxLength={100} name="country" value={data.country} onChange={change} /></label>}
        {!isPhoto && !isPassport && <><label>Hours needed<input required type="number" min="1" max="16" name="hours" value={data.hours} onChange={change} /></label><label className="sessions-full">Lighting equipment (not included)<select name="lighting" value={data.lighting} onChange={change}>{lightingOptions.map(option => <option key={option}>{option}</option>)}</select></label></>}
        {!isPhoto && !isPassport && <>
          <label className="sessions-full">Do you have public liability insurance?<select required name="publicLiability" value={data.publicLiability} onChange={change}><option value="">Please select</option><option value="yes">Yes</option><option value="no">No — I need a studio attendant</option><option value="unsure">I am not sure — please help me check</option></select></label>
          <p className="sessions-full sessions-note">{supportPolicy}{data.publicLiability === 'no' && Number(data.hours) > 0 && ` Attendant estimate for your session: AUD ${attendantEstimate(data.hours)} + GST, to be confirmed with our team.`}</p>
          <p className="sessions-full sessions-note">{lightingPolicy}</p>
        </>}
        {!isPassport && <label className="sessions-full">{isPhoto ? 'Your brand or session idea' : 'What are you planning?'}<input required maxLength={300} name="idea" value={data.idea} onChange={change} /></label>}
        <label className="sessions-full">Anything else? (optional)<textarea rows="3" maxLength={1000} name="notes" value={data.notes} onChange={change} /></label>
        {<p className="sessions-full sessions-note">Prices exclude GST. One AUD 35 + GST surcharge per booking applies on weekends or outside 9 AM–6 PM. Charged once even when both apply.{isPassport && ' Digital photos only; printing is not included.'}</p>}
        <button className="sessions-button sessions-full" type="submit">Continue to WhatsApp ↗</button><p className="sessions-full sessions-fine">Review and send your message in WhatsApp. Submitting this form does not reserve a time or take a payment.</p>
      </form></div></section>
    </main><footer className="sessions-wrap sessions-footer"><a href="/">Ninelives Studio</a><span>Epping, Melbourne · Photography by Fotografa AU</span><a href="/#location">Find us ↗</a></footer>
  </div>;
}
