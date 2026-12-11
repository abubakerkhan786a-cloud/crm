import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useFetch from '../lib/useFetch.js';
import Icon from '../components/Icon.jsx';
import { AvatarStack, Badge, Progress, toast } from '../components/ui.jsx';
import { useDialogs } from '../components/dialogs.jsx';

const STATUS_TONE = { 'On track': 'green', 'At risk': 'orange', 'Planning': 'blue', 'Done': 'gray' };

export default function Projects() {
  const { data } = useFetch('/projects');
  const { openDialog } = useDialogs();
  const nav = useNavigate();
  const [tab, setTab] = useState('All projects');
  const [q, setQ] = useState('');

  if (!data) return null;
  const { projects, milestones } = data;
  const mine = projects.filter(p => (p.members || []).some(m => m.name === 'Ada Whitfield') || p.owner?.name === 'Ada Whitfield');
  const counts = { 'All projects': projects.length, 'Mine': mine.length, 'Shared with me': 3, 'Archived': 12 };

  const filtered = projects.filter(p => {
    if (tab === 'Mine' && !mine.includes(p)) return false;
    if (tab === 'Shared with me' && mine.includes(p)) return false;
    if (tab === 'Archived') return false;
    if (q && !`${p.name} ${p.client}`.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="page page-wide">
      <div className="page-header">
        <div>
          <div className="page-title">Projects</div>
          <div className="page-sub">9 projects in flight · 2 at risk · 4 due this month</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-secondary" onClick={() => toast('Project templates')}>Templates</button>
          <button className="btn btn-primary" onClick={() => openDialog('New project')}><Icon name="plus" size={14} />New project</button>
        </div>
      </div>

      <div className="tabs">
        {Object.keys(counts).map(t => (
          <div key={t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>{t}<span className="count">{counts[t]}</span></div>
        ))}
      </div>

      <div className="toolbar mt-2">
        <div className="search-row"><Icon name="search" size={13} />
          <input className="input" placeholder="Search projects" value={q} onChange={e => setQ(e.target.value)} />
        </div>
        <button className="chip-btn" onClick={() => toast('Sorted by due date')}><Icon name="list" size={13} />Sort</button>
        <button className="chip-btn" onClick={() => toast('Filters')}><Icon name="filter" size={13} />Filters</button>
      </div>

      {tab === 'Archived' ? (
        <div className="empty mt-3">12 archived projects · <button className="link-btn" onClick={() => toast('Showing archive')}>View archive</button></div>
      ) : (
        <div className="grid-3 mt-3" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 12 }}>
          {filtered.map(p => (
            <div key={p.id} className="card card-pad" style={{ cursor: 'pointer' }} onClick={() => nav(`/projects/${p.id}`)}>
              <div className="flex">
                <Badge tone={STATUS_TONE[p.status] || 'gray'} dot>{p.status}</Badge>
                <span className="spacer" />
                <AvatarStack names={(p.members || []).map(m => m.initials)} size={22} />
              </div>
              <div className="mt-1" style={{ fontSize: 13.5, fontWeight: 600 }}>{p.name}</div>
              <div className="small muted">{p.client}</div>
              <div className="flex mt-2">
                <span className="small muted">Progress</span>
                <span className="spacer" />
                <span className="small" style={{ fontWeight: 600 }}>{p.progress}%</span>
              </div>
              <Progress value={p.progress} tone={p.status === 'At risk' ? 'orange' : 'green'} />
              <div className="flex mt-2">
                <span className="small muted">{p.tasks_done}/{p.tasks_total} tasks</span>
                <span className="spacer" />
                <span className="small" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--text-2)' }}><Icon name="calendar" size={12} />{p.due_date}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-3">
        <div className="flex">
          <div>
            <div className="card-title">Upcoming milestones</div>
            <div className="small muted">Next 30 days</div>
          </div>
          <span className="spacer" />
          <button className="link-btn" onClick={() => nav('/calendar')}>View calendar →</button>
        </div>
        <table className="table mt-2">
          <thead><tr style={{ gridTemplateColumns: '1.6fr 1.6fr 1fr 0.8fr 0.9fr' }}><th>Milestone</th><th>Project</th><th>Owner</th><th>Due</th><th>Status</th></tr></thead>
          <tbody>
            {milestones.map(m => (
              <tr key={m.id} style={{ gridTemplateColumns: '1.6fr 1.6fr 1fr 0.8fr 0.9fr' }}>
                <td style={{ fontSize: 13, fontWeight: 600 }}>{m.name}</td>
                <td className="small" style={{ color: 'var(--text-2)', cursor: 'pointer' }} onClick={() => m.project && nav(`/projects/${m.project.id}`)}>{m.project?.name}</td>
                <td style={{ fontSize: 13 }}>{m.owner?.initials} {m.owner?.name.split(' ')[0]}</td>
                <td className="small" style={{ color: 'var(--text-2)' }}>{m.due_date}</td>
                <td><Badge tone={STATUS_TONE[m.status] || 'gray'}>{m.status}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
