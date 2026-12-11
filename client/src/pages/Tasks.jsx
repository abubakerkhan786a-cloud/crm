import React, { useEffect, useState } from 'react';
import useFetch from '../lib/useFetch.js';
import Icon from '../components/Icon.jsx';
import { Avatar, Badge, Checkbox, PriorityBadge, toast } from '../components/ui.jsx';
import { useDialogs } from '../components/dialogs.jsx';
import { api } from '../lib/api.js';

export default function Tasks() {
  const { data, reload } = useFetch('/tasks');
  const { openDialog } = useDialogs();
  const [view, setView] = useState('My tasks');
  const [sel, setSel] = useState(null);
  const [hideDone, setHideDone] = useState(false);

  useEffect(() => { if (data && !sel && data.tasks.length) setSel(data.tasks[0].id); }, [data]); // eslint-disable-line
  useEffect(() => { if (sel && data && !data.tasks.find(t => t.id === sel)) setSel(data.tasks[0]?.id); }, [data, sel]); // eslint-disable-line

  if (!data) return null;
  const tasks = data.tasks.filter(t => !hideDone || t.status !== 'Completed');

  const groups = [
    ['Overdue', t => t.status === 'Open' && t.due_date === 'Yesterday'],
    ['Today', t => t.status === 'Open' && t.due_date === 'Today'],
    ['Tomorrow', t => t.status === 'Open' && t.due_date === 'Tomorrow'],
    ['This week', t => t.status === 'Open' && ['Thu', 'Fri'].includes(t.due_date)],
    ['Completed today', t => t.status === 'Completed'],
  ];

  const toggleDone = async (t) => {
    await api.patch(`/tasks/${t.id}`, { status: t.status === 'Completed' ? 'Open' : 'Completed' });
    reload();
  };

  const selected = tasks.find(t => t.id === sel);

  return (
    <div className="page page-wide">
      <div className="page-header">
        <div>
          <div className="page-title">My tasks</div>
          <div className="page-sub">12 open · 4 due today · 1 overdue · 24 completed this week</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-secondary"><Icon name="filter" size={14} />Filter</button>
          <button className="btn btn-secondary" onClick={() => window.toast?.('Templates')}>Templates</button>
          <button className="btn btn-primary" onClick={() => openDialog('New task')}><Icon name="plus" size={14} />New task</button>
        </div>
      </div>

      <div className="tabs">
        {['My tasks', 'All tasks', 'Board', 'Calendar', 'Timeline'].map(v => (
          <div key={v} className={`tab ${view === v ? 'active' : ''}`} onClick={() => setView(v)}>{v}</div>
        ))}
        <span className="spacer" />
        <span className="small muted" style={{ alignSelf: 'center' }}>Grouped by due date</span>
      </div>

      <div className="detail-grid mt-3" style={{ gridTemplateColumns: '1.5fr 1fr', alignItems: 'start' }}>
        <div className="card card-pad">
          {groups.map(([label, fn]) => {
            const items = tasks.filter(fn);
            if (!items.length) return null;
            return (
              <div key={label} style={{ marginBottom: 14 }}>
                <div className="flex" style={{ marginBottom: 4 }}>
                  <b style={{ fontSize: 12.5 }}>{label}</b>
                  <span className="badge gray">{items.length}</span>
                  {label === 'Completed today' && (
                    <button className="link-btn" style={{ marginLeft: 'auto' }} onClick={() => setHideDone(h => !h)}>{hideDone ? 'Show' : 'Hide completed'}</button>
                  )}
                </div>
                {items.map(t => (
                  <div key={t.id} className={`row-item ${sel === t.id ? '' : ''}`}
                    style={{ background: sel === t.id ? 'var(--bg-3)' : undefined, borderRadius: 8 }}
                    onClick={() => setSel(t.id)}>
                    <Checkbox checked={t.status === 'Completed'} onChange={() => toggleDone(t)} />
                    <Avatar name={t.assignee?.name || ''} size="sm" />
                    <span className="ri-main">
                      <span className="ri-title" style={{ textDecoration: t.status === 'Completed' ? 'line-through' : undefined }}>{t.title}</span>
                      <span className="ri-sub">{t.context}</span>
                    </span>
                    <span className="small muted">{t.status === 'Completed' ? `Done ${t.completed_at}` : t.due_time || t.due_date}</span>
                    <PriorityBadge p={t.priority} />
                  </div>
                ))}
              </div>
            );
          })}
          <button className="add-deal" onClick={() => openDialog('New task')}>+ Add task</button>
        </div>

        {selected && (
          <div className="card card-pad">
            <div className="flex">
              <b style={{ fontSize: 16 }}>{selected.title}</b>
            </div>
            <div className="flex mt-1">
              {selected.status === 'Open' && selected.due_date === 'Yesterday' ? <Badge tone="red" dot>Overdue</Badge> : null}
              <PriorityBadge p={selected.priority} />
            </div>
            <div className="mt-2">
              <div className="kv"><span className="k">Assignee</span><span className="v flex"><Avatar name={selected.assignee?.name || ''} size="sm" />{selected.assignee?.name}</span></div>
              <div className="kv"><span className="k">Due date</span><span className="v">{selected.due_date}{selected.due_time ? `, ${selected.due_time}` : ''}</span></div>
              <div className="kv"><span className="k">Project</span><span className="v">{selected.context}</span></div>
              <div className="kv"><span className="k">Labels</span><span className="v">{(selected.labels || []).join(', ')}</span></div>
              <div className="kv"><span className="k">Created</span><span className="v">{selected.created_at} · {selected.created_by}</span></div>
            </div>
            {selected.description && (
              <>
                <div className="pop-label" style={{ paddingLeft: 0 }}>DESCRIPTION</div>
                <p className="small" style={{ lineHeight: 1.55 }}>{selected.description}</p>
              </>
            )}
            {selected.subtasks?.length > 0 && (
              <>
                <div className="pop-label mt-3" style={{ paddingLeft: 0 }}>
                  SUBTASKS · {selected.subtasks.filter(s => s.done).length} OF {selected.subtasks.length}
                </div>
                {selected.subtasks.map(s => (
                  <div key={s.id} className="flex" style={{ padding: '5px 0' }}>
                    <Checkbox checked={!!s.done} onChange={async () => { await api.patch(`/tasks/${selected.id}/subtasks/${s.id}`, { done: !s.done }); reload(); }} />
                    <span className="small" style={{ textDecoration: s.done ? 'line-through' : undefined }}>{s.title}</span>
                  </div>
                ))}
              </>
            )}
            {selected.attachments?.length > 0 && (
              <>
                <div className="pop-label mt-3" style={{ paddingLeft: 0 }}>ATTACHMENTS</div>
                {selected.attachments.map(a => (
                  <div key={a.id} className="row-item">
                    <Icon name="doc" size={15} />
                    <span className="ri-main">
                      <span className="ri-title">{a.name}</span>
                    </span>
                    <span className="small muted">{a.size}</span>
                  </div>
                ))}
              </>
            )}
            <div className="divider" />
            <div className="flex">
              <Avatar name="Marcus Reed" size="sm" />
              <input className="input" placeholder="Add a comment…"
                onKeyDown={e => { if (e.key === 'Enter' && e.target.value) { toast('Comment added'); e.target.value = ''; } }} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
