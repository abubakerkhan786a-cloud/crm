import React, { useState } from 'react';
import useFetch from '../lib/useFetch.js';
import Icon from '../components/Icon.jsx';
import { toast } from '../components/ui.jsx';
import { useDialogs } from '../components/dialogs.jsx';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export default function Calendar() {
  const { data: events } = useFetch('/events');
  const { openDialog } = useDialogs();
  const [cursor, setCursor] = useState({ y: 2025, m: 2 });
  const [view, setView] = useState('Month');
  const [calendars, setCalendars] = useState({ Meetings: true, 'Deal close dates': true, Tasks: true, Milestones: true });

  if (!events) return null;
  const shown = events.filter(e => calendars[e.calendar]);

  const first = new Date(cursor.y, cursor.m, 1);
  const startDow = (first.getDay() + 6) % 7; // Monday first
  const cells = [];
  const start = new Date(cursor.y, cursor.m, 1 - startDow);
  for (let i = 0; i < 42; i++) {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    cells.push(d);
  }
  const isToday = (d) => d.getFullYear() === 2025 && d.getMonth() === 2 && d.getDate() === 12;

  const eventsOn = (d) => shown.filter(e => {
    const [y, m, day] = e.date.split('-').map(Number);
    return y === d.getFullYear() && m - 1 === d.getMonth() && day === d.getDate();
  });

  const prev = () => setCursor(c => c.m === 0 ? { y: c.y - 1, m: 11 } : { ...c, m: c.m - 1 });
  const next = () => setCursor(c => c.m === 11 ? { y: c.y + 1, m: 0 } : { ...c, m: c.m + 1 });

  return (
    <div className="page page-wide">
      <div className="page-header">
        <div>
          <div className="page-title">Calendar</div>
          <div className="page-sub">{MONTHS[cursor.m]} {cursor.y} · 18 events · 6 deal close dates</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-secondary" onClick={() => { setCursor({ y: 2025, m: 2 }); toast('Jumped to today'); }}>Today</button>
          <div className="tabs" style={{ border: '1px solid var(--border-2)', borderRadius: 8, overflow: 'hidden' }}>
            {['Month', 'Week', 'Day'].map(v => (
              <div key={v} className={`tab ${view === v ? 'active' : ''}`} style={{ padding: '6px 13px' }} onClick={() => setView(v)}>{v}</div>
            ))}
          </div>
          <button className="btn btn-primary" onClick={() => openDialog('New event')}><Icon name="plus" size={14} />New event</button>
        </div>
      </div>

      <div className="detail-grid" style={{ gridTemplateColumns: '1fr 210px', alignItems: 'start' }}>
        <div>
          <div className="flex" style={{ marginBottom: 10 }}>
            <button className="btn btn-ghost btn-sm" onClick={prev}><Icon name="left" size={14} /></button>
            <b style={{ fontSize: 15 }}>{MONTHS[cursor.m]} {cursor.y}</b>
            <button className="btn btn-ghost btn-sm" onClick={next}><Icon name="right" size={14} /></button>
          </div>
          <div className="card" style={{ overflow: 'hidden' }}>
            <div className="cal-head">{['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].map(d => <div key={d}>{d}</div>)}</div>
            <div className="cal-grid">
              {cells.map((d, i) => (
                <div key={i} className={`cal-cell ${d.getMonth() !== cursor.m ? 'other' : ''} ${isToday(d) ? 'today' : ''}`}
                  onDoubleClick={() => openDialog('New event', { date: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` })}>
                  <span className="cal-day">{d.getDate()}</span>
                  {eventsOn(d).map(e => (
                    <div key={e.id} className={`ev-chip ${e.color}`} title={e.title} onClick={() => toast(`${e.title}${e.time ? ' · ' + e.time : ''}`)}>
                      <span className="ev-line" />
                      {e.time && <span className="ev-t">{e.time}</span>}
                      <span className="ellipsis">{e.title}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
        <div>
          <div className="card card-pad">
            {Object.keys(calendars).map(c => (
              <div key={c} className="flex" style={{ padding: '5px 0', cursor: 'pointer' }} onClick={() => setCalendars(s => ({ ...s, [c]: !s[c] }))}>
                <span className="dot" style={{ background: c === 'Deal close dates' ? 'var(--orange)' : c === 'Meetings' ? 'var(--blue)' : c === 'Tasks' ? 'var(--text)' : 'var(--green)', opacity: calendars[c] ? 1 : .3 }} />
                <span className="small" style={{ opacity: calendars[c] ? 1 : .5 }}>{c}</span>
              </div>
            ))}
            <div className="divider" />
            {['My calendar', 'Deals', 'Team'].map(c => (
              <div key={c} className="flex small muted" style={{ padding: '4px 0' }}><Icon name="calendar" size={13} />{c}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
