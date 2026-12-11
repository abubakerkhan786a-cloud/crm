import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import useFetch from '../lib/useFetch.js';
import Icon from '../components/Icon.jsx';
import { Badge, toast } from '../components/ui.jsx';
import { api } from '../lib/api.js';

export default function AutomationDetail() {
  const { id } = useParams();
  const { data: a, reload } = useFetch(`/automations/${id}`);
  const nav = useNavigate();
  const [name, setName] = useState(null);
  if (!a) return null;
  const cfg = a.config || {};

  const save = async () => {
    await api.patch(`/automations/${a.id}`, { name: name ?? a.name });
    toast('Workflow saved');
    setName(null);
    reload();
  };
  const test = async () => {
    await api.post(`/automations/${a.id}/test`);
    toast('Test run succeeded');
    reload();
  };
  const toggle = async () => {
    await api.patch(`/automations/${a.id}`, { status: a.status === 'Active' ? 'Paused' : 'Active' });
    reload();
  };

  return (
    <div className="page page-wide">
      <div className="page-header">
        <div>
          <div className="flex">
            <span className="page-title" style={{ fontSize: 21 }}>{name ?? a.name}</span>
            <Badge tone={a.status === 'Active' ? 'green' : 'gray'} dot>{a.status}</Badge>
          </div>
          <div className="page-sub">Version {a.version} · edited {a.edited_at} by {a.edited_by || 'Ada'}</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-secondary" onClick={test}><Icon name="bolt" size={14} />Test</button>
          <button className="btn btn-secondary" onClick={toggle}>{a.status === 'Active' ? 'Pause' : 'Enable'}</button>
          <button className="btn btn-primary" onClick={save}>Save</button>
        </div>
      </div>

      <div className="detail-grid" style={{ gridTemplateColumns: '1.4fr 1fr', alignItems: 'start' }}>
        <div>
          <div className="card card-pad">
            <div className="flex"><div className="card-title">WORKFLOW</div><span className="badge green" style={{ marginLeft: 'auto' }}>100%</span></div>
            <div className="mt-3" style={{ display: 'grid', gap: 10 }}>
              <div className="card card-pad" style={{ background: 'var(--bg-2)' }}>
                <div className="pop-label" style={{ paddingLeft: 0 }}>WHEN</div>
                <div style={{ fontWeight: 600 }}>{cfg.when || a.name}</div>
                <div className="small muted">{cfg.whenScope || 'Pipeline · Enterprise'}</div>
              </div>
              <div style={{ textAlign: 'center', color: 'var(--text-4)' }}>↓</div>
              <div className="card card-pad" style={{ background: 'var(--bg-2)' }}>
                <div className="pop-label" style={{ paddingLeft: 0 }}>IF</div>
                <div style={{ fontWeight: 600 }}>{cfg.condition || 'ARR over $50,000'}</div>
                <div className="small muted">Otherwise stop</div>
              </div>
              <div style={{ textAlign: 'center', color: 'var(--text-4)' }}>↓</div>
              <div className="card card-pad" style={{ background: 'var(--bg-2)' }}>
                <div className="pop-label" style={{ paddingLeft: 0 }}>THEN · CREATE</div>
                <div style={{ fontWeight: 600 }}>{cfg.thenCreate || cfg.actions?.[0] || a.action_label}</div>
                <div className="small muted">{cfg.thenCreate ? 'Template v3 · owner: AE' : 'Action'}</div>
              </div>
              <div style={{ textAlign: 'center', color: 'var(--text-4)' }}>↓</div>
              <div className="card card-pad" style={{ background: 'var(--bg-2)' }}>
                <div className="pop-label" style={{ paddingLeft: 0 }}>THEN · NOTIFY</div>
                <div style={{ fontWeight: 600 }}>{cfg.thenNotify || '#customer-success'}</div>
                <div className="small muted">{cfg.thenExtra || 'Mention deal owner'}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="card card-pad">
          <div className="flex">
            <div className="card-title">Recent runs</div>
            <button className="link-btn" style={{ marginLeft: 'auto' }}>View all {a.runs.toLocaleString()} runs →</button>
          </div>
          <table className="table mt-2">
            <thead><tr><th>Time</th><th>Status</th><th>Triggered by</th><th>Duration</th></tr></thead>
            <tbody>
              {a.runs.map(r => (
                <tr key={r.id}>
                  <td className="small">{r.time}</td>
                  <td><Badge tone={r.status === 'Succeeded' ? 'green' : 'red'} dot>{r.status}</Badge></td>
                  <td className="small">{r.triggered_by}</td>
                  <td className="small muted">{r.duration}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
