import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useFetch from '../lib/useFetch.js';
import Icon from '../components/Icon.jsx';
import { Avatar, Badge, STAGE_COLORS } from '../components/ui.jsx';
import { useDialogs } from '../components/dialogs.jsx';

export default function Companies() {
  const [tab, setTab] = useState('All companies');
  const [q, setQ] = useState('');
  const nav = useNavigate();
  const { openDialog } = useDialogs();
  const { data } = useFetch(`/companies?tab=${encodeURIComponent(tab)}&q=${encodeURIComponent(q)}`);

  return (
    <div className="page page-wide">
      <div className="page-header">
        <div>
          <div className="page-title">Companies</div>
          <div className="page-sub">1,284 companies · 64 enterprise · $8.4M open pipeline</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-secondary" onClick={() => openDialog('Import CSV')}><Icon name="import" size={14} />Import</button>
          <button className="btn btn-secondary" onClick={() => window.toast?.('Export started')}><Icon name="export" size={14} />Export</button>
          <button className="btn btn-primary" onClick={() => openDialog('New company')}><Icon name="plus" size={14} />New company</button>
        </div>
      </div>

      <div className="tabs">
        {['All companies', 'Customers', 'Prospects', 'At risk'].map(t => (
          <div key={t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>{t}</div>
        ))}
      </div>

      <div className="toolbar">
        <div style={{ position: 'relative', flex: 1, maxWidth: 320 }}>
          <Icon name="search" size={14} style={{ position: 'absolute', left: 9, top: 8, color: 'var(--text-4)' }} />
          <input className="input" style={{ paddingLeft: 30 }} placeholder="Search companies…" value={q} onChange={e => setQ(e.target.value)} />
        </div>
        <select className="select" style={{ width: 'auto', fontSize: 12.5, padding: '4px 26px 4px 10px' }}>
          <option>Filter by owner</option>
        </select>
        <select className="select" style={{ width: 'auto', fontSize: 12.5, padding: '4px 26px 4px 10px' }}>
          <option>Sort: Pipeline value</option>
          <option>Sort: Name</option>
          <option>Sort: Employees</option>
        </select>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 12 }}>
        {(data || []).map(c => (
          <div key={c.id} className="card card-pad" style={{ cursor: 'pointer' }} onClick={() => nav(`/companies/${c.id}`)}>
            <div className="flex">
              <Avatar name={c.name} size="lg" />
              <div className="grow">
                <div style={{ fontWeight: 600 }}>{c.name}</div>
                <div className="small muted">{c.domain}</div>
              </div>
              <Badge tone={STAGE_COLORS[c.lifecycle] || 'gray'}>{c.lifecycle}</Badge>
            </div>
            <div className="small muted mt-2">{c.industry} · {c.employees} employees</div>
            <div className="flex mt-2" style={{ justifyContent: 'space-between', borderTop: '1px solid var(--border)', paddingTop: 10 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15 }}>${Math.round((c.pipeline_value || 0) / 1000)}K</div>
                <div className="small muted">{c.deals_open} deal{c.deals_open === 1 ? '' : 's'} open</div>
              </div>
              <div className="flex">
                <Avatar name={c.owner?.name || ''} size="sm" />
              </div>
            </div>
          </div>
        ))}
      </div>
      {data && !data.length && <div className="empty">No companies match this view.</div>}
    </div>
  );
}
