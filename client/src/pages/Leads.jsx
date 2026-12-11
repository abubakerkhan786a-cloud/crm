import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useFetch from '../lib/useFetch.js';
import Icon from '../components/Icon.jsx';
import { Avatar, Badge, ScoreRing, useClickOutside } from '../components/ui.jsx';
import { useDialogs } from '../components/dialogs.jsx';

export default function Leads() {
  const { data } = useFetch('/leads');
  const { openDialog } = useDialogs();
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('Sort: Score (high → low)');
  const [aiScoring, setAiScoring] = useState(true);

  if (!data) return null;
  const { leads, stats } = data;
  const rows = leads.filter(l => (l.name + ' ' + l.company).toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="page page-wide">
      <div className="page-header">
        <div>
          <div className="page-title">Leads</div>
          <div className="page-sub">312 active · 64 need follow-up · 12 captured today</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-secondary" onClick={() => openDialog('Import CSV')}><Icon name="import" size={14} />Import</button>
          <button className="btn btn-secondary" onClick={() => window.toast?.('Scanning duplicates…')}>Duplicates</button>
          <button className="btn btn-primary" onClick={() => openDialog('New lead')}><Icon name="plus" size={14} />New lead</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12 }}>
        {Object.entries(stats).map(([label, s]) => (
          <div key={label} className="card stat-card">
            <div className="stat-label">{label}</div>
            <div className="stat-value">{s.count}</div>
            <div className="small muted">${Math.round(s.pipeline / 1000)}K pipeline</div>
          </div>
        ))}
      </div>

      <div className="toolbar mt-3">
        <div style={{ position: 'relative', flex: 1, maxWidth: 300 }}>
          <Icon name="search" size={14} style={{ position: 'absolute', left: 9, top: 8, color: 'var(--text-4)' }} />
          <input className="input" style={{ paddingLeft: 30 }} placeholder="Search leads, companies…" value={q} onChange={e => setQ(e.target.value)} />
        </div>
        {['Status', 'Owner', 'Source', 'Score'].map(f => <FilterChip key={f} label={f} />)}
        <button className={`chip-btn ${aiScoring ? 'on' : ''}`} onClick={() => { setAiScoring(v => !v); window.toast?.(aiScoring ? 'AI scoring off' : 'AI scoring on'); }}>
          <Icon name="sparkles" size={13} /> AI scoring on
        </button>
        <span className="spacer" />
        <select className="select" style={{ width: 'auto', fontSize: 12.5, padding: '4px 26px 4px 10px' }} value={sort} onChange={e => setSort(e.target.value)}>
          <option>Sort: Score (high → low)</option>
          <option>Sort: Newest</option>
          <option>Sort: Follow-up</option>
        </select>
      </div>

      <div className="card" style={{ overflowX: 'auto' }}>
        <table className="table">
          <thead>
            <tr><th>Lead</th><th>Score</th><th>Status</th><th>Source</th><th>Owner</th><th>Follow-up</th><th style={{ width: 70 }}>Action</th></tr>
          </thead>
          <tbody>
            {rows.map(l => (
              <tr key={l.id} style={{ cursor: 'pointer' }} onClick={() => nav(`/leads/${l.id}`)}>
                <td>
                  <div className="cell-user">
                    <Avatar name={l.name} />
                    <div>
                      <div className="cell-main">{l.name}</div>
                      <div className="cell-sub">{l.company} · {l.email}</div>
                    </div>
                  </div>
                </td>
                <td><ScoreRing value={l.score} /></td>
                <td><Badge tone={l.status === 'Qualified' ? 'green' : l.status === 'Unqualified' ? 'red' : l.status === 'New' ? 'gray' : 'blue'}>{l.status}</Badge></td>
                <td><span className="small muted">{l.source}</span></td>
                <td><Avatar name={l.owner?.name || ''} size="sm" /></td>
                <td>{l.follow_up === 'Today' ? <Badge tone="orange">Today</Badge> : <span className="small muted">{l.follow_up}</span>}</td>
                <td onClick={e => e.stopPropagation()}>
                  <div className="flex" style={{ gap: 2 }}>
                    <button className="btn-ghost btn" title="Convert" style={{ padding: 3 }} onClick={() => openDialog('Convert lead to deal', { lead: l })}>
                      <Icon name="arrowUpRight" size={14} />
                    </button>
                    <button className="btn-ghost btn" title="Email" style={{ padding: 3 }} onClick={() => openDialog('Compose email', { to: l.name })}>
                      <Icon name="mail" size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="table-footer">
        Showing {rows.length} of 312 leads · 22 follow-ups overdue
        <span style={{ marginLeft: 'auto' }} className="flex">
          <button className="link-btn" onClick={() => window.toast?.('Bulk actions')}>Bulk actions</button>
          <span>·</span>
          <button className="link-btn" onClick={() => window.toast?.('Export CSV started')}>Export CSV</button>
        </span>
      </div>
    </div>
  );
}

function FilterChip({ label }) {
  const [open, setOpen] = useState(false);
  const ref = useClickOutside(() => setOpen(false));
  const [val, setVal] = useState('');
  return (
    <span style={{ position: 'relative' }} ref={ref}>
      <button className={`chip-btn ${val ? 'on' : ''}`} onClick={() => setOpen(o => !o)}>{label}{val ? `: ${val}` : ''}</button>
      {open && (
        <div className="popover" style={{ top: 32, left: 0, minWidth: 200 }}>
          {(label === 'Status' ? ['New', 'Contacted', 'Qualified', 'Unqualified']
            : label === 'Source' ? ['Website', 'Referral', 'Outbound', 'Event', 'Partner', 'Conference']
            : label === 'Score' ? ['80+', '60–79', 'below 60']
            : ['Ada Whitfield', 'Marcus Reed', 'Tomas Lindqvist', 'Priya Nair']).map(o => (
            <button key={o} className="pop-item" onClick={() => { setVal(o); setOpen(false); }}>{o}</button>
          ))}
          <div className="pop-sep" />
          <button className="pop-item" onClick={() => { setVal(''); setOpen(false); }}>Clear</button>
        </div>
      )}
    </span>
  );
}
