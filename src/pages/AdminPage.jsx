import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { formatTime, formatDate, formatCurrency, generateReferenceCode, calculatePrice, calculateSurcharges, SHOOT_TYPES } from '../lib/booking';
import { getSpaces } from '../lib/availability';
import '../booking.css';

const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || 'ninelives2026';

// ── Auth Guard ───────────────────────────────────────────────────────────────
function LoginScreen({ onLogin }) {
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const submit = e => {
    e.preventDefault();
    if (pw === ADMIN_PASSWORD) onLogin();
    else setErr('Incorrect password.');
  };
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 360, padding: 40, background: '#fff', borderRadius: 20, border: '1px solid var(--rule)', boxShadow: 'var(--shadow-md)' }}>
        <img src="/images/Logo_black.svg" alt="Nine Lives Studio" style={{ height: 28, marginBottom: 32 }} />
        <h2 style={{ fontFamily: 'Poppins', fontSize: 22, fontWeight: 500, marginBottom: 24 }}>Admin Panel</h2>
        <form onSubmit={submit}>
          <div className="bs-field" style={{ marginBottom: 20 }}>
            <label className="bs-label-field">Password</label>
            <input type="password" className="bs-input" value={pw} onChange={e => setPw(e.target.value)} autoFocus />
          </div>
          {err && <p style={{ color: 'var(--red-full)', fontSize: 13, marginBottom: 12 }}>{err}</p>}
          <button className="btn-primary full-width" type="submit">Sign In</button>
        </form>
      </div>
    </div>
  );
}

// ── Booking Row (desktop table) + Mobile Card ───────────────────────────────
// Mobile card: compact single-line per booking
function BookingCard({ b, spaces, onSelect }) {
  const space = spaces.find(s => s.id === b.space_id);
  const statusCls = b.status === 'confirmed' ? 'badge-available' : b.status === 'pending' ? 'badge-partial' : 'badge-full';
  const isDayClose = b.booking_type === 'day_close';
  const typeCls = b.booking_type === 'online' ? 'badge-confirmed' : isDayClose ? 'badge-close' : b.is_admin_block ? 'badge-block' : 'badge-walkin';
  const typeLabel = isDayClose ? 'Close' : b.is_admin_block ? 'Block' : b.booking_type === 'online' ? 'Online' : 'Walk-in';
  const spaceName = isDayClose ? 'All Spaces' : space?.name;
  const spaceColor = isDayClose ? '#374151' : space?.color_hex;
  return (
    <div
      className="admin-mobile-card"
      onClick={() => onSelect(b)}
      style={{
        background: '#fff', border: '1.5px solid var(--rule)', borderRadius: 14,
        padding: '14px 16px', marginBottom: 10, cursor: 'pointer',
        transition: 'box-shadow 0.15s, border-color 0.15s',
        borderLeft: `4px solid ${space?.color_hex || 'var(--rule)'}`,
      }}
      onTouchStart={e => e.currentTarget.style.boxShadow = 'var(--shadow-md)'}
      onTouchEnd={e => e.currentTarget.style.boxShadow = ''}
    >
      {/* Row 1: date+time and badges */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
        <div>
          <span style={{ fontSize: 14, fontWeight: 600 }}>{b.booking_date}</span>
          <span style={{ fontSize: 12, color: 'var(--ink-muted)', marginLeft: 8 }}>
            {b.start_time?.slice(0,5)}–{b.end_time?.slice(0,5)}
          </span>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <span className={`badge ${typeCls}`}>{typeLabel}</span>
          <span className={`badge ${statusCls}`}>{b.status}</span>
        </div>
      </div>
      {/* Row 2: space dot + name, client, total */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: space?.color_hex, flexShrink: 0 }} />
          <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>{space?.name}</span>
          {b.client_name && <span style={{ fontSize: 13, color: 'var(--ink)', fontWeight: 500, marginLeft: 6 }}>· {b.client_name}</span>}
        </div>
        {b.total_price ? <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--terracotta)' }}>{formatCurrency(b.total_price)}</span> : null}
      </div>
    </div>
  );
}

