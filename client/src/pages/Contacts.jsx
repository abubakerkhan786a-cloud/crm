import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useFetch from '../lib/useFetch.js';
import Icon from '../components/Icon.jsx';
import { Avatar, Badge, useClickOutside } from '../components/ui.jsx';
import { useDialogs, FilterPanel } from '../components/dialogs.jsx';

export default function Contacts() {
  const [tab, setTab] = useState('All contacts');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState('Sorted by last contacted');
  const [filters, setFilters] = useState([{ field: 'Owner', op: 'is not', val: '' }]);
  const [filterOpen, setFilterOpen] = useState(false);
  const [selected, setSelected] = useState(new Set());
  const filterRef = useClickOutside(() => setFilterOpen(false));
  const nav = useNavigate();
  const { openDialog } = useDialogs();
  const { data } = useFetch(`/contacts?tab=${encodeURIComponent(tab)}&q=${encodeURIComponent(q)}`);

  const tabs = useMemo(() => [
    ['All contacts', '4,862'], ['My contacts', '412'], ['Champions', '148'],
  ], []);

  const rows = data || [];
  const perPage = 12;
  const pages = Math.max(1, Math.ceil(rows.length / perPage));
  const slice = rows.slice((page - 1) * perPage, page * perPage);

  const toggleAll = () => {
    const all = slice.every(r => selected.has(r.id));
    setSelected(prev => {
      const next = new Set(prev);
      slice.forEach(r => all ? next.delete(r.id) : next.add(r.id));
      return next;
    });
  };

  const deleteSelected = async () => {
    for (const id of selected) await apiDelete(id);
    setSelected(new Set());
    window.dispatchEvent(new Event('trellis:refresh'));
  };
  const apiDelete = async (id) => { const { api } = await import('../lib/api.js'); await api.del(`/contacts/${id}`); };

  return (
    <div className="page page-wide">
      <div className="page-header">
        <div>
          <div className="page-title">Contacts</div>
          <div className="page-sub">4,862 contacts · 312 active this month · 148 champions</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-secondary" onClick={() => openDialog('Import CSV')}><Icon name="import" size={14} />Import</button>
          <button className="btn btn-secondary" onClick={() => { toast('Export started · CSV will be emailed'); }}><Icon name="export" size={14} />Export</button>
          <button className="btn btn-primary" onClick={() => openDialog('New contact')}><Icon name="plus" size={14} />New contact</button>
        </div>
      </div>

      <div className="tabs">
        {tabs.map(([label, count]) => (
          <div key={label} className={`tab ${tab === label ? 'active' : ''}`} onClick={() => { setTab(label); setPage(1); }}>
            {label}<span className="count">{count}</span>
          </div>
        ))}
      </div>

      <div className="toolbar">
        <div style={{ position: 'relative', flex: 1, maxWidth: 320 }}>
          <Icon name="search" size={14} style={{ position: 'absolute', left: 9, top: 8, color: 'var(--text-4)' }} />
          <input className="input" style={{ paddingLeft: 30 }} placeholder="Search contacts, emails…" value={q} onChange={e => { setQ(e.target.value); setPage(1); }} />
        </div>
        <div style={{ position: 'relative' }} ref={filterRef}>
          <button className={`chip-btn ${filters.length ? 'on' : ''}`} onClick={() => setFilterOpen(o => !o)}>
            <Icon name="filter" size={13} /> Filters {filters.length ? filters.length : ''}
          </button>
          {filterOpen && (
            <div className="popover" style={{ top: 32, left: 0 }}>
              <FilterPanel value={filters} onChange={f => { setFilters(f); setFilterOpen(false); }} fields={['Owner', 'Company', 'Lead source', 'Tags']} />
            </div>
          )}
        </div>
        <select className="select" style={{ width: 'auto', fontSize: 12.5, padding: '4px 26px 4px 10px' }} value={sort} onChange={e => setSort(e.target.value)}>
          <option>Sorted by last contacted</option>
          <option>Sorted by name</option>
          <option>Sorted by company</option>
        </select>
        <span className="spacer" />
        {selected.size > 0 && (
          <>
            <span className="small muted">{selected.size} selected ·</span>
            <button className="link-btn" onClick={deleteSelected} style={{ color: 'var(--red)' }}>Delete</button>
            <button className="link-btn" onClick={() => setSelected(new Set())}>Clear</button>
          </>
        )}
      </div>

      <div className="card" style={{ overflowX: 'auto' }}>
        <table className="table">
          <thead>
            <tr>
              <th style={{ width: 34 }}>
                <input type="checkbox" checked={slice.length > 0 && slice.every(r => selected.has(r.id))} onChange={toggleAll} />
              </th>
              <th>Name</th><th>Company</th><th>Owner</th><th>Lead source</th><th>Last contacted</th><th style={{ width: 30 }}></th>
            </tr>
          </thead>
          <tbody>
            {slice.map(c => (
              <tr key={c.id} onClick={() => nav(`/contacts/${c.id}`)} style={{ cursor: 'pointer' }}>
                <td onClick={e => e.stopPropagation()}>
                  <input type="checkbox" checked={selected.has(c.id)} onChange={() => setSelected(p => { const n = new Set(p); n.has(c.id) ? n.delete(c.id) : n.add(c.id); return n; })} />
                </td>
                <td>
                  <div className="cell-user">
                    <Avatar name={c.name} />
                    <div>
                      <div className="cell-main">{c.name} {c.champion ? <Badge tone="purple">Champion</Badge> : null}</div>
                      <div className="cell-sub">{c.email}</div>
                    </div>
                  </div>
                </td>
                <td>{c.company?.name}</td>
                <td><div className="cell-user"><Avatar name={c.owner?.name || ''} size="sm" />{c.owner?.name?.split(' ')[0]} {(c.owner?.name || '').split(' ')[1]?.[0]}.</div></td>
                <td><span className="small muted">{c.lead_source}</span></td>
                <td><span className="small muted">{c.last_contacted}</span></td>
                <td onClick={e => e.stopPropagation()}>
                  <RowMenu id={c.id} onDeleted={() => window.dispatchEvent(new Event('trellis:refresh'))} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <button className="add-deal" onClick={() => openDialog('New contact')}>+ Add contact</button>
      </div>
      <div className="table-footer">
        Showing {slice.length ? ((page - 1) * perPage) + 1 : 0}–{(page - 1) * perPage + slice.length} of 4,862 contacts
        <div className="pager">
          <button onClick={() => setPage(p => Math.max(1, p - 1))}>‹</button>
          {[1, 2, 3].map(p => <button key={p} className={p === page ? 'cur' : ''} onClick={() => setPage(p)}>{p}</button>)}
          <span>…</span>
          <button>406</button>
          <button onClick={() => setPage(p => Math.min(pages, p + 1))}>›</button>
        </div>
      </div>
    </div>
  );
}

function RowMenu({ id, onDeleted }) {
  const [open, setOpen] = useState(false);
  const ref = useClickOutside(() => setOpen(false));
  const { openDialog } = useDialogs();
  return (
    <span style={{ position: 'relative', display: 'inline-block' }} ref={ref}>
      <button className="btn-ghost btn" style={{ padding: 2 }} onClick={() => setOpen(o => !o)}><Icon name="dots" size={15} /></button>
      {open && (
        <div className="popover" style={{ right: 0, top: 24, width: 190 }}>
          <button className="pop-item" onClick={() => setOpen(false)}><span className="pi-icon"><Icon name="external" size={14} /></span>Open record<span className="pi-kbd kbd">⏎</span></button>
          <button className="pop-item" onClick={() => { setOpen(false); openDialog('Log activity'); }}><span className="pi-icon"><Icon name="note" size={14} /></span>Edit fields</button>
          <button className="pop-item" onClick={() => setOpen(false)}><span className="pi-icon"><Icon name="dup" size={14} /></span>Duplicate</button>
          <div className="pop-sep" />
          <button className="pop-item" onClick={() => { setOpen(false); openDialog('Delete confirmation', { label: 'contact', kind: 'contact', onDeleted: async () => { const { api } = await import('../lib/api.js'); await api.del(`/contacts/${id}`); onDeleted(); } }); }}>
            <span className="pi-icon"><Icon name="trash" size={14} /></span>Delete
          </button>
        </div>
      )}
    </span>
  );
}
