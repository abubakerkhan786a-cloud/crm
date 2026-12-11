import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import useFetch from '../lib/useFetch.js';
import Icon from '../components/Icon.jsx';
import { Avatar, Badge, StageBadge, toast } from '../components/ui.jsx';
import { useDialogs } from '../components/dialogs.jsx';
import { api } from '../lib/api.js';

export default function Documents({ detail }) {
  const { id } = useParams();
  const nav = useNavigate();
  const { openDialog } = useDialogs();
  const { data: docs } = useFetch('/documents');
  const { data: doc } = useFetch(detail && id ? `/documents/${id}` : null);

  if (detail) {
    if (!doc) return null;
    const c = doc.content || {};
    return (
      <div className="page">
        <div className="page-header" style={{ marginBottom: 8 }}>
          <div className="crumbs">
            <span className="crumb">Documents</span><span className="sep">/</span><span className="crumb">{doc.title}</span>
          </div>
          <div className="page-actions">
            <span className="small muted">Saved just now</span>
            <button className="btn btn-ghost btn-sm" onClick={() => toast('Comments panel')}><Icon name="note" size={14} />2</button>
            <button className="btn btn-secondary" onClick={() => openDialog('Share')}>Share</button>
          </div>
        </div>
        <div style={{ maxWidth: 720, margin: '0 auto' }}>
          <div style={{ fontSize: 34, fontWeight: 700, marginBottom: 8 }}>{doc.icon} {doc.title}</div>
          <div className="flex small muted" style={{ marginBottom: 18 }}>
            <Avatar name="Ada Whitfield" size="sm" /> Ada Whitfield · Edited 2 hr ago · {doc.read_time || '12 min read'}
          </div>
          <p style={{ fontSize: 15, lineHeight: 1.65 }}>{c.intro}</p>
          <div className="card card-pad mt-3" style={{ background: 'var(--bg-2)', fontSize: 13.5 }}>{c.meta}</div>
          {(c.sections || []).map(s => (
            <div key={s.title} className="mt-4">
              <h3 style={{ fontSize: 18, fontWeight: 700 }}>{s.title}</h3>
              {s.body && <p className="mt-1" style={{ fontSize: 14.5, lineHeight: 1.65, color: 'var(--text-2)' }}>{s.body}</p>}
              {s.todos && (
                <div className="mt-2">
                  {s.todos.map(t => (
                    <div key={t} className="flex" style={{ padding: '5px 0' }}>
                      <span className="checkbox" onClick={e => { e.currentTarget.classList.toggle('checked'); toast('Playbook updated'); }} />
                      <span style={{ fontSize: 14 }}>{t}</span>
                    </div>
                  ))}
                </div>
              )}
              {s.table && (
                <table className="table mt-2">
                  <thead><tr>{s.table.head.map(h => <th key={h}>{h}</th>)}</tr></thead>
                  <tbody>
                    {s.table.rows.map(r => (
                      <tr key={r[0]}>
                        <td className="cell-main">{r[0]}</td>
                        {r.slice(1).map((cell, i) => (
                          <td key={i}>{i === 2 ? <Badge tone={cell === 'Strong' ? 'green' : 'orange'}>{cell}</Badge> : cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          ))}
          {c.linked && (
            <div className="card mt-4">
              <div className="card-pad" style={{ paddingBottom: 0 }}>
                <div className="flex">
                  <div><div className="card-title">{c.linked.title}</div><div className="card-sub">{c.linked.subtitle}</div></div>
                  <button className="link-btn" style={{ marginLeft: 'auto' }} onClick={() => nav('/databases')}>Open database →</button>
                </div>
              </div>
              <div className="card-pad">
                {c.linked.rows.map(([name, stage, amount, date]) => (
                  <div key={name} className="row-item" onClick={() => nav('/deals')}>
                    <span className="ri-main"><span className="ri-title">{name}</span></span>
                    <StageBadge stage={stage} />
                    <b style={{ width: 80, textAlign: 'right' }}>{amount}</b>
                    <span className="small muted" style={{ width: 56, textAlign: 'right' }}>{date}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  const groups = { Private: [], Teamspace: [], Shared: [] };
  (docs || []).forEach(d => (groups[d.section] = groups[d.section] || []).push(d));

  return (
    <div className="page page-wide">
      <div className="page-header">
        <div>
          <div className="page-title">Documents</div>
          <div className="page-sub">Teamspaces · Northwind Studio</div>
        </div>
        <div className="page-actions">
          <div style={{ position: 'relative' }}>
            <Icon name="search" size={14} style={{ position: 'absolute', left: 9, top: 8, color: 'var(--text-4)' }} />
            <input className="input" style={{ paddingLeft: 30, width: 220 }} placeholder="Search pages" />
          </div>
          <button className="btn btn-primary" onClick={() => openDialog('New page')}><Icon name="plus" size={14} />New page</button>
        </div>
      </div>

      <div className="detail-grid" style={{ gridTemplateColumns: '260px 1fr', alignItems: 'start' }}>
        <div className="card card-pad">
          {Object.entries(groups).map(([section, items]) => (
            <div key={section} style={{ marginBottom: 12 }}>
              <div className="pop-label">{section === 'Private' ? 'PRIVATE' : section === 'Teamspace' ? 'TEAMSPACE' : 'SHARED WITH ME'}</div>
              {items.map(d => (
                <div key={d.id} className="row-item" onClick={() => nav(`/documents/${d.id}`)}>
                  <span>{d.icon}</span>
                  <span className="ri-title">{d.title}</span>
                </div>
              ))}
            </div>
          ))}
          <div className="divider" />
          <button className="pop-item" onClick={() => openDialog('New page')}><span className="pi-icon"><Icon name="plus" size={14} /></span>Browse templates</button>
        </div>

        <div>
          {groups.Private?.map(d => (
            <div key={d.id} className="card card-pad" style={{ cursor: 'pointer', marginBottom: 12 }} onClick={() => nav(`/documents/${d.id}`)}>
              <div className="flex">
                <span style={{ fontSize: 26 }}>{d.icon}</span>
                <div className="grow" style={{ marginLeft: 10 }}>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>{d.title}</div>
                  <div className="small muted">Ada Whitfield · Edited {d.updated_at} {d.read_time ? `· ${d.read_time}` : ''}</div>
                </div>
                <Badge tone="gray">{d.section}</Badge>
              </div>
              {d.content?.intro && <p className="small mt-2" style={{ color: 'var(--text-2)', lineHeight: 1.6 }}>{d.content.intro}</p>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
