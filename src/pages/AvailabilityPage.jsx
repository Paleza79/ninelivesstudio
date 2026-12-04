import React, { useState, useEffect, useCallback } from 'react';
import { getMonthBookings, getDayBookings, getAvailabilitySpaces } from '../lib/availability';
import { formatTime, formatDate } from '../lib/booking';
import { useNavigate } from 'react-router-dom';
import '../booking.css';
import { studioOptions, findStudio } from '../lib/studioOptions';
import { FULL_STUDIO_BLOCKS } from '../lib/booking';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

function getDayStatus(dateStr, bookings, spaces) {
  if (!spaces.length) return 'available';
  const dayBookings = bookings.filter(b => b.booking_date === dateStr);
  if (dayBookings.length === 0) return 'available';

  // Check if every space has a full-day block (07:00 – 23:00)
  const isFullDayBlock = b => {
    const sh = parseInt(b.start_time);
    const eh = parseInt(b.end_time);
    return sh <= 7 && eh >= 23;
  };

  const fullDayBlocks = dayBookings.filter(isFullDayBlock);
  const blockedSpaceIds = new Set(fullDayBlocks.map(b => b.space_id));
  const allSpaceIds = new Set(spaces.map(s => s.id));
  const allBlocked = [...allSpaceIds].every(id => blockedSpaceIds.has(id));
  if (allBlocked) return 'full';

  // Partially booked if any space has bookings
  const bookedSpaces = new Set(dayBookings.map(b => b.space_id));
  if (bookedSpaces.size === 0) return 'available';
  return 'partial';
}

function CalendarDay({ date, status, isSelected, isToday, isPast, isOtherMonth, onClick }) {
  const cls = [
    'cal-day',
    isPast ? 'past' : '',
    isOtherMonth ? 'other-month' : '',
    isToday ? 'today' : '',
    !isPast && !isOtherMonth ? status : '',
    isSelected ? 'selected' : '',
  ].filter(Boolean).join(' ');

  const dotColor = status === 'available' ? '#4CAF50' : status === 'partial' ? '#F59E0B' : '#E53935';

  return (
    <div className={cls} onClick={() => !isPast && onClick && onClick()}>
      <span>{date.getDate()}</span>
      {!isPast && !isOtherMonth && (
        <div className="cal-dot" style={{ background: dotColor }} />
      )}
    </div>
  );
}

function GanttBar({ bookings, spaceId, spaceColor, spaces }) {
  const START_HOUR = 7;
  const END_HOUR = 23;
  const TOTAL = END_HOUR - START_HOUR;

  const fullStudio = spaces.find(s => s.slug === 'full-studio');
  const isBlockedByFullStudio = ['studio-hire','cyclorama'].includes(
    spaces.find(s => s.id === spaceId)?.slug
  );

  const relevantIds = [spaceId];
  if (isBlockedByFullStudio && fullStudio) relevantIds.push(fullStudio.id);

  const relevant = bookings.filter(b => relevantIds.includes(b.space_id));

  return (
    <div className="gantt-bar">
      {relevant.map((b, i) => {
        const [sh, sm] = b.start_time.slice(0,5).split(':').map(Number);
        const [eh, em] = b.end_time.slice(0,5).split(':').map(Number);
        const startFrac = (sh + sm/60 - START_HOUR) / TOTAL;
        const endFrac = (eh + em/60 - START_HOUR) / TOTAL;
        const left = Math.max(0, startFrac) * 100;
        const width = Math.max(0, Math.min(1, endFrac) - Math.max(0, startFrac)) * 100;
        const color = b.space_id !== spaceId ? '#9CA3AF' : spaceColor;
        return (
          <div
            key={i}
            className="gantt-block"
            style={{ left: `${left}%`, width: `${width}%`, background: color }}
            title="Booked"
          />
        );
      })}
      {/* Hour markers */}
      {Array.from({ length: TOTAL - 1 }, (_, i) => (
        <div key={i} style={{
          position: 'absolute', left: `${((i+1)/TOTAL)*100}%`,
          top: 0, bottom: 0, width: 1, background: 'rgba(0,0,0,0.06)',
          pointerEvents: 'none',
        }} />
      ))}
    </div>
  );
}

