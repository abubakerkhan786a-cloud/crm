import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import useFetch from '../lib/useFetch.js';
import Icon from '../components/Icon.jsx';
import { Avatar, Badge, toast } from '../components/ui.jsx';
import { useDialogs } from '../components/dialogs.jsx';
import { api } from '../lib/api.js';

const SECTIONS = [
  ['To do', 'todo', 'To do'],
  ['In progress', 'inprogress', 'In progress'],
  ['In review', 'inreview', 'In review'],
  ['Done', 'done', 'Done'],
];
const LABEL_TONES = { Legal: 'orange', Pricing: 'blue', Docs: 'gray', Finance: 'green', Security: 'purple', Contract: 'green', Forecast: 'orange', Data: 'blue', Intro: 'gray', Setup: 'gray', Research: 'purple' };
const BADGE_BG = { orange: 'var(--orange-bg)', blue: 'var(--blue-bg)', green: 'var(--green-bg)', purple: '#ece9f7', gray: 'var(--bg-3)' };
const BADGE_FG = { orange: 'var(--orange)', blue: 'var(--blue)', green: 'var(--green)', purple: '#6940a5', gray: 'var(--text-3)' };

export default function ProjectDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const { data: project, reload } = useFetch(`/projects/${id}`);
  const { openDialog } = useDialogs();
  const [tab, setTab] = useState('Board');
  const [dragId, setDragId] = useState(null);
  const [dragOver, setDragOver] = useState(null);

  if (!project) return null;

  const bySection = (s) => project.tasks.filter(t => t.section === s);
  const total = project.tasks.length;
  const done = bySection('Done').length;
  const pct = total ? Math.round((done / total) * 100) : 0;

  const moveTask = async (taskId, section) => {
    const status = SECTIONS.find(x => x[0] === section)[1];
    await api.patch(`/projects/${project.id}/tasks/${taskId}`, { section, status });
    toast(`Moved to ${section}`);
    reload();
  };

  const addTask = (section) => {
    openDialog('New task', { section, projectId: project.id, onDone: reload });
  };

  const drop = (section) => (e) => {
    e.preventDefault();
    setDragOver(null);
    if (dragId) moveTask(dragId, section);
    setDragId(null);
  };

  const TaskCard = (t) => (
    <div key={t.id} className="deal-card" draggable
      onDragStart={() => setDragId(t.id)} onDragEnd={() => setDragId(null)}>
      {t.label && <span className="tag" style={{ background: BADGE_BG[LABEL_TONES[t.label] || 'gray'], color: BADGE_FG[LABEL_TONES[t.label] || 'gray'], border: 'none' }}>{t.label}</span>}
      <div style={{ fontSize: 13, fontWeight: 600, marginTop: t.label ? 6 : 0 }}>{t.title}</div>
      <div className="flex mt-1">
        <Avatar name={t.assignee?.initials || '?'} size={20} />
        {t.comments > 0 && <span className="small muted" style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}><Icon name="note" size={12} />{t.comments}</span>}
        <span className="spacer" />
        {t.due_date && <span className="small" style={{ color: 'var(--text-2)' }}>{t.due_date}</span>}
      </div>
    </div>
  );

  return (
    <div className="page page-wide">
      <div className="page-header">
        <div>
          <div className="flex" style={{ gap: 8 }}>
            <div className="page-title">{project.name}</div>
            <Badge tone={project.status === 'On track' ? 'green' : project.status === 'At risk' ? 'orange' : 'blue'} dot>{project.status}</Badge>
          </div>
          <div className="page-sub">{project.client} · {pct}% complete · Due {project.due_date} · Owner {project.owner?.name}</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-secondary" onClick={() => toast('Share link copied')}><Icon name="link" size={14} />Share</button>
          <button className="btn btn-primary" onClick={() => addTask('To do')}><Icon name="plus" size={14} />Add task</button>
        </div>
      </div>

      <div className="tabs">
        {['Board', 'List', 'Timeline', 'Files', 'Notes'].map(t => (
          <div key={t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>{t}</div>
        ))}
      </div>

      <div className="toolbar mt-2">
        <button className="chip-btn" onClick={() => toast('Grouped by status')}><Icon name="grid" size={13} />Group: Status</button>
        <button className="chip-btn" onClick={() => toast('Filters')}><Icon name="filter" size={13} />Filter</button>
        <div className="search-row"><Icon name="search" size={13} /><input className="input" placeholder="Search" /></div>
      </div>

      {tab === 'Board' && (
        <div className="board mt-2">
          {SECTIONS.map(([label, , ]) => {
            const items = bySection(label);
            return (
              <div key={label} className={`board-col ${dragOver === label ? 'drag-over' : ''}`}
                onDragOver={e => { e.preventDefault(); setDragOver(label); }} onDragLeave={() => setDragOver(null)} onDrop={drop(label)}>
                <div className="board-col-head">
                  <span className="board-col-title">{label}</span>
                  <span className="board-col-meta">{items.length}</span>
                </div>
                {items.map(TaskCard)}
                <button className="add-deal" onClick={() => addTask(label)}><Icon name="plus" size={13} />Add task</button>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'List' && (
        <table className="table mt-2">
          <thead><tr style={{ gridTemplateColumns: '2.4fr 0.9fr 1fr 0.9fr 0.9fr' }}><th>Task</th><th>Label</th><th>Assignee</th><th>Comments</th><th>Due</th></tr></thead>
          <tbody>
            {project.tasks.map(t => (
              <tr key={t.id} style={{ gridTemplateColumns: '2.4fr 0.9fr 1fr 0.9fr 0.9fr' }}>
                <td style={{ fontSize: 13, fontWeight: 600 }}>{t.title}</td>
                <td>{t.label && <span className="tag">{t.label}</span>}</td>
                <td><div className="cell-user"><Avatar name={t.assignee?.initials || '?'} size={22} /><span className="small">{t.assignee?.name}</span></div></td>
                <td className="small muted">{t.comments}</td>
                <td className="small" style={{ color: 'var(--text-2)' }}>{t.due_date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {tab === 'Timeline' && (
        <div className="card card-pad mt-2">
          {project.milestones.length === 0 && <div className="muted">No milestones yet.</div>}
          {project.milestones.map(m => (
            <div key={m.id} className="tl-item">
              <span className="tl-icon"><Icon name="flag" size={13} /></span>
              <div className="tl-main">
                <div className="tl-title">{m.name}</div>
                <div className="tl-time">Owner {m.owner?.name} · Due {m.due_date}</div>
              </div>
              <Badge tone={m.status === 'On track' ? 'green' : 'orange'}>{m.status}</Badge>
            </div>
          ))}
        </div>
      )}

      {tab === 'Files' && (
        <div className="card card-pad mt-2">
          {[['Meridian_Renewal_Addendum_v3.pdf', 'PDF · 248 KB · signed by legal'], ['Meridian seat model.xlsx', 'XLSX · 42 KB'], ['CFO walkthrough deck.pdf', 'PDF · 1.8 MB']].map(([f, meta]) => (
            <div key={f} className="row-item">
              <span className="tl-icon" style={{ width: 30, height: 30 }}><Icon name="doc" size={13} /></span>
              <div className="grow"><div style={{ fontSize: 13, fontWeight: 600 }}>{f}</div><div className="small muted">{meta}</div></div>
              <button className="btn btn-ghost btn-sm" onClick={() => toast('Download started')}><Icon name="external" size={13} /></button>
            </div>
          ))}
        </div>
      )}

      {tab === 'Notes' && (
        <div className="card card-pad mt-2" style={{ maxWidth: 680 }}>
          <div className="card-title">Notes</div>
          <textarea className="textarea mt-2" rows={6} placeholder="Add project notes…" onBlur={e => e.target.value && toast('Note saved')} />
        </div>
      )}
    </div>
  );
}
