import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useFetch from '../lib/useFetch.js';
import Icon from '../components/Icon.jsx';
import { Avatar, StageBadge } from '../components/ui.jsx';
import { useDialogs } from '../components/dialogs.jsx';

export default function Deals() {
  const [tab, setTab] = useState('All deals');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const nav = useNavigate();
  const { openDialog } = useDialogs();
  const { data } = useFetch(`/deals?tab=${encodeURIComponent(tab)}&q=${encodeURIComponent(q)}`);

  const rows = data?.deals || [];
  const perPage = 12;
  const pages = Math.max(1, Math.ceil(rows.length / perPage));
  const slice = rows.slice((page - 1) * perPage, page * perPage);
  const open = rows.filter(d => !['Won', 'Lost'].includes(d.stage));

  return (
    <div className="page page-wide">
      <div className="page-header">
        <div>
          <div className="page-title">Deals</div>
          <div className="page-sub">48 open deals · $1.42M weighted pipeline · 6 closing this month</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-secondary" onClick={() => openDialog('Import CSV')}><Icon name="import" size={14} />Import</button>
          <button className="btn btn-secondary" onClick={() => window.toast?.('Filters')}><Icon name="filter" size={14} />Filter</button>
          <button className="btn btn-primary" onClick={() => openDialog('New deal')}><Icon name="plus" size={14} />New deal</button>
        </div>
      </div>

      <div className="card card-pad">
        <div className="flex">
          <div className="card-title">Pipeline by stage</div>
          <span className="small muted" style={{ marginLeft: 'auto' }}>This quarter · Weighted value $1.42M</span>
        </div>
        <div className="mt-2" style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 10 }}>
          {[['Qualified', 14, 412], ['Proposal', 11, 308], ['Negotiation', 9, 364], ['Won', 8, 286], ['Lost', 6, 52]].map(([s, n, v]) => (
            <div key={s} style={{ border: '1px solid var(--border)', borderRadius: 8, padding: '9px 11px' }}>
              <StageBadge stage={s} />
              <div style={{ fontWeight: 700, marginTop: 6 }}>${v}k</div>
              <div className="small muted">{n} deals</div>
            </div>
          ))}
        </div>
      </div>

      <div className="tabs mt-3">
        {[['All deals', 48], ['My deals', 14], ['Closing', 6], ['At risk', 5]].map(([t, n]) => (
          <div key={t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => { setTab(t); setPage(1); }}>{t}<span className="count">{n}</span></div>
        ))}
      </div>

      <div className="toolbar">
        <div style={{ position: 'relative', flex: 1, maxWidth: 320 }}>
          <Icon name="search" size={14} style={{ position: 'absolute', left: 9, top: 8, color: 'var(--text-4)' }} />
          <input className="input" style={{ paddingLeft: 30 }} placeholder="Search deals, companies…" value={q} onChange={e => { setQ(e.target.value); setPage(1); }} />
        </div>
        <select className="select" style={{ width: 'auto', fontSize: 12.5, padding: '4px 26px 4px 10px' }}>
          <option>Sorted by close date</option>
          <option>Sorted by value</option>
        </select>
        <span className="spacer" />
        <span className="small muted">{open.length} open · ${Math.round(open.reduce((s, d) => s + d.amount, 0) / 1000)}K open value</span>
      </div>

      <div className="card" style={{ overflowX: 'auto' }}>
        <table className="table">
          <thead>
            <tr><th>Deal</th><th>Stage</th><th>Value</th><th>Probability</th><th>Owner</th><th>Close date</th></tr>
          </thead>
          <tbody>
            {slice.map(d => (
              <tr key={d.id} style={{ cursor: 'pointer' }} onClick={() => nav(`/deals/${d.id}`)}>
                <td>
                  <div className="cell-user">
                    <Avatar name={d.company?.name || d.name} />
                    <div>
                      <div className="cell-main">{d.name}</div>
                      <div className="cell-sub">{d.company?.name}</div>
                    </div>
                  </div>
                </td>
                <td><StageBadge stage={d.stage} /></td>
                <td style={{ fontWeight: 600 }}>${Number(d.amount).toLocaleString()}</td>
                <td>
                  <div className="flex" style={{ gap: 7 }}>
                    <span className="small" style={{ width: 34 }}>{d.probability}%</span>
                    <div className="progress" style={{ width: 60 }}><div style={{ width: `${d.probability}%` }} /></div>
                  </div>
                </td>
                <td><div className="cell-user"><Avatar name={d.owner?.name || ''} size="sm" />{d.owner?.name?.split(' ')[0]}</div></td>
                <td><span className="small muted">{['Won', 'Lost'].includes(d.stage) ? 'Closed' : d.close_date}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="table-footer">
        Showing {slice.length ? (page - 1) * perPage + 1 : 0}–{(page - 1) * perPage + slice.length} of 48 deals · $880,500 open value
        <div className="pager">
          <button onClick={() => setPage(p => Math.max(1, p - 1))}>‹</button>
          {[1, 2, 3].map(p => <button key={p} className={p === page ? 'cur' : ''} onClick={() => setPage(p)}>{p}</button>)}
          <span>…</span><button>6</button>
          <button onClick={() => setPage(p => Math.min(pages, p + 1))}>›</button>
        </div>
      </div>
    </div>
  );
}
