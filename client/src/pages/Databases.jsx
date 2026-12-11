import React, { useState } from 'react';
import useFetch from '../lib/useFetch.js';
import Icon from '../components/Icon.jsx';
import { Avatar, Badge, toast } from '../components/ui.jsx';
import { useDialogs, FilterPanel } from '../components/dialogs.jsx';

const RISK_TONE = { Low: 'green', Medium: 'orange', High: 'red' };
const STAGE_TONE = { Negotiation: 'blue', Proposal: 'orange', Qualified: 'purple', Won: 'green', Discovery: 'blue', Lost: 'red' };

export default function Databases() {
  const { data: records, reload } = useFetch('/databases/renewals/records');
  const { openDialog } = useDialogs();
  const [view, setView] = useState('Table');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('Sort: Renewal date');
  const [group, setGroup] = useState('Group: Stage');
  const [filters, setFilters] = useState([{ field: 'Stage', op: 'is not', val: 'Lost' }]);
  const [filterOpen, setFilterOpen] = useState(false);

  if (!records) return null;
  let rows = records.filter(r => (r.Account || '').toLowerCase().includes(q.toLowerCase()));
  if (filters.length) {
    for (const f of filters) {
      if (!f.val) continue;
      rows = rows.filter(r => f.op === 'is not' ? r[f.field] !== f.val : f.op === 'is' ? r[f.field] === f.val : (r[f.field] || '').includes(f.val));
    }
  }
  const groups = {};
  rows.forEach(r => { const k = group === 'Group: Stage' ? (r.Stage || '—') : 'All records'; (groups[k] = groups[k] || []).push(r); });
  const totalArr = rows.reduce((s, r) => s + Number((r.ARR || '$0').replace(/[$,]/g, '')), 0);

  return (
    <div className="page page-wide">
      <div className="page-header">
        <div>
          <div className="page-title">Renewals</div>
          <div className="page-sub">248 records · Linked to Companies and Deals · Rollup totals from 248 open records</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-secondary" onClick={() => openDialog('Import CSV')}><Icon name="import" size={14} />Import CSV</button>
          <button className="btn btn-secondary" onClick={() => window.toast?.('Export started')}><Icon name="export" size={14} />Export</button>
          <button className="btn btn-primary" onClick={() => openDialog('New record')}><Icon name="plus" size={14} />New record</button>
        </div>
      </div>

      <div className="tabs">
        {['Table', 'Board', 'List', 'Gallery', 'Calendar', 'Timeline'].map(v => (
          <div key={v} className={`tab ${view === v ? 'active' : ''}`} onClick={() => setView(v)}>{v}</div>
        ))}
        <span className="spacer" />
        <span className="small muted" style={{ alignSelf: 'center' }}>6 views · last edited by Ada</span>
      </div>

      <div className="toolbar" style={{ position: 'relative' }}>
        <button className={`chip-btn ${filters.length ? 'on' : ''}`} onClick={() => setFilterOpen(o => !o)}>
          <Icon name="filter" size={13} /> Filter: {filters[0] ? `${filters[0].field} ${filters[0].op} ${filters[0].val}` : 'none'}
        </button>
        {filterOpen && (
          <div className="popover" style={{ top: 36, left: 0 }}>
            <FilterPanel value={filters} onChange={f => { setFilters(f); setFilterOpen(false); }} fields={['Stage', 'Owner', 'Renewal', 'Risk']} />
          </div>
        )}
        <select className="select" style={{ width: 'auto', fontSize: 12.5, padding: '4px 26px 4px 10px' }} value={sort} onChange={e => setSort(e.target.value)}>
          <option>Sort: Renewal date</option><option>Sort: ARR</option><option>Sort: Account</option>
        </select>
        <select className="select" style={{ width: 'auto', fontSize: 12.5, padding: '4px 26px 4px 10px' }} value={group} onChange={e => setGroup(e.target.value)}>
          <option>Group: Stage</option><option>No grouping</option>
        </select>
        <div style={{ position: 'relative', marginLeft: 'auto' }}>
          <Icon name="search" size={14} style={{ position: 'absolute', left: 9, top: 8, color: 'var(--text-4)' }} />
          <input className="input" style={{ paddingLeft: 30, width: 220 }} placeholder="Search records" value={q} onChange={e => setQ(e.target.value)} />
        </div>
      </div>

      {Object.entries(groups).map(([g, items]) => (
        <div key={g} className="mt-3">
          <div className="flex" style={{ marginBottom: 6 }}>
            <StageBadge stage={g === 'All records' ? 'Qualified' : g} />
            <span className="badge gray">{items.length}</span>
          </div>
          <div className="card" style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr><th>Account</th><th>Stage</th><th>Owner</th><th>ARR</th><th>Renewal</th><th>Risk</th><th>Usage</th><th style={{ width: 30 }}></th></tr>
              </thead>
              <tbody>
                {items.map((r, i) => (
                  <tr key={r.id}>
                    <td>
                      <div className="cell-main">{r.Account}</div>
                      <div className="cell-sub">{r.Meta}</div>
                    </td>
                    <td><Badge tone={STAGE_TONE[r.Stage] || 'gray'}>{r.Stage}</Badge></td>
                    <td><div className="cell-user"><Avatar name={r.Owner || ''} size="sm" />{r.Owner}</div></td>
                    <td style={{ fontWeight: 600 }}>{r.ARR}</td>
                    <td><span className="small muted">{r.Renewal}</span></td>
                    <td><Badge tone={RISK_TONE[r.Risk] || 'gray'}>{r.Risk}</Badge></td>
                    <td><span className="small muted">{r.Usage}</span></td>
                    <td>
                      <button className="btn-ghost btn" style={{ padding: 2 }} onClick={() => window.toast?.('Row actions')}>
                        <Icon name="dots" size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
                <tr>
                  <td colSpan={7} style={{ border: 'none' }}>
                    <button className="add-deal" onClick={() => openDialog('New record')}>+ New record</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      ))}

      <div className="detail-grid mt-4" style={{ gridTemplateColumns: '1fr 260px', alignItems: 'start' }}>
        <div className="table-footer" style={{ paddingTop: 0 }}>
          12 of 248 records
          <span style={{ marginLeft: 'auto', fontWeight: 600, color: 'var(--text)' }}>Σ ${totalArr.toLocaleString()} ARR</span>
        </div>
        <div className="card card-pad">
          <div className="card-title">Properties</div>
          <div className="small muted">18 types · 7 shown in this view</div>
          <div className="mt-2">
            {[['Account', 'text', 'Aa'], ['Stage', 'status', '◐'], ['Owner', 'person', '@'], ['ARR', 'number', '#'], ['Renewal date', 'date', '◹'], ['Risk', 'rollup', 'Σ'], ['Usage', 'formula', 'ƒ']].map(([name, type, glyph]) => (
              <div key={name} className="row-item">
                <span className="small muted" style={{ width: 18 }}>{glyph}</span>
                <span className="ri-title">{name}</span>
                <span className="small muted" style={{ marginLeft: 'auto' }}>{type}</span>
              </div>
            ))}
          </div>
          <button className="add-deal" onClick={() => window.toast?.('Add a property')}>+ Add a property</button>
          <div className="divider" />
          <div className="card-title" style={{ fontSize: 12.5 }}>SAVED VIEWS</div>
          <div className="mt-1">
            {[['All renewals', '12 records · sorted by date'], ['This quarter', 'Filter: Renewal < Apr 1'], ['At risk', 'Filter: Risk is High'], ['By owner', 'Grouped by owner']].map(([n, s]) => (
              <div key={n} className="row-item">
                <span className="ri-main"><span className="ri-title">{n}</span><span className="ri-sub">{s}</span></span>
              </div>
            ))}
          </div>
          <div className="small muted mt-2">Changes save automatically</div>
        </div>
      </div>
    </div>
  );
}
