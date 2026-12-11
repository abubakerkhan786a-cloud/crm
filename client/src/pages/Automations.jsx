import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useFetch from '../lib/useFetch.js';
import Icon from '../components/Icon.jsx';
import { Badge, toast } from '../components/ui.jsx';
import { useDialogs } from '../components/dialogs.jsx';
import { api } from '../lib/api.js';

export default function Automations() {
  const { data, reload } = useFetch('/automations');
  const { openDialog } = useDialogs();
  const nav = useNavigate();
  const [tab, setTab] = useState('All workflows');

  if (!data) return null;
  const rows = tab === 'Active · 5' ? data.filter(a => a.status === 'Active') : data;
  const active = data.filter(a => a.status === 'Active');
  const paused = data.filter(a => a.status === 'Paused');

  const toggle = async (a) => {
    await api.patch(`/automations/${a.id}`, { status: a.status === 'Active' ? 'Paused' : 'Active' });
    toast(a.status === 'Active' ? 'Automation paused' : 'Automation enabled');
    reload();
  };

  return (
    <div className="page page-wide">
      <div className="page-header">
        <div>
          <div className="page-title">Automations</div>
          <div className="page-sub">{active.length} active workflows · 12,480 runs this month · 99.4% success</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-secondary" onClick={() => window.toast?.('Template gallery')}>Templates</button>
          <button className="btn btn-primary" onClick={() => openDialog('New automation')}><Icon name="plus" size={14} />New automation</button>
        </div>
      </div>

      <div className="tabs">
        <div className={`tab ${tab === 'All workflows' ? 'active' : ''}`} onClick={() => setTab('All workflows')}>All workflows<span className="count">{data.length}</span></div>
        <div className={`tab ${tab === 'Active · 5' ? 'active' : ''}`} onClick={() => setTab('Active · 5')}>Active<span className="count">{active.length}</span></div>
        <div className={`tab ${tab === 'Paused' ? 'active' : ''}`} onClick={() => setTab('Paused')}>Paused<span className="count">{paused.length}</span></div>
      </div>

      <div className="mt-3">
        {rows.filter(a => tab === 'All workflows' || (tab === 'Paused' ? a.status === 'Paused' : a.status === 'Active')).map(a => (
          <div key={a.id} className="card card-pad mb-2 flex" style={{ gap: 14 }}>
            <span className="tl-icon" style={{ width: 34, height: 34 }}><Icon name="zap" size={16} /></span>
            <div className="grow" style={{ cursor: 'pointer' }} onClick={() => nav(`/automations/${a.id}`)}>
              <div className="flex">
                <b style={{ fontSize: 13.5 }}>{a.name}</b>
                <Badge tone={a.status === 'Active' ? 'green' : 'gray'} dot>{a.status}</Badge>
              </div>
              <div className="small mt-1" style={{ color: 'var(--text-2)' }}>{a.action_label}</div>
              <div className="small muted">{a.trigger_desc}</div>
            </div>
            <div style={{ textAlign: 'right', minWidth: 130 }}>
              <div style={{ fontWeight: 600, fontSize: 13 }}>{a.runs.toLocaleString()} runs</div>
              <div className="small muted">{a.last_run}</div>
              <Badge tone={a.health === 'Healthy' ? 'green' : 'orange'}>{a.health}</Badge>
            </div>
            <button className={`chip-btn ${a.status === 'Active' ? 'on' : ''}`} onClick={() => toggle(a)}>
              {a.status === 'Active' ? 'Active' : 'Paused'}
            </button>
          </div>
        ))}
      </div>
      <div className="table-footer">
        {paused.length ? <>{paused.length} workflow paused</> : 'All workflows healthy'}
        <button className="link-btn" style={{ marginLeft: 'auto' }} onClick={() => window.toast?.('Run history')}>View run history →</button>
      </div>
    </div>
  );
}
