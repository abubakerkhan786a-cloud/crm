import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import useFetch from '../lib/useFetch.js';
import Icon from '../components/Icon.jsx';
import { Avatar, Badge, toast } from '../components/ui.jsx';
import { useDialogs } from '../components/dialogs.jsx';
import { ScoreRing } from '../components/ui.jsx';

const TYPE_ICONS = { Email: 'mail', Call: 'phone', Meeting: 'meeting', Note: 'note', Form: 'note', Automation: 'zap', Stage: 'pipeline', File: 'attach', Task: 'check', Signal: 'zap' };

export default function LeadDetail() {
  const { id } = useParams();
  const { data: l } = useFetch(`/leads/${id}`);
  const nav = useNavigate();
  const { openDialog } = useDialogs();
  if (!l) return null;
  const qual = l.qualification || {};

  return (
    <div className="page page-wide">
      <div className="page-header">
        <div className="flex" style={{ gap: 14 }}>
          <Avatar name={l.name} size="lg" />
          <div>
            <div className="flex">
              <span className="page-title" style={{ fontSize: 21 }}>{l.name}</span>
              <Badge tone="gray">{l.status === 'Converted' ? 'New lead' : l.status}</Badge>
              <Badge tone="dark">Score {l.score}</Badge>
            </div>
            <div className="page-sub">{l.company} {l.source?.includes('Demo') ? 'Inbound demo request' : l.source} · Owner {l.owner?.name} · Created {l.created_at}</div>
          </div>
        </div>
        <div className="page-actions">
          <button className="btn btn-primary" onClick={() => openDialog('Convert lead to deal', { lead: l })}>Convert to deal</button>
          <button className="btn btn-secondary" onClick={() => openDialog('Compose email', { to: l.email })}><Icon name="mail" size={14} />Email</button>
          <button className="btn btn-secondary" onClick={() => window.toast?.(`Calling ${l.name}…`)}><Icon name="phone" size={14} />Call</button>
        </div>
      </div>

      <div className="tabs">
        {['Overview', 'Activity', 'Scoring', 'Notes', 'Emails', 'Files'].map((t, i) => (
          <div key={t} className={`tab ${i === 0 ? 'active' : ''}`}>{t}</div>
        ))}
      </div>

      <div className="detail-grid mt-4">
        <div>
          <div className="card card-pad">
            <div className="flex"><div className="card-title">Lead details</div><button className="link-btn">Edit fields</button></div>
            <div className="mt-2">
              <div className="kv"><span className="k">Email</span><span className="v">{l.email}</span></div>
              <div className="kv"><span className="k">Phone</span><span className="v">{l.phone || '—'}</span></div>
              <div className="kv"><span className="k">Company</span><span className="v">{l.company}</span></div>
              <div className="kv"><span className="k">Job title</span><span className="v">{l.job_title || '—'}</span></div>
              <div className="kv"><span className="k">Lead source</span><span className="v">{l.source}</span></div>
              <div className="kv"><span className="k">Owner</span><span className="v">{l.owner?.name}</span></div>
              <div className="kv"><span className="k">Created</span><span className="v">{l.created_at}</span></div>
              <div className="kv"><span className="k">Last touch</span><span className="v">{l.last_touch || '—'}</span></div>
              <div className="kv"><span className="k">Stage</span><span className="v">{l.status}</span></div>
              <div className="kv"><span className="k">Score</span><span className="v">{l.score} / 100</span></div>
              <div className="kv"><span className="k">Employees</span><span className="v">240</span></div>
              <div className="kv"><span className="k">Industry</span><span className="v">Logistics</span></div>
            </div>
          </div>

          <div className="card card-pad mt-4">
            <div className="flex">
              <div className="card-title">Qualification</div>
              <span className="small muted">{Object.values(qual).filter(q => q.state === 'Confirmed').length} of {Object.keys(qual).length || 4} verified</span>
            </div>
            <div className="small muted">Updated by automation · 2 days ago</div>
            <div className="mt-2">
              {Object.entries(qual).map(([k, q]) => (
                <div key={k} className="row-item" style={{ border: '1px solid var(--border)', borderRadius: 8, marginBottom: 6 }}>
                  <span className="ri-main">
                    <span className="ri-title">{k}</span>
                    <span className="ri-sub">{q.detail}</span>
                  </span>
                  <Badge tone={q.state === 'Confirmed' ? 'green' : 'orange'}>{q.state}</Badge>
                </div>
              ))}
              {!Object.keys(qual).length && <div className="empty">Qualification runs automatically as activity is logged.</div>}
            </div>
          </div>

          <div className="card card-pad mt-4">
            <div className="flex"><div className="card-title">Activity</div><button className="link-btn">View all</button></div>
            <div className="mt-2">
              {l.activities.map(a => (
                <div key={a.id} className="tl-item">
                  <span className="tl-icon"><Icon name={TYPE_ICONS[a.type] || 'note'} size={13} /></span>
                  <div className="tl-main">
                    <div className="tl-title">{a.title}</div>
                    {a.body && <div className="tl-body">{a.body}</div>}
                  </div>
                  <span className="tl-time">{a.created_at}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div>
          <div className="card card-pad">
            <div className="flex">
              <div>
                <div className="card-title">Lead score</div>
                <Badge tone="green">{l.status === 'Converted' ? 'New' : l.status}</Badge>
              </div>
              <span className="spacer" />
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 24, fontWeight: 700 }}>{l.score} / 100</div>
                <div className="small" style={{ color: 'var(--green)' }}>+8 this week</div>
              </div>
            </div>
            <div className="mt-2">
              {[['Fit', l.fit], ['Engagement', l.engagement], ['Intent', l.intent]].map(([k, v]) => (
                <div key={k} className="flex" style={{ padding: '5px 0' }}>
                  <span className="small" style={{ width: 90 }}>{k}</span>
                  <div className="progress grow"><div style={{ width: `${v}%` }} /></div>
                  <span className="small" style={{ width: 28, textAlign: 'right' }}>{v}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card card-pad mt-4" style={{ borderColor: 'var(--text)' }}>
            <div className="card-title">Recommended next step</div>
            <p className="small mt-1" style={{ lineHeight: 1.55 }}>
              All qualification criteria are verified except timeline. Convert to a deal and send the renewal-style proposal so legal review can start in parallel.
            </p>
            <button className="btn btn-primary btn-sm mt-2" style={{ width: '100%', justifyContent: 'center' }} onClick={() => openDialog('Convert lead to deal', { lead: l })}>Convert to deal</button>
            <div className="small muted mt-1" style={{ textAlign: 'center' }}>Creates a deal, company link and onboarding project</div>
          </div>

          <div className="card card-pad mt-4">
            <div className="flex">
              <Avatar name={l.company} size="lg" />
              <div>
                <b>{l.company}</b>
                <div className="small muted">Logistics · 240 employees · Gothenburg</div>
              </div>
            </div>
            <div className="form-row mt-2" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
              <div style={{ textAlign: 'center' }}><Badge tone="gray">New</Badge><div className="small muted mt-1">Lifecycle</div></div>
              <div style={{ textAlign: 'center' }}><div style={{ fontWeight: 700 }}>0</div><div className="small muted">Open deals</div></div>
              <div style={{ textAlign: 'center' }}><div style={{ fontWeight: 700 }}>2</div><div className="small muted">Similar leads</div></div>
            </div>
          </div>

          <div className="card card-pad mt-4">
            <div className="card-title">Similar leads</div>
            <div className="mt-2">
              {l.similar.map(s => (
                <div key={s.id} className="row-item" onClick={() => nav(`/leads/${s.id}`)}>
                  <Avatar name={s.name} />
                  <span className="ri-main">
                    <span className="ri-title">{s.name}</span>
                    <span className="ri-sub">{s.company}</span>
                  </span>
                  <ScoreRing value={s.score} size={24} />
                </div>
              ))}
            </div>
            <div className="small muted mt-1">Matched on company size, industry and source.</div>
          </div>
        </div>
      </div>
    </div>
  );
}