// Desktop table row
function BookingRow({ b, spaces, onSelect }) {
  const space = spaces.find(s => s.id === b.space_id);
  const isDayClose = b.booking_type === 'day_close';
  const typeCls = b.booking_type === 'online' ? 'badge-confirmed' : isDayClose ? 'badge-close' : b.is_admin_block ? 'badge-block' : 'badge-walkin';
  const typeLabel = isDayClose ? 'Close' : b.is_admin_block ? 'Block' : b.booking_type === 'online' ? 'Online' : 'Walk-in';
  const spaceName = isDayClose ? 'All Spaces' : space?.name;
  const spaceColor = isDayClose ? '#374151' : space?.color_hex;
  return (
    <tr className="admin-desktop-row" onClick={() => onSelect(b)} style={{ cursor: 'pointer', borderBottom: '1px solid var(--rule)' }}
      onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-alt)'}
      onMouseLeave={e => e.currentTarget.style.background = ''}>
      <td data-label="Date" style={{ padding: '12px 16px', fontSize: 14 }}>{b.booking_date}</td>
      <td data-label="Time" style={{ padding: '12px 8px', fontSize: 13 }}>{b.start_time?.slice(0,5)}–{b.end_time?.slice(0,5)}</td>
      <td data-label="Space" style={{ padding: '12px 8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: spaceColor }} />
          <span style={{ fontSize: 13 }}>{spaceName}</span>
        </div>
      </td>
      <td data-label="Client" style={{ padding: '12px 8px', fontSize: 13 }}>{b.client_name || '—'}</td>
      <td data-label="Shoot" style={{ padding: '12px 8px', fontSize: 13 }}>{b.shoot_type || '—'}</td>
      <td data-label="Duration" style={{ padding: '12px 8px', fontSize: 13 }}>{b.duration_hours}h</td>
      <td data-label="Total" style={{ padding: '12px 8px', fontSize: 13 }}>{b.total_price ? formatCurrency(b.total_price) : '—'}</td>
      <td data-label="Type" style={{ padding: '12px 8px' }}><span className={`badge ${typeCls}`}>{typeLabel}</span></td>
      <td data-label="Status" style={{ padding: '12px 8px' }}><span className={`badge ${b.status === 'confirmed' ? 'badge-available' : b.status === 'pending' ? 'badge-partial' : 'badge-full'}`}>{b.status}</span></td>
    </tr>
  );
}

// ── Booking Detail Panel ─────────────────────────────────────────────────────
function DetailPanel({ booking, spaces, onClose, onUpdate }) {
  const [cancelling, setCancelling] = useState(false);
  const [deleting, setDeleting] = useState(false);
  if (!booking) return null;
  const space = spaces.find(s => s.id === booking.space_id);

  // Remove event from Google Calendar if we have an event ID
  const syncCalendarRemove = async (calEventId) => {
    if (!calEventId) return;
    try {
      await fetch('https://ecrrwozzlrciyvldogtc.supabase.co/functions/v1/send-booking-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete', calendar_event_id: calEventId }),
      });
    } catch (e) { console.warn('Calendar sync failed:', e); }
  };

  const cancel = async () => {
    if (!confirm('Cancel this booking? It will remain in the list as cancelled.')) return;
    setCancelling(true);
    await syncCalendarRemove(booking.calendar_event_id);
    const { error } = await supabase.from('bookings').update({ status: 'cancelled' }).eq('id', booking.id);
    if (error) { alert(error.message); setCancelling(false); return; }
    onUpdate();
    onClose();
    setCancelling(false);
  };

  const deleteBooking = async () => {
    if (!confirm('Permanently DELETE this booking? This cannot be undone.')) return;
    setDeleting(true);
    await syncCalendarRemove(booking.calendar_event_id);
    const { error } = await supabase.from('bookings').delete().eq('id', booking.id);
    if (error) { alert(error.message); setDeleting(false); return; }
    onUpdate();
    onClose();
    setDeleting(false);
  };

  const infoRows = [
    ['Reference', booking.reference_code],
    ['Space', space?.name],
    ['Date', booking.booking_date],
    ['Time', `${booking.start_time?.slice(0,5)} – ${booking.end_time?.slice(0,5)}`],
    ['Duration', `${booking.duration_hours}h`],
    ['Client', booking.client_name],
    ['Email', booking.client_email],
    ['Phone', booking.client_phone],
    ['Company', booking.company_name],
    ['Shoot Type', booking.shoot_type],
    ['Type', booking.is_admin_block ? 'Admin Block' : booking.booking_type],
    ['Status', booking.status],
  ].filter(([,v]) => v);

  const pricingRows = [
    ['Base Price', booking.base_price ? formatCurrency(booking.base_price) : null],
    ['Weekend Surcharge', booking.surcharge_weekend > 0 ? formatCurrency(booking.surcharge_weekend) : null],
    ['After-hours Surcharge', booking.surcharge_afterhours > 0 ? formatCurrency(booking.surcharge_afterhours) : null],
    ['Public Holiday', booking.surcharge_holiday > 0 ? formatCurrency(booking.surcharge_holiday) : null],
    ['Backdrop Add-on', booking.addon_backdrop ? formatCurrency(booking.addon_backdrop_price || 0) + (booking.addon_backdrop_color ? ` (${booking.addon_backdrop_color})` : '') : null],
  ].filter(([,v]) => v);

  const addonRows = [
    booking.addon_gear_requested ? ['🎛 Gear Rentals', booking.addon_gear_notes || 'Requested — no notes'] : null,
    booking.addon_styling_requested ? ['💄 Styling / Catering', booking.addon_styling_notes || 'Requested — no notes'] : null,
  ].filter(Boolean);

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ background: '#fff', borderRadius: 20, padding: 36, width: '100%', maxWidth: 540, maxHeight: '90vh', overflowY: 'auto', position: 'relative' }}>
        <button onClick={onClose} style={{ position: 'absolute', top: 20, right: 20, background: 'none', border: 'none', fontSize: 24, cursor: 'pointer' }}>✕</button>
        <h3 style={{ fontFamily: 'Poppins', fontSize: 20, fontWeight: 500, marginBottom: 24 }}>Booking Detail</h3>

        {/* Info rows */}
        {infoRows.map(([k, v]) => (
          <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid var(--rule)', fontSize: 14 }}>
            <span style={{ color: 'var(--ink-muted)' }}>{k}</span>
            <span style={{ fontWeight: 500, textAlign: 'right', maxWidth: '60%' }}>{v}</span>
          </div>
        ))}

        {/* Pricing section */}
        {pricingRows.length > 0 && (
          <div style={{ marginTop: 20 }}>
            <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--ink-muted)', marginBottom: 8 }}>Pricing</div>
            {pricingRows.map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--rule)', fontSize: 14 }}>
                <span style={{ color: 'var(--ink-muted)' }}>{k}</span>
                <span style={{ fontWeight: 500 }}>{v}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0 0', marginTop: 4, borderTop: '2px solid var(--ink)', fontSize: 15, fontWeight: 600 }}>
              <span>Total</span>
              <span style={{ color: 'var(--terracotta)' }}>
                {booking.total_price ? `${formatCurrency(booking.total_price)} excl. GST` : booking.is_admin_block ? 'N/A' : 'Walk-in'}
              </span>
            </div>
          </div>
        )}

        {/* Add-ons section */}
        {addonRows.length > 0 && (
          <div style={{ marginTop: 20, padding: 16, background: '#FEF3C7', borderRadius: 12, border: '1px solid #fde68a' }}>
            <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#92400E', marginBottom: 10 }}>⚡ Add-on Requests</div>
            {addonRows.map(([k, v]) => (
              <div key={k} style={{ marginBottom: 8 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#78350f' }}>{k}</div>
                <div style={{ fontSize: 13, color: '#92400E', marginTop: 2 }}>{v}</div>
              </div>
            ))}
          </div>
        )}
        {booking.admin_block_reason && (
          <div style={{ marginTop: 12, padding: 12, background: 'var(--bg-alt)', borderRadius: 8, fontSize: 13 }}>
            <strong>Block reason:</strong> {booking.admin_block_reason}{booking.admin_block_note ? ` — ${booking.admin_block_note}` : ''}
          </div>
        )}
        {booking.status !== 'cancelled' && (
          <button className="btn-primary" style={{ marginTop: 24, background: '#c0392b', width: '100%' }}
            onClick={cancel} disabled={cancelling}>
            {cancelling ? 'Cancelling…' : 'Cancel Booking'}
          </button>
        )}
        <button
          onClick={deleteBooking}
          disabled={deleting}
          style={{
            marginTop: 10, width: '100%', padding: '12px', borderRadius: 'var(--radius-pill)',
            border: '1.5px solid #c0392b', background: 'transparent',
            color: '#c0392b', fontFamily: 'var(--font)', fontWeight: 500, fontSize: 14,
            cursor: 'pointer', transition: 'background 0.2s, color 0.2s',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = '#c0392b'; e.currentTarget.style.color = '#fff'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#c0392b'; }}
        >
          {deleting ? 'Deleting…' : '🗑 Delete Permanently'}
        </button>
      </div>
    </div>
  );
}

// ── New Walk-in Form ─────────────────────────────────────────────────────────
function WalkinForm({ spaces, onClose, onSaved }) {
  const [form, setForm] = useState({ spaceId: '', date: '', startHour: '', duration: 2, name: '', phone: '', email: '', shootType: '' });
  const [saving, setSaving] = useState(false);
  const upd = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const save = async e => {
    e.preventDefault();
    setSaving(true);
    const space = spaces.find(s => s.id === form.spaceId);
    const sh = Number(form.startHour);
    const eh = sh + Number(form.duration);
    const surcharges = calculateSurcharges(form.date, sh, eh);
    const base = calculatePrice(space, Number(form.duration));
    try {
      const { error } = await supabase.from('bookings').insert({
        reference_code: generateReferenceCode(),
        space_id: form.spaceId,
        client_name: form.name, client_phone: form.phone || null, client_email: form.email || null,
        shoot_type: form.shootType || null,
        booking_date: form.date,
        start_time: `${String(sh).padStart(2,'0')}:00:00`,
        end_time: `${String(eh).padStart(2,'0')}:00:00`,
        duration_hours: form.duration,
        base_price: base,
        surcharge_weekend: surcharges.weekend, surcharge_afterhours: surcharges.afterhours, surcharge_holiday: surcharges.holiday,
        total_price: base + surcharges.total,
        booking_type: 'walkin', status: 'confirmed',
      });
      if (error) throw error;
      onSaved(); onClose();
    } catch (err) { alert(err.message); }
    finally { setSaving(false); }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 200, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', padding: 0, overflowY: 'auto' }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ background: '#fff', borderRadius: '20px 20px 0 0', padding: '28px 24px 40px', width: '100%', maxWidth: 520, maxHeight: '92vh', overflowY: 'auto', position: 'relative', WebkitOverflowScrolling: 'touch' }}>
        <button onClick={onClose} style={{ position: 'absolute', top: 20, right: 20, background: 'none', border: 'none', fontSize: 24, cursor: 'pointer' }}>✕</button>
        <h3 style={{ fontFamily: 'Poppins', fontSize: 20, fontWeight: 500, marginBottom: 24 }}>Add Walk-in Booking</h3>
        <form onSubmit={save}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="bs-field">
              <label className="bs-label-field">Space *</label>
              <select className="bs-select" required value={form.spaceId} onChange={upd('spaceId')}>
                <option value="">Select space…</option>
                {spaces.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div className="admin-form-grid">
              <div className="bs-field">
                <label className="bs-label-field">Date *</label>
                <input type="date" className="bs-input" required value={form.date} onChange={upd('date')} />
              </div>
              <div className="bs-field">
                <label className="bs-label-field">Start Hour *</label>
                <select className="bs-select" required value={form.startHour} onChange={upd('startHour')}>
                  <option value="">Hour…</option>
                  {Array.from({length:13},(_,i)=>8+i).map(h => <option key={h} value={h}>{formatTime(h)}</option>)}
                </select>
              </div>
            </div>
            <div className="bs-field">
              <label className="bs-label-field">Duration (hours) *</label>
              <select className="bs-select" value={form.duration} onChange={upd('duration')}>
                {[2,3,4,5,6,7,8].map(d => <option key={d} value={d}>{d}h</option>)}
              </select>
            </div>
            <div className="bs-field">
              <label className="bs-label-field">Client Name *</label>
              <input className="bs-input" required value={form.name} onChange={upd('name')} placeholder="Jane Smith" />
            </div>
            <div className="admin-form-grid">
              <div className="bs-field">
                <label className="bs-label-field">Phone</label>
                <input className="bs-input" value={form.phone} onChange={upd('phone')} />
              </div>
              <div className="bs-field">
                <label className="bs-label-field">Email</label>
                <input type="email" className="bs-input" value={form.email} onChange={upd('email')} />
              </div>
            </div>
            <div className="bs-field">
              <label className="bs-label-field">Shoot Type</label>
              <select className="bs-select" value={form.shootType} onChange={upd('shootType')}>
                <option value="">Optional…</option>
                {SHOOT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <button className="btn-primary full-width" style={{ marginTop: 24 }} type="submit" disabled={saving}>
            {saving ? 'Saving…' : 'Add Walk-in Booking'}
          </button>
        </form>
      </div>
    </div>
  );
}

// ── Block Space Form ─────────────────────────────────────────────────────────
function BlockForm({ spaces, onClose, onSaved }) {
  // blockMode: 'slot' = bloquear franja horaria específica | 'day' = cerrar día(s) completo(s)
  const [blockMode, setBlockMode] = useState('slot');
  // Para modo 'slot': un solo espacio, fecha, hora, duración
  const [form, setForm] = useState({ spaceId: '', date: '', startHour: '', duration: 2, reason: 'maintenance', note: '' });
  // Para modo 'day': rango de fechas, qué días de la semana, qué espacios
  const [dayForm, setDayForm] = useState({ dateFrom: '', dateTo: '', dayFilter: 'all', spaceScope: 'single', spaceId: '', reason: 'closed', note: '' });
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState([]);

  const upd = k => e => setForm(f => ({ ...f, [k]: e.target.value }));
  const updDay = k => e => setDayForm(f => ({ ...f, [k]: e.target.value }));

  // Generar preview de días que se van a cerrar
  useEffect(() => {
    if (blockMode !== 'day' || !dayForm.dateFrom || !dayForm.dateTo) { setPreview([]); return; }
    const from = new Date(dayForm.dateFrom + 'T00:00:00');
    const to   = new Date(dayForm.dateTo   + 'T00:00:00');
    if (to < from) { setPreview([]); return; }
    const days = [];
    for (let d = new Date(from); d <= to; d.setDate(d.getDate() + 1)) {
      const dow = d.getDay(); // 0=Dom, 6=Sáb
      if (dayForm.dayFilter === 'weekdays' && (dow === 0 || dow === 6)) continue;
      if (dayForm.dayFilter === 'weekends' && dow !== 0 && dow !== 6) continue;
      days.push(d.toISOString().slice(0, 10));
    }
    setPreview(days);
  }, [blockMode, dayForm.dateFrom, dayForm.dateTo, dayForm.dayFilter]);

  // ── Guardar bloqueo de franja horaria (modo existente) ───────────────────
  const saveSlot = async e => {
    e.preventDefault();
    setSaving(true);
    const sh = Number(form.startHour);
    const eh = sh + Number(form.duration);
    const space = spaces.find(s => s.id === form.spaceId);
    try {
      const base = {
        booking_date: form.date,
        start_time: `${String(sh).padStart(2,'0')}:00:00`,
        end_time:   `${String(eh).padStart(2,'0')}:00:00`,
        duration_hours: form.duration,
        base_price: 0, total_price: 0,
        booking_type: 'admin_block', status: 'confirmed',
        is_admin_block: true,
        admin_block_reason: form.reason,
        admin_block_note: form.note || null,
      };
      const inserts = [{ ...base, reference_code: generateReferenceCode(), space_id: form.spaceId }];
      if (space?.slug === 'full-studio') {
        ['studio-hire','cyclorama'].forEach(slug => {
          const s = spaces.find(x => x.slug === slug);
          if (s) inserts.push({ ...base, reference_code: generateReferenceCode(), space_id: s.id });
        });
      }
      const { error } = await supabase.from('bookings').insert(inserts);
      if (error) throw error;
      onSaved(); onClose();
    } catch (err) { alert(err.message); }
    finally { setSaving(false); }
  };

  // ── Guardar cierre de días completos ────────────────────────────────────
  const saveDays = async e => {
    e.preventDefault();
    if (preview.length === 0) { alert('No days in the selected range with that filter.'); return; }
    if (!confirm(`Close ${preview.length} day(s)? This will create full-day blocks.`)) return;
    setSaving(true);
    try {
      // Determinar qué espacios bloquear
      let spaceIds = [];
      if (dayForm.spaceScope === 'all') {
        spaceIds = spaces.map(s => s.id);
      } else {
        const space = spaces.find(s => s.id === dayForm.spaceId);
        spaceIds = [dayForm.spaceId];
        if (space?.slug === 'full-studio') {
          ['studio-hire','cyclorama'].forEach(slug => {
            const s = spaces.find(x => x.slug === slug);
            if (s && !spaceIds.includes(s.id)) spaceIds.push(s.id);
          });
        }
      }
      // Construir todos los inserts (una fila por día × por espacio)
      const inserts = [];
      for (const dateStr of preview) {
        for (const spaceId of spaceIds) {
          inserts.push({
            reference_code: generateReferenceCode(),
            space_id: spaceId,
            booking_date: dateStr,
            start_time: '08:00:00',
            end_time:   '21:00:00',
            duration_hours: 13,
            base_price: 0, total_price: 0,
            booking_type: dayForm.spaceScope === 'all' ? 'day_close' : 'admin_block', status: 'confirmed',
            is_admin_block: true,
            admin_block_reason: dayForm.reason,
            admin_block_note: dayForm.note || null,
          });
        }
      }
      // Insertar en lotes de 50 para evitar límites
      for (let i = 0; i < inserts.length; i += 50) {
        const { error } = await supabase.from('bookings').insert(inserts.slice(i, i + 50));
        if (error) throw error;
      }
      onSaved(); onClose();
    } catch (err) { alert(err.message); }
    finally { setSaving(false); }
  };

  const DAY_NAMES = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const previewLabel = preview.map(d => {
    const dt = new Date(d + 'T00:00:00');
    return `${DAY_NAMES[dt.getDay()]} ${d}`;
  });

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 200, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', padding: '0', overflowY: 'auto' }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ background: '#fff', borderRadius: '20px 20px 0 0', padding: '28px 24px 40px', width: '100%', maxWidth: 520, maxHeight: '92vh', overflowY: 'auto', position: 'relative', WebkitOverflowScrolling: 'touch' }}>
        <button onClick={onClose} style={{ position: 'absolute', top: 20, right: 20, background: 'none', border: 'none', fontSize: 24, cursor: 'pointer' }}>✕</button>
        <h3 style={{ fontFamily: 'Poppins', fontSize: 20, fontWeight: 500, marginBottom: 20 }}>Block / Close</h3>

        {/* Mode toggle */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 24, background: 'var(--bg-alt)', borderRadius: 12, padding: 4 }}>
          {[['slot','🕐 Time Slot'],['day','📅 Close Day(s)']].map(([m, label]) => (
            <button key={m} type="button" onClick={() => setBlockMode(m)}
              style={{
                flex: 1, padding: '10px 8px', borderRadius: 10, border: 'none', cursor: 'pointer',
                fontFamily: 'var(--font)', fontSize: 13, fontWeight: 500, transition: 'all 0.15s',
                background: blockMode === m ? 'var(--ink)' : 'transparent',
                color: blockMode === m ? '#f3f1e8' : 'var(--ink-muted)',
              }}>
              {label}
            </button>
          ))}
        </div>

        {/* ── MODO FRANJA HORARIA (original) ── */}
        {blockMode === 'slot' && (
          <form onSubmit={saveSlot}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="bs-field">
                <label className="bs-label-field">Space *</label>
                <select className="bs-select" required value={form.spaceId} onChange={upd('spaceId')}>
                  <option value="">Select…</option>
                  {spaces.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div className="admin-form-grid">
                <div className="bs-field">
                  <label className="bs-label-field">Date *</label>
                  <input type="date" className="bs-input" required value={form.date} onChange={upd('date')} />
                </div>
                <div className="bs-field">
                  <label className="bs-label-field">Start *</label>
                  <select className="bs-select" required value={form.startHour} onChange={upd('startHour')}>
                    <option value="">Hour…</option>
                    {Array.from({length:13},(_,i)=>8+i).map(h => <option key={h} value={h}>{formatTime(h)}</option>)}
                  </select>
                </div>
              </div>
              <div className="bs-field">
                <label className="bs-label-field">Duration (hours) *</label>
                <select className="bs-select" value={form.duration} onChange={upd('duration')}>
                  {[1,2,3,4,5,6,7,8,9,10,11,12,13].map(d => <option key={d} value={d}>{d}h</option>)}
                </select>
              </div>
              <div className="bs-field">
                <label className="bs-label-field">Reason *</label>
                <select className="bs-select" required value={form.reason} onChange={upd('reason')}>
                  <option value="maintenance">Maintenance</option>
                  <option value="private_event">Private Event</option>
                  <option value="staff_use">Staff Use</option>
                  <option value="closed">Closed</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="bs-field">
                <label className="bs-label-field">Note (optional)</label>
                <input className="bs-input" value={form.note} onChange={upd('note')} />
              </div>
            </div>
            <button className="btn-primary full-width" style={{ marginTop: 24 }} type="submit" disabled={saving}>
              {saving ? 'Saving…' : 'Block Space'}
            </button>
          </form>
        )}

        {/* ── MODO CERRAR DÍAS ── */}
        {blockMode === 'day' && (
          <form onSubmit={saveDays}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

              {/* Rango de fechas */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="bs-field">
                  <label className="bs-label-field">From *</label>
                  <input type="date" className="bs-input" required value={dayForm.dateFrom} onChange={updDay('dateFrom')} />
                </div>
                <div className="bs-field">
                  <label className="bs-label-field">To *</label>
                  <input type="date" className="bs-input" required value={dayForm.dateTo} onChange={updDay('dateTo')}
                    min={dayForm.dateFrom} />
                </div>
              </div>

              {/* Filtro de días */}
              <div className="bs-field">
                <label className="bs-label-field">Days of the week to close *</label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 6 }}>
                  {[
                    ['all',      '📅 All days'],
                    ['weekdays', '🗓 Weekdays only (Mon–Fri)'],
                    ['weekends', '🏖 Weekends only (Sat–Sun)'],
                  ].map(([val, label]) => (
                    <button key={val} type="button"
                      onClick={() => setDayForm(f => ({ ...f, dayFilter: val }))}
                      style={{
                        padding: '8px 14px', borderRadius: 20, border: '1.5px solid',
                        cursor: 'pointer', fontFamily: 'var(--font)', fontSize: 12, fontWeight: 500,
                        transition: 'all 0.15s',
                        borderColor: dayForm.dayFilter === val ? 'var(--ink)' : 'var(--rule)',
                        background: dayForm.dayFilter === val ? 'var(--ink)' : 'transparent',
                        color: dayForm.dayFilter === val ? '#f3f1e8' : 'var(--ink-muted)',
                      }}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Alcance de espacios */}
              <div className="bs-field">
                <label className="bs-label-field">Spaces to block *</label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 6 }}>
                  {[
                    ['all',    '🏢 All spaces'],
                    ['single', '📍 Specific space'],
                  ].map(([val, label]) => (
                    <button key={val} type="button"
                      onClick={() => setDayForm(f => ({ ...f, spaceScope: val }))}
                      style={{
                        padding: '8px 14px', borderRadius: 20, border: '1.5px solid',
                        cursor: 'pointer', fontFamily: 'var(--font)', fontSize: 12, fontWeight: 500,
                        transition: 'all 0.15s',
                        borderColor: dayForm.spaceScope === val ? 'var(--ink)' : 'var(--rule)',
                        background: dayForm.spaceScope === val ? 'var(--ink)' : 'transparent',
                        color: dayForm.spaceScope === val ? '#f3f1e8' : 'var(--ink-muted)',
                      }}>
                      {label}
                    </button>
                  ))}
                </div>
                {dayForm.spaceScope === 'single' && (
                  <select className="bs-select" required style={{ marginTop: 10 }}
                    value={dayForm.spaceId} onChange={updDay('spaceId')}>
                    <option value="">Select space…</option>
                    {spaces.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                )}
              </div>

              {/* Motivo */}
              <div className="bs-field">
                <label className="bs-label-field">Reason *</label>
                <select className="bs-select" required value={dayForm.reason} onChange={updDay('reason')}>
                  <option value="closed">Closed / Studio Closed</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="private_event">Private Event</option>
                  <option value="holiday">Public Holiday</option>
                  <option value="staff_use">Staff Use</option>
                  <option value="other">Other</option>
                </select>
              </div>

              {/* Nota */}
              <div className="bs-field">
                <label className="bs-label-field">Note (optional)</label>
                <input className="bs-input" value={dayForm.note} onChange={updDay('note')}
                  placeholder="e.g. Christmas, annual maintenance…" />
              </div>

              {/* Preview de días */}
              {preview.length > 0 && (
                <div style={{ background: '#F0FDF4', border: '1px solid #86EFAC', borderRadius: 12, padding: 14 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#166534', marginBottom: 8, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                    ✅ {preview.length} day(s) to close
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {previewLabel.slice(0, 20).map(d => (
                      <span key={d} style={{ fontSize: 11, background: '#DCFCE7', color: '#166534', padding: '3px 8px', borderRadius: 8, fontWeight: 500 }}>{d}</span>
                    ))}
                    {previewLabel.length > 20 && (
                      <span style={{ fontSize: 11, color: '#166534', padding: '3px 8px' }}>+{previewLabel.length - 20} more…</span>
                    )}
                  </div>
                </div>
              )}
              {dayForm.dateFrom && dayForm.dateTo && preview.length === 0 && (
                <div style={{ background: '#FEF2F2', border: '1px solid #FCA5A5', borderRadius: 12, padding: 12, fontSize: 13, color: '#991B1B' }}>
                  ⚠ No days match the selected range and filter.
                </div>
              )}
            </div>

            <button className="btn-primary full-width"
              style={{ marginTop: 24, background: preview.length === 0 ? undefined : 'var(--ink)' }}
              type="submit" disabled={saving || preview.length === 0 || (dayForm.spaceScope === 'single' && !dayForm.spaceId)}>
              {saving ? 'Saving…' : `Close ${preview.length > 0 ? preview.length + ' day(s)' : 'days'}`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

// ── Stats Panel ──────────────────────────────────────────────────────────────
function StatsPanel({ bookings, spaces }) {
  const [period, setPeriod] = useState('month'); // 'month' | '3m' | 'year' | 'all'

  const now = new Date();
  const periodStart = (() => {
    if (period === 'month') return new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0,10);
    if (period === '3m')    return new Date(now.getFullYear(), now.getMonth()-2, 1).toISOString().slice(0,10);
    if (period === 'year')  return new Date(now.getFullYear(), 0, 1).toISOString().slice(0,10);
    return '2000-01-01';
  })();

  const real = bookings.filter(b =>
    !b.is_admin_block && b.status !== 'cancelled' &&
    b.booking_date >= periodStart
  );

  // ── KPIs ────────────────────────────────────────────────────────────────────
  const totalRevenue = real.reduce((s,b) => s+(Number(b.total_price)||0), 0);
  const totalBookings = real.length;
  const totalHours = real.reduce((s,b) => s+(Number(b.duration_hours)||0), 0);
  const avgValue = totalBookings ? totalRevenue / totalBookings : 0;
  const onlineCount = real.filter(b => b.booking_type==='online').length;
  const walkinCount = real.filter(b => b.booking_type==='walkin').length;

  // ── Revenue by month (last 6 months) ────────────────────────────────────────
  const monthlyData = (() => {
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth()-i, 1);
      const key = d.toISOString().slice(0,7);
      const label = d.toLocaleDateString('en-AU', { month: 'short', year: '2-digit' });
      const rev = bookings
        .filter(b => !b.is_admin_block && b.status!=='cancelled' && b.booking_date?.slice(0,7)===key)
        .reduce((s,b) => s+(Number(b.total_price)||0), 0);
      const cnt = bookings.filter(b => !b.is_admin_block && b.status!=='cancelled' && b.booking_date?.slice(0,7)===key).length;
      months.push({ key, label, rev, cnt });
    }
    return months;
  })();
  const maxRev = Math.max(...monthlyData.map(m => m.rev), 1);

  // ── By space ────────────────────────────────────────────────────────────────
  const bySpace = spaces.map(s => {
    const sb = real.filter(b => b.space_id === s.id);
    return { name: s.name, color: s.color_hex, count: sb.length, rev: sb.reduce((a,b)=>a+(Number(b.total_price)||0),0) };
  }).filter(s => s.count > 0).sort((a,b) => b.count - a.count);
  const maxSpaceCount = Math.max(...bySpace.map(s => s.count), 1);

  // ── By shoot type ───────────────────────────────────────────────────────────
  const byShoot = (() => {
    const map = {};
    real.forEach(b => { if (b.shoot_type) { map[b.shoot_type] = (map[b.shoot_type]||0)+1; } });
    return Object.entries(map).sort((a,b)=>b[1]-a[1]).slice(0,6);
  })();
  const maxShoot = Math.max(...byShoot.map(([,c])=>c), 1);

  // ── Peak hours ──────────────────────────────────────────────────────────────
  const peakHours = (() => {
    const map = {};
    real.forEach(b => {
      if (b.start_time) {
        const h = parseInt(b.start_time);
        map[h] = (map[h]||0)+1;
      }
    });
    const hours = Array.from({length:13},(_,i)=>8+i);
    const maxH = Math.max(...hours.map(h=>map[h]||0), 1);
    return { data: hours.map(h=>({ h, cnt: map[h]||0 })), max: maxH };
  })();

  // ── Top clients ─────────────────────────────────────────────────────────────
  const topClients = (() => {
    const map = {};
    real.forEach(b => {
      if (!b.client_name) return;
      if (!map[b.client_name]) map[b.client_name] = { name: b.client_name, count: 0, rev: 0 };
      map[b.client_name].count++;
      map[b.client_name].rev += Number(b.total_price)||0;
    });
    return Object.values(map).sort((a,b)=>b.count-a.count).slice(0,5);
  })();

  // ── Styles helpers ───────────────────────────────────────────────────────────
  const card = { background:'#fff', border:'1px solid var(--rule)', borderRadius:16, padding:'20px 24px' };
  const label11 = { fontSize:11, fontWeight:600, letterSpacing:'0.1em', textTransform:'uppercase', color:'var(--ink-muted)', marginBottom:16 };
  const kpiStyle = { textAlign:'center', padding:'20px 16px' };

  const PERIODS = [['month','This month'],['3m','Last 3m'],['year','This year'],['all','All time']];

  return (
    <div>
      {/* Period selector */}
      <div style={{ display:'flex', gap:8, marginBottom:28, flexWrap:'wrap', alignItems:'center', justifyContent:'space-between' }}>
        <h2 style={{ fontFamily:'Poppins', fontSize:20, fontWeight:500, margin:0 }}>Analytics</h2>
        <div style={{ display:'flex', gap:6, background:'var(--bg-alt)', borderRadius:10, padding:4 }}>
          {PERIODS.map(([p,l]) => (
            <button key={p} onClick={() => setPeriod(p)}
              style={{ padding:'7px 14px', borderRadius:8, border:'none', cursor:'pointer', fontFamily:'var(--font)', fontSize:12, fontWeight:500, transition:'all 0.15s',
                background: period===p ? 'var(--ink)' : 'transparent',
                color: period===p ? '#f3f1e8' : 'var(--ink-muted)' }}>
              {l}
            </button>
          ))}
        </div>
      </div>

      {/* KPI row */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(140px,1fr))', gap:12, marginBottom:24 }}>
        {[
          ['💰', 'Revenue', formatCurrency(totalRevenue), '#b45309'],
          ['📋', 'Bookings', totalBookings, 'var(--ink)'],
          ['⏱', 'Hours Booked', `${totalHours}h`, 'var(--ink)'],
          ['📊', 'Avg. Booking', formatCurrency(avgValue), 'var(--ink)'],
          ['🌐', 'Online', onlineCount, 'var(--ink)'],
          ['🚶', 'Walk-ins', walkinCount, 'var(--ink)'],
        ].map(([icon,lbl,val,color]) => (
          <div key={lbl} style={{ ...card, ...kpiStyle }}>
            <div style={{ fontSize:22, marginBottom:6 }}>{icon}</div>
            <div style={{ fontSize:22, fontWeight:600, color, marginBottom:4 }}>{val}</div>
            <div style={{ fontSize:11, color:'var(--ink-muted)' }}>{lbl}</div>
          </div>
        ))}
      </div>

      {/* Revenue bar chart */}
      <div style={{ ...card, marginBottom:20 }}>
        <div style={label11}>Revenue — last 6 months (excl. GST)</div>
        <div style={{ display:'flex', alignItems:'flex-end', gap:8, height:120 }}>
          {monthlyData.map(m => (
            <div key={m.key} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:4 }}>
              <div style={{ fontSize:10, color:'var(--ink-muted)', fontWeight:500 }}>
                {m.rev > 0 ? `$${Math.round(m.rev/100)*100 >= 1000 ? (m.rev/1000).toFixed(1)+'k' : Math.round(m.rev)}` : ''}
              </div>
              <div style={{ width:'100%', background:'var(--bg-alt)', borderRadius:6, overflow:'hidden', height:80, display:'flex', alignItems:'flex-end' }}>
                <div style={{ width:'100%', background:'var(--terracotta)', borderRadius:6,
                  height:`${Math.max((m.rev/maxRev)*100, m.rev>0?4:0)}%`,
                  transition:'height 0.4s ease', opacity: m.key === now.toISOString().slice(0,7) ? 1 : 0.7 }} />
              </div>
              <div style={{ fontSize:10, color:'var(--ink-muted)' }}>{m.label}</div>
              <div style={{ fontSize:10, color:'var(--ink-muted)', opacity:0.6 }}>{m.cnt>0?`${m.cnt}bk`:''}</div>
            </div>
          ))}
        </div>
      </div>

      {/* 2-col grid: Space breakdown + Shoot types */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:16 }} className="stats-grid-2">
        {/* By space */}
        <div style={card}>
          <div style={label11}>Bookings by space</div>
          {bySpace.length === 0 ? <p style={{ color:'var(--ink-muted)', fontSize:13 }}>No data yet.</p> : bySpace.map(s => (
            <div key={s.name} style={{ marginBottom:12 }}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4, fontSize:13 }}>
                <span style={{ display:'flex', alignItems:'center', gap:6 }}>
                  <span style={{ width:8, height:8, borderRadius:'50%', background:s.color, display:'inline-block' }}/>
                  {s.name}
                </span>
                <span style={{ fontWeight:600 }}>{s.count}</span>
              </div>
              <div style={{ height:6, background:'var(--bg-alt)', borderRadius:4, overflow:'hidden' }}>
                <div style={{ height:'100%', background:s.color, borderRadius:4, width:`${(s.count/maxSpaceCount)*100}%`, transition:'width 0.4s' }}/>
              </div>
              <div style={{ fontSize:11, color:'var(--ink-muted)', marginTop:2 }}>{formatCurrency(s.rev)}</div>
            </div>
          ))}
        </div>

        {/* By shoot type */}
        <div style={card}>
          <div style={label11}>Top shoot types</div>
          {byShoot.length === 0 ? <p style={{ color:'var(--ink-muted)', fontSize:13 }}>No data yet.</p> : byShoot.map(([type,cnt]) => (
            <div key={type} style={{ marginBottom:12 }}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4, fontSize:13 }}>
                <span style={{ overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', maxWidth:'75%' }}>{type}</span>
                <span style={{ fontWeight:600 }}>{cnt}</span>
              </div>
              <div style={{ height:6, background:'var(--bg-alt)', borderRadius:4, overflow:'hidden' }}>
                <div style={{ height:'100%', background:'#6366f1', borderRadius:4, width:`${(cnt/maxShoot)*100}%`, transition:'width 0.4s' }}/>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Peak hours */}
      <div style={{ ...card, marginBottom:16 }}>
        <div style={label11}>Peak start hours</div>
        <div style={{ display:'flex', alignItems:'flex-end', gap:4, height:80 }}>
          {peakHours.data.map(({ h, cnt }) => (
            <div key={h} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:3 }}>
              <div style={{ width:'100%', background:'var(--bg-alt)', borderRadius:4, overflow:'hidden', height:56, display:'flex', alignItems:'flex-end' }}>
                <div style={{ width:'100%', background:'#0ea5e9', borderRadius:4,
                  height:`${Math.max((cnt/peakHours.max)*100, cnt>0?6:0)}%`, transition:'height 0.4s' }}/>
              </div>
              <div style={{ fontSize:9, color:'var(--ink-muted)' }}>{h}h</div>
            </div>
          ))}
        </div>
      </div>

      {/* Top clients */}
      {topClients.length > 0 && (
        <div style={card}>
          <div style={label11}>Top clients</div>
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
            <thead>
              <tr style={{ background:'var(--bg-alt)' }}>
                {['Client','Bookings','Revenue'].map(h=>(
                  <th key={h} style={{ padding:'8px 10px', textAlign:'left', fontSize:11, fontWeight:600, letterSpacing:'0.06em', textTransform:'uppercase', color:'var(--ink-muted)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {topClients.map(c => (
                <tr key={c.name} style={{ borderBottom:'1px solid var(--rule)' }}>
                  <td style={{ padding:'10px 10px', fontWeight:500 }}>{c.name}</td>
                  <td style={{ padding:'10px 10px' }}>{c.count}</td>
                  <td style={{ padding:'10px 10px', color:'var(--terracotta)', fontWeight:600 }}>{formatCurrency(c.rev)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <style>{`@media(max-width:640px){.stats-grid-2{grid-template-columns:1fr!important}}`}</style>
    </div>
  );
}

// ── Main Admin Panel ─────────────────────────────────────────────────────────
export default function AdminPage() {
  const [authed, setAuthed] = useState(() => sessionStorage.getItem('nl_admin') === '1');
  const [spaces, setSpaces] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [showWalkin, setShowWalkin] = useState(false);
  const [showBlock, setShowBlock] = useState(false);
  const [filterSpace, setFilterSpace] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterType, setFilterType] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('bookings');

  const login = () => { sessionStorage.setItem('nl_admin','1'); setAuthed(true); };
  const logout = () => { sessionStorage.removeItem('nl_admin'); setAuthed(false); };

  const load = async () => {
    setLoading(true);
    const [sp, bk] = await Promise.all([
      getSpaces(),
      supabase.from('bookings').select('*').order('booking_date', { ascending: false }).order('start_time').then(r => r.data || []),
    ]);
    setSpaces(sp);
    setBookings(bk);
    setLoading(false);
  };

  useEffect(() => { if (authed) load(); }, [authed]);

  if (!authed) return <LoginScreen onLogin={login} />;

  const filtered = (() => {
    const base = bookings.filter(b => {
      if (filterSpace && b.space_id !== filterSpace) return false;
      if (filterStatus && b.status !== filterStatus) return false;
      if (filterType === 'day_close' && b.booking_type !== 'day_close') return false;
      if (filterType && filterType !== 'day_close' && b.booking_type !== filterType) return false;
      if (dateFrom && b.booking_date < dateFrom) return false;
      if (dateTo && b.booking_date > dateTo) return false;
      return true;
    });
    // Deduplicate day_close: show only one row per date (all spaces share same date)
    const seen = new Set();
    return base.filter(b => {
      if (b.booking_type !== 'day_close') return true;
      const key = b.booking_date + '|' + b.status;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  })();

  const stats = {
    today: bookings.filter(b => b.booking_date === new Date().toISOString().slice(0,10) && b.status !== 'cancelled').length,
    thisMonth: bookings.filter(b => b.booking_date?.slice(0,7) === new Date().toISOString().slice(0,7) && b.status !== 'cancelled' && !b.is_admin_block).length,
    revenue: bookings.filter(b => b.status === 'confirmed' && !b.is_admin_block).reduce((s,b) => s + (Number(b.total_price)||0), 0),
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', fontFamily: 'Poppins, sans-serif' }}>
      {/* Top bar */}
      <div style={{ background: 'var(--ink)', color: '#f3f1e8', padding: '0 16px', height: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 100 }}>
        {/* Logo — left on desktop, centered on mobile via CSS */}
        <div className="admin-nav-logo-wrap" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <img src="/images/logo_white.svg" alt="Nine Lives Studio" style={{ height: 20 }} />
          <span className="admin-panel-label" style={{ fontSize: 12, opacity: 0.6, borderLeft: '1px solid rgba(255,255,255,0.2)', paddingLeft: 12 }}>Admin Panel</span>
        </div>
        {/* Desktop buttons */}
        <div className="admin-nav-desktop" style={{ display: 'flex', gap: 10 }}>
          <button onClick={() => setShowWalkin(true)} className="btn-secondary" style={{ fontSize: 12, padding: '7px 14px', borderColor: 'rgba(255,255,255,0.3)', color: '#f3f1e8' }}>+ Walk-in</button>
          <button onClick={() => setShowBlock(true)} className="btn-secondary" style={{ fontSize: 12, padding: '7px 14px', borderColor: 'rgba(255,255,255,0.3)', color: '#f3f1e8' }}>Block Space</button>
          <button onClick={logout} className="btn-ghost" style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12 }}>Sign out</button>
        </div>
        {/* Mobile hamburger */}
        <button
          className="admin-nav-mobile"
          onClick={() => setMenuOpen(o => !o)}
          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 8, display: 'flex', flexDirection: 'column', gap: 5 }}
          aria-label="Menu"
        >
          <span style={{ display: 'block', width: 22, height: 2, background: '#f3f1e8', borderRadius: 2, transition: 'transform 0.2s', transform: menuOpen ? 'rotate(45deg) translate(5px,5px)' : 'none' }} />
          <span style={{ display: 'block', width: 22, height: 2, background: '#f3f1e8', borderRadius: 2, opacity: menuOpen ? 0 : 1, transition: 'opacity 0.2s' }} />
          <span style={{ display: 'block', width: 22, height: 2, background: '#f3f1e8', borderRadius: 2, transition: 'transform 0.2s', transform: menuOpen ? 'rotate(-45deg) translate(5px,-5px)' : 'none' }} />
        </button>
      </div>
      {/* Mobile dropdown menu */}
      {menuOpen && (
        <div className="admin-nav-mobile" style={{ background: 'var(--ink)', borderTop: '1px solid rgba(255,255,255,0.1)', position: 'sticky', top: 60, zIndex: 99, padding: '8px 16px 12px', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button onClick={() => { setShowWalkin(true); setMenuOpen(false); }} className="btn-secondary" style={{ fontSize: 14, padding: '12px 16px', borderColor: 'rgba(255,255,255,0.3)', color: '#f3f1e8', width: '100%', textAlign: 'left' }}>+ Walk-in</button>
          <button onClick={() => { setShowBlock(true); setMenuOpen(false); }} className="btn-secondary" style={{ fontSize: 14, padding: '12px 16px', borderColor: 'rgba(255,255,255,0.3)', color: '#f3f1e8', width: '100%', textAlign: 'left' }}>Block Space</button>
          <button onClick={logout} className="btn-ghost" style={{ color: 'rgba(255,255,255,0.6)', fontSize: 14, width: '100%', textAlign: 'left', padding: '12px 0' }}>Sign out</button>
        </div>
      )}

      <div className="bs-container" style={{ paddingTop: 32, paddingBottom: 80 }}>
        {/* Quick KPI strip */}
        <div className="admin-stats" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginBottom: 24 }}>
          {[
            ['Bookings Today', stats.today],
            ['Bookings This Month', stats.thisMonth],
            ['Revenue This Month', formatCurrency(stats.revenue)],
          ].map(([label, val]) => (
            <div key={label} className="bs-card" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 28, fontWeight: 500, marginBottom: 4 }}>{val}</div>
              <div className="bs-small">{label}</div>
            </div>
          ))}
        </div>

        {/* Tab switcher */}
        <div style={{ display: 'flex', gap: 0, marginBottom: 28, borderBottom: '2px solid var(--rule)' }}>
          {[['bookings','📋 Bookings'],['analytics','📊 Analytics']].map(([t,l]) => (
            <button key={t} onClick={() => setActiveTab(t)}
              style={{
                padding: '10px 20px', border: 'none', background: 'none', cursor: 'pointer',
                fontFamily: 'var(--font)', fontSize: 14, fontWeight: 500,
                color: activeTab === t ? 'var(--ink)' : 'var(--ink-muted)',
                borderBottom: activeTab === t ? '2px solid var(--ink)' : '2px solid transparent',
                marginBottom: -2, transition: 'color 0.15s',
              }}>
              {l}
            </button>
          ))}
        </div>

        {activeTab === 'analytics' && <StatsPanel bookings={bookings} spaces={spaces} />}

        {activeTab === 'bookings' && <>
        {/* Filters */}
        <div className="admin-filters" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 24, alignItems: 'center' }}>
          <select className="bs-select" style={{ width: 160 }} value={filterSpace} onChange={e => setFilterSpace(e.target.value)}>
            <option value="">All Spaces</option>
            {spaces.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <select className="bs-select" style={{ width: 140 }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
            <option value="">All Statuses</option>
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <select className="bs-select" style={{ width: 140 }} value={filterType} onChange={e => setFilterType(e.target.value)}>
            <option value="">All Types</option>
            <option value="online">Online</option>
            <option value="walkin">Walk-in</option>
            <option value="admin_block">Block</option>
            <option value="day_close">Close</option>
          </select>
          <input type="date" className="bs-input" style={{ width: 150 }} placeholder="From" value={dateFrom} onChange={e => setDateFrom(e.target.value)} />
          <input type="date" className="bs-input" style={{ width: 150 }} placeholder="To" value={dateTo} onChange={e => setDateTo(e.target.value)} />
          <button className="btn-ghost" onClick={() => { setFilterSpace(''); setFilterStatus(''); setFilterType(''); setDateFrom(''); setDateTo(''); }}>Clear</button>
        </div>

        {/* Table */}
        <div style={{ background: '#fff', border: '1px solid var(--rule)', borderRadius: 16, overflow: 'hidden' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '20px 24px', borderBottom: '1px solid var(--rule)' }}>
            <h3 style={{ fontWeight: 500, fontSize: 16 }}>Bookings ({filtered.length})</h3>
            <button className="btn-ghost" onClick={load}>↻ Refresh</button>
          </div>
          {loading ? (
            <div style={{ textAlign: 'center', padding: 48, color: 'var(--ink-muted)' }}>Loading…</div>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 48, color: 'var(--ink-muted)' }}>No bookings match the current filter.</div>
          ) : (
            <>
              {/* Mobile cards */}
              <div className="admin-cards-mobile" style={{ padding: '12px 12px 4px' }}>
                {filtered.map(b => <BookingCard key={b.id} b={b} spaces={spaces} onSelect={setSelected} />)}
              </div>
              {/* Desktop table */}
              <div className="admin-table-desktop" style={{ overflowX: 'auto' }}>
                <table className="admin-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: 'var(--bg-alt)' }}>
                      {['Date','Time','Space','Client','Shoot Type','Duration','Total','Type','Status'].map(h => (
                        <th key={h} style={{ padding: '10px 8px', textAlign: 'left', fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--ink-muted)', whiteSpace: 'nowrap' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(b => <BookingRow key={b.id} b={b} spaces={spaces} onSelect={setSelected} />)}
                  </tbody>
                </table>
              </div>
            </>
          )}
          {/* Legend */}
          <div style={{ padding: '16px 24px', borderTop: '1px solid var(--rule)' }}>
            <div className="legend">
              <div className="legend-item"><span className="badge badge-confirmed">Online</span></div>
              <div className="legend-item"><span className="badge badge-walkin">Walk-in</span></div>
              <div className="legend-item"><span className="badge badge-block">Block</span></div>
              <div className="legend-item"><span className="badge badge-close">Close</span></div>
            </div>
          </div>
        </div>
        </>
        }
      </div>

      {selected && <DetailPanel booking={selected} spaces={spaces} onClose={() => setSelected(null)} onUpdate={load} />}
      {showWalkin && <WalkinForm spaces={spaces} onClose={() => setShowWalkin(false)} onSaved={load} />}
      {showBlock && <BlockForm spaces={spaces} onClose={() => setShowBlock(false)} onSaved={load} />}
    </div>
  );
}
