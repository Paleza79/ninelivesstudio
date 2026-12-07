import { useEffect, useRef } from 'react';
import './ChristmasPromo.css';

const VISIT_KEY = 'ninelives-christmas-2026-seen';
const message = 'Hi Laura! I would like to enquire about a mini Christmas session from AUD 200 + GST. Could you please share the available dates and what is included?';

export default function ChristmasPromo() {
  const dialog = useRef(null);
  useEffect(() => {
    // This promotion is for the website, not the installed app.
    if (window.matchMedia('(display-mode: standalone)').matches || navigator.standalone) return;
    try { if (sessionStorage.getItem(VISIT_KEY)) return; } catch { /* Storage may be disabled. */ }
    const timer = window.setTimeout(() => {
      // Avoid interrupting a visitor who has started filling in an enquiry.
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
      if (!dialog.current || document.querySelector('dialog[open]')) return;
      dialog.current.showModal();
      try { sessionStorage.setItem(VISIT_KEY, '1'); } catch { /* Keep close available without storage. */ }
    }, 5000);
    return () => window.clearTimeout(timer);
  }, []);
  const close = () => dialog.current?.close();
  return (
    <dialog ref={dialog} className="christmas-promo" aria-labelledby="christmas-title" aria-describedby="christmas-description" onClick={event => { if (event.target === dialog.current) close(); }}>
      <div className="christmas-promo-content">
        <button className="christmas-close" onClick={close} aria-label="Close Christmas offer" autoFocus>×</button>
        <div className="christmas-stars" aria-hidden="true">✧ · ✦ · ✧</div>
        <p className="christmas-eyebrow">A LITTLE CHRISTMAS MAGIC</p>
        <h2 id="christmas-title">Ready for your<br />Christmas mini session?</h2>
        <p id="christmas-description">Capture a little Christmas magic with a festive photo session.</p>
        <p className="christmas-price">From AUD 200 <span>+ GST</span></p>
        <a className="christmas-enquire" href={`https://wa.me/61468704268?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" onClick={close}>Enquire via WhatsApp <span aria-hidden="true">↗</span></a>
        <button className="christmas-later" onClick={close}>Maybe later</button>
      </div>
    </dialog>
  );
}
