import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useFetch from '../lib/useFetch.js';
import Icon from '../components/Icon.jsx';
import { Avatar, Badge, PriorityBadge, toast } from '../components/ui.jsx';
import { useDialogs } from '../components/dialogs.jsx';
import { CustomizeDashboard } from '../components/dialogs.jsx';

function BarChart({ data }) {
  const [hover, setHover] = useState(null);
  const max = Math.max(...data.flatMap(d => [d.thisYear, d.lastYear]));
  return (
    <div className="bar-chart">
      {data.map((d, i) => (
        <div key={d.m} className="bar-group" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
          {hover === i && <div className="bar-tip" style={{ left: `${(i + 0.5) * (100 / data.length)}%` }}>${d.thisYear}K this year</div>}
          <div className="bar-pair">
            <div className="bar this" style={{ height: `${(d.thisYear / max) * 100}%` }} />
            <div className="bar last" style={{ height: `${(d.lastYear / max) * 100}%` }} />
          </div>
          <div className="bar-label">{d.m}</div>
        </div>
      ))}
    </div>
  );
}

export default function Dashboard() {
  const { data } = useFetch('/dashboard');
  const nav = useNavigate();
  const { openDialog } = useDialogs();
  const [widgets, setWidgets] = useState(['Pipeline overview', 'Tasks due today', 'Upcoming meetings', 'Recent activity', 'Recently viewed']);
  const [range, setRange] = useState('Last 30 days');

  if (!data) return null;
  const show = w => widgets.includes(w);

  return (
    <div className="page page-wide">
      <div className="page-header">
        <div>
          <div className="page-title">Good morning, Ada</div>
          <div className="page-sub">Tuesday, 12 March · 6 updates need your attention</div>
        </div>
        <div className="page-actions">
          <select className="select" style={{ width: 'auto', padding: '4px 26px 4px 10px' }} value={range} onChange={e => { setRange(e.target.value); toast(`Range: ${e.target.value}`); }}>
            <option>Last 30 days</option><option>This quarter</option><option>Custom range…</option>
          </select>
          <button className="btn btn-secondary" onClick={() => openDialog('customize-dashboard', { widgets, setWidgets })}>Customize</button>
        </div>
      </div>

      <div className="stat-row">
        {data.stats.map(s => (
          <div key={s.label} className="card stat-card">
            <div className="stat-label">{s.label}</div>
            <div className="stat-value">{s.value}</div>
            <div className={`stat-delta ${s.up ? '' : 'down'}`}>
              <Icon name="arrowUpRight" size={11} style={{ transform: s.up ? 'none' : 'rotate(90deg)' }} />
              {s.delta}
            </div>
          </div>
        ))}
      </div>

      <div className="detail-grid mt-4" style={{ gridTemplateColumns: '1.6fr 1fr' }}>
        {show('Pipeline overview') && (
          <div className="card card-pad">
            <div className="flex">
              <div>
                <div className="card-title">Sales performance</div>
                <div className="card-sub">Closed revenue, last 7 months</div>
              </div>
              <div className="spacer" />
              <span className="flex small muted" style={{ gap: 4 }}><span className="dot" style={{ background: 'var(--text)' }} />This year</span>
              <span className="flex small muted" style={{ gap: 4 }}><span className="dot" style={{ background: 'var(--border-2)' }} />Last year</span>
            </div>
            <div className="flex mt-1">
              <span className="chip-btn" style={{ borderColor: 'var(--border-2)' }}>Revenue</span>
              <span className="chip-btn">Deals</span>
            </div>
            <div className="mt-2"><BarChart data={data.sales} /></div>
            <div className="divider" />
            <div className="small" style={{ fontWeight: 600 }}>$1.84M closed · 71% of Q1 target</div>
          </div>
        )}
        <div className="card card-pad">
          <div className="card-title">Lead conversion</div>
          <div className="card-sub">Last 90 days · 312 leads</div>
          <div className="mt-2">
            {data.funnel.map((f, i) => (
              <div key={f.stage} className={`funnel-row ${i > 0 ? '' : ''}`}>
                <div className="funnel-bar" style={{ width: `${Math.max(14, (f.value / 312) * 100)}%` }}>{f.value}</div>
                <div className="funnel-meta"><b>{f.stage}</b><span>{f.pct}</span></div>
              </div>
            ))}
          </div>
          <div className="divider" />
          <div style={{ fontSize: 22, fontWeight: 700 }}>12.2%</div>
          <div className="small muted">lead → won</div>
        </div>
      </div>

      <div className="detail-grid mt-4" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
        {show('Tasks due today') && (
          <div className="card card-pad">
            <div className="flex">
              <div className="card-title">Tasks due today</div>
              <span className="badge gray">{data.tasks.length}</span>
            </div>
            <div className="mt-2">
              {data.tasks.map(t => (
                <div key={t.id} className="row-item" onClick={() => nav('/tasks')}>
                  <span className="ri-main">
                    <span className="ri-title">{t.title}</span>
                    <span className="ri-sub">{t.context} · {t.due_time || t.due_date}</span>
                  </span>
                  <PriorityBadge p={t.priority} />
                </div>
              ))}
            </div>
            <Link to="/tasks" className="btn btn-secondary btn-sm mt-2" style={{ width: '100%', justifyContent: 'center' }}>View all 12 tasks</Link>
          </div>
        )}
        {show('Upcoming meetings') && (
          <div className="card card-pad">
            <div className="card-title">Upcoming meetings</div>
            <div className="small muted mt-1">Today</div>
            <div className="mt-1">
              {data.meetings.map(m => (
                <div key={m.id} className="row-item">
                  <span style={{ fontSize: 12.5, fontWeight: 600, width: 42 }}>{m.time}</span>
                  <span className="ri-main">
                    <span className="ri-title">{m.title}</span>
                    <span className="ri-sub">30 min · {m.location || 'Google Meet'}</span>
                  </span>
                  <span className="flex">
                    {['PN', 'MR'].map(i => <Avatar key={i} name={i === 'PN' ? 'Priya Nair' : 'Marcus Reed'} size="sm" />)}
                  </span>
                </div>
              ))}
            </div>
            <div className="divider" />
            <div className="flex">
              <span className="small" style={{ fontWeight: 600 }}>Next: 10:00 AM</span>
              <button className="link-btn" style={{ marginLeft: 'auto' }} onClick={() => nav('/calendar')}>Open calendar →</button>
            </div>
          </div>
        )}
        {show('Recent activity') && (
          <div className="card card-pad">
            <div className="flex">
              <div className="card-title">Recent activity</div>
              <span className="chip-btn" style={{ marginLeft: 'auto' }}>All</span>
            </div>
            <div className="mt-2">
              {data.activity.map(a => (
                <div key={a.id} className="row-item">
                  <span className="ri-main">
                    <span className="ri-title">{a.title}</span>
                    <span className="ri-sub">{a.body || a.related_type} · {a.created_at}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="detail-grid mt-4" style={{ gridTemplateColumns: '1.6fr 1fr' }}>
        {show('Upcoming deadlines') && (
          <div className="card card-pad">
            <div className="flex">
              <div className="card-title">Upcoming deadlines</div>
              <span className="chip-btn" style={{ marginLeft: 'auto' }}>Next 14 days</span>
            </div>
            <div className="mt-2">
              {data.deadlines.map(d => (
                <div key={d.title} className="row-item">
                  <div style={{ textAlign: 'center', width: 34 }}>
                    <div className="small muted" style={{ fontSize: 10 }}>{d.date}</div>
                    <div style={{ fontWeight: 700 }}>{d.day}</div>
                  </div>
                  <span className="ri-main">
                    <span className="ri-title">{d.title}</span>
                    <span className="ri-sub">{d.meta}</span>
                  </span>
                  <Avatar name={d.owner} size="sm" />
                  <span className="small muted" style={{ width: 54, textAlign: 'right' }}>{d.when}</span>
                </div>
              ))}
            </div>
          </div>
        )}
        {show('Recently viewed') && (
          <div className="card card-pad">
            <div className="card-title">Recently viewed</div>
            <div className="mt-2">
              {data.recent.map(r => (
                <div key={r.title} className="row-item" onClick={() => nav(r.href)}>
                  <span style={{ fontSize: 16 }}>{r.icon}</span>
                  <span className="ri-main">
                    <span className="ri-title">{r.title}</span>
                    <span className="ri-sub">{r.path}</span>
                  </span>
                  <span className="small muted">{r.when}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