function SpaceAvailability({ space, bookings, spaces, selectedDate, navigate }) {
  const spaceBookings = bookings.filter(b => {
    const fullStudio = spaces.find(s => s.slug === 'full-studio');
    if (['studio-hire','cyclorama'].includes(space.slug) && fullStudio) {
      return b.space_id === space.id || b.space_id === fullStudio.id;
    }
    return b.space_id === space.id;
  });

  const isFullyClosed = spaceBookings.some(b => {
    const sh = parseInt(b.start_time);
    const eh = parseInt(b.end_time);
    return sh <= 7 && eh >= 23 && b.is_admin_block;
  });

  const isFullyBooked = !isFullyClosed && spaceBookings.some(b => {
    const sh = parseInt(b.start_time);
    const eh = parseInt(b.end_time);
    return sh <= 7 && eh >= 23;
  });

  const status = isFullyClosed ? 'closed' : spaceBookings.length === 0 ? 'available' : isFullyBooked ? 'full' : 'partial';
  const badgeCls = `badge badge-${status === 'available' ? 'available' : status === 'closed' ? 'full' : status === 'full' ? 'full' : 'partial'}`;
  const statusLabel = status === 'available' ? 'Available' : status === 'closed' ? 'Studio Closed' : status === 'full' ? 'Fully booked' : 'Partially booked';

  return (
    <div className="bs-card" style={{ marginBottom: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="space-dot" style={{ background: space.color_hex }} />
          <span style={{ fontWeight: 500, fontSize: 15 }}>{space.name}</span>
        </div>
        <div style={{ display: 'flex', align: 'center', gap: 10 }}>
          <span className={badgeCls}>{statusLabel}</span>
          {status !== 'full' && status !== 'closed' && (
            <button
              className="btn-primary"
              style={{ padding: '8px 20px', fontSize: 13 }}
              onClick={() => window.open(`https://wa.me/61468704268?text=${encodeURIComponent(`Hi Ninelives Studio, I would like to enquire about ${space.name} on ${selectedDate}. Please confirm availability, pricing and lighting options.`)}`, '_blank', 'noopener,noreferrer')}
            >
              Enquire about this date →
            </button>
          )}
        </div>
      </div>

      {/* Gantt time bar */}
      <div style={{ marginBottom: 6 }}>
        <GanttBar bookings={bookings} spaceId={space.id} spaceColor={space.color_hex} spaces={spaces} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <span className="bs-small">7 AM</span>
        <span className="bs-small">3 PM</span>
        <span className="bs-small">11 PM</span>
      </div>
    </div>
  );
}

export default function AvailabilityPage() {
  const navigate = useNavigate();
  const today = new Date(new Date().toLocaleString('en-US', { timeZone: 'Australia/Melbourne' }));
  today.setHours(0,0,0,0);

  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [spaces, setSpaces] = useState([]);
  const [selectedStudio, setSelectedStudio] = useState('cyclorama');
  const [loadError, setLoadError] = useState(false);
  const option = studioOptions.find(item => item.id === selectedStudio);
  const selectedSpace = findStudio(option, spaces);
  const visibleSpaces = selectedSpace ? [{ ...selectedSpace, name: option.name }] : [];
  const relatedIds = new Set(selectedSpace ? [selectedSpace.id, ...spaces.filter(s => selectedSpace.slug === 'full-studio' ? FULL_STUDIO_BLOCKS.includes(s.slug) : FULL_STUDIO_BLOCKS.includes(selectedSpace.slug) && s.slug === 'full-studio').map(s => s.id)] : []);
  const [monthBookings, setMonthBookings] = useState([]);
  const calendarBookings = monthBookings.filter(b => relatedIds.has(b.space_id)).map(b => ({ ...b, space_id: selectedSpace?.id }));
  const [selectedDate, setSelectedDate] = useState(null);
  const [dayBookings, setDayBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dayLoading, setDayLoading] = useState(false);

  // Load spaces once
  useEffect(() => {
    getAvailabilitySpaces().then(setSpaces).catch(() => setLoadError(true));
  }, []);

  // Load month bookings
  useEffect(() => {
    setLoading(true);
    getMonthBookings(year, month)
      .then(setMonthBookings)
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));
  }, [year, month]);

  // Load day detail
  useEffect(() => {
    if (!selectedDate) return;
    setDayLoading(true);
    getDayBookings(selectedDate)
      .then(setDayBookings)
      .catch(() => setLoadError(true))
      .finally(() => setDayLoading(false));
  }, [selectedDate]);

  const prevMonth = useCallback(() => {
    if (year === today.getFullYear() && month === today.getMonth() + 1) return;
    if (month === 1) { setMonth(12); setYear(y => y - 1); }
    else setMonth(m => m - 1);
    setSelectedDate(null);
  }, [year, month, today]);

  const nextMonth = useCallback(() => {
    if (month === 12) { setMonth(1); setYear(y => y + 1); }
    else setMonth(m => m + 1);
    setSelectedDate(null);
  }, [month]);

  // Build calendar days
  const firstDay = new Date(year, month - 1, 1);
  const lastDay = new Date(year, month, 0);
  const startPad = firstDay.getDay();
  const days = [];

  // Previous month padding
  for (let i = startPad - 1; i >= 0; i--) {
    const d = new Date(year, month - 1, -i);
    days.push({ date: d, otherMonth: true });
  }
  // Current month
  for (let d = 1; d <= lastDay.getDate(); d++) {
    days.push({ date: new Date(year, month - 1, d), otherMonth: false });
  }
  // Next month padding
  const remaining = 42 - days.length;
  for (let d = 1; d <= remaining; d++) {
    days.push({ date: new Date(year, month, d), otherMonth: true });
  }

  const isCurrentMonth = year === today.getFullYear() && month === today.getMonth() + 1;

  return (
    <div className="bs-page">
      {/* Nav */}
      <nav className="bs-nav">
        <img src="/images/Logo_black.svg" alt="Ninelives Studio" className="bs-nav-logo"
          onClick={() => navigate('/')} />
        <div style={{ display: 'flex', gap: 16 }}>
          <button className="btn-secondary" style={{ padding: '10px 20px', fontSize: 13 }}
            onClick={() => navigate('/availability')}>Availability</button>
          <button className="btn-primary" style={{ padding: '10px 20px', fontSize: 13 }}
            onClick={() => navigate('/book')}>Book a Session</button>
        </div>
      </nav>

      <div className="bs-container" style={{ paddingTop: 48, paddingBottom: 80 }}>
        {/* Header */}
        <div style={{ marginBottom: 40 }}>
          <p className="bs-label" style={{ marginBottom: 8 }}>Studio Availability</p>
          <h1 className="bs-h1" style={{ marginBottom: 12 }}>Check Availability</h1>
          <p className="bs-body">Open Monday–Sunday, 7 AM–11 PM (Melbourne time).</p>
          <p className="bs-small" style={{ margin: '12px 0' }}>One AUD 35 + GST surcharge per booking (AUD 38.50 including GST) applies on weekends or when any part of your session falls before 9 AM or after 6 PM. These surcharges do not stack.</p>
          <p className="bs-body">Choose your space to enquire about your preferred date. Calendar times are shown in Melbourne time and include Google Calendar bookings. Please confirm final availability with our team.</p>
        </div>

        <fieldset style={{ border: 0, padding: 0, margin: '0 0 28px' }}>
          <legend className="bs-h3" style={{ marginBottom: 12 }}>Choose your space</legend>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            {studioOptions.map(item => <label key={item.id} className={selectedStudio === item.id ? 'btn-primary' : 'btn-secondary'} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
              <input type="radio" name="studio" value={item.id} checked={selectedStudio === item.id} onChange={() => setSelectedStudio(item.id)} />{item.name}
            </label>)}
          </div>
        </fieldset>
        <p className="bs-body" style={{ marginBottom: 24 }}>Lighting is not included. Ask for a lighting assistant, equipment, or both: AUD 30–50/hour + GST, subject to availability and quote. Without public liability insurance, a studio attendant is mandatory: AUD 20/hour + GST, minimum 2 hours (AUD 40 + GST).</p>
        {(!selectedSpace || loadError) ? <div role="status" className="bs-card">
          <h2 className="bs-h3">Enquire about {option.name}</h2>
          <p className="bs-body">Online availability for this space cannot be confirmed right now. Contact us to check your preferred date and time.</p>
          <a className="btn-primary" href={`https://wa.me/61468704268?text=${encodeURIComponent(`Hi Ninelives Studio, I would like to enquire about ${option.name}. Please help me check availability and advise on lighting options and costs.`)}`} target="_blank" rel="noopener noreferrer">Check with our team ↗</a>
        </div> : <>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48, alignItems: 'start' }} className="avail-layout">
          {/* Calendar */}
          <div>
            {/* Month nav */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <button onClick={prevMonth} className="btn-ghost" style={{ opacity: isCurrentMonth ? 0.3 : 1, pointerEvents: isCurrentMonth ? 'none' : 'auto' }}>
                ← Prev
              </button>
              <h2 className="bs-h3">{MONTHS[month-1]} {year}</h2>
              <button onClick={nextMonth} className="btn-ghost">Next →</button>
            </div>

            {/* Day headers */}
            <div className="cal-header">
              {DAYS.map(d => <div key={d} className="cal-day-label">{d}</div>)}
            </div>

            {/* Days grid */}
            {loading ? (
              <div style={{ textAlign: 'center', padding: 40, color: 'var(--ink-muted)' }}>Loading calendar…</div>
            ) : (
              <div className="cal-grid">
                {days.map((dayObj, i) => {
                  const dateStr = `${dayObj.date.getFullYear()}-${String(dayObj.date.getMonth()+1).padStart(2,'0')}-${String(dayObj.date.getDate()).padStart(2,'0')}`;
                  const isPast = dayObj.date < today;
                  const isToday = dayObj.date.getTime() === today.getTime();
                  const status = !dayObj.otherMonth && !isPast
                    ? getDayStatus(dateStr, calendarBookings, visibleSpaces)
                    : 'available';
                  return (
                    <CalendarDay
                      key={i}
                      date={dayObj.date}
                      status={status}
                      isSelected={selectedDate === dateStr}
                      isToday={isToday}
                      isPast={isPast}
                      isOtherMonth={dayObj.otherMonth}
                      onClick={() => {
                        if (!dayObj.otherMonth && !isPast) setSelectedDate(dateStr);
                      }}
                    />
                  );
                })}
              </div>
            )}

            {/* Legend */}
            <div className="legend" style={{ marginTop: 20 }}>
              <div className="legend-item">
                <div className="legend-dot" style={{ background: 'rgba(76,175,80,0.4)' }} />
                <span className="bs-small">Available</span>
              </div>
              <div className="legend-item">
                <div className="legend-dot" style={{ background: 'rgba(245,158,11,0.4)' }} />
                <span className="bs-small">Partially booked</span>
              </div>
              <div className="legend-item">
                <div className="legend-dot" style={{ background: 'rgba(229,57,53,0.3)' }} />
                <span className="bs-small">Fully booked</span>
              </div>
              <div className="legend-item">
                <div className="legend-dot" style={{ background: '#d6d3c4' }} />
                <span className="bs-small">Past / unavailable</span>
              </div>
            </div>
          </div>

          {/* Day detail panel */}
          <div>
            {!selectedDate ? (
              <div style={{
                background: 'var(--bg-alt)', borderRadius: 'var(--radius-lg)',
                padding: 48, textAlign: 'center', border: '1.5px dashed var(--rule)'
              }}>
                <div style={{ fontSize: 32, marginBottom: 12 }}>📅</div>
                <p className="bs-body">Select a date on the calendar to see space-by-space availability.</p>
              </div>
            ) : (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                  <h3 className="bs-h3">{formatDate(selectedDate)}</h3>
                  <button className="btn-ghost" onClick={() => setSelectedDate(null)}>✕ Close</button>
                </div>
                {dayLoading ? (
                  <div style={{ textAlign: 'center', padding: 40, color: 'var(--ink-muted)' }}>Loading…</div>
                ) : (
                  visibleSpaces.map(space => (
                    <SpaceAvailability
                      key={space.id}
                      space={space}
                      bookings={dayBookings}
                      spaces={spaces}
                      selectedDate={selectedDate}
                      navigate={navigate}
                    />
                  ))
                )}
                <p className="bs-gst-note" style={{ textAlign: 'center', marginTop: 12 }}>All prices exclude GST</p>
              </div>
            )}
          </div>
        </div>
        </>}
      </div>

      <style>{`
        @media (max-width: 768px) {
          .avail-layout { grid-template-columns: 1fr !important; gap: 32px !important; }
        }
      `}</style>
    </div>
  );
}
