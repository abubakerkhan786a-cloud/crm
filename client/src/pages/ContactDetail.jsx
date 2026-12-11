import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import useFetch from '../lib/useFetch.js';
import Icon from '../components/Icon.jsx';
import { Avatar, Badge, StageBadge, PriorityBadge, toast } from '../components/ui.jsx';
import { useDialogs } from '../components/dialogs.jsx';

const TYPE_ICONS = { Email: 'mail', Call: 'phone', Meeting: 'meeting', Note: 'note', Stage: 'pipeline', File: 'attach', Task: 'check', Form: 'note', Automation: 'zap', Signal: 'zap' };

export default function ContactDetail() {
  const { id } = useParams();
  const { data: c } = useFetch(`/contacts/${id}`);
  const nav = useNavigate();
  const { openDialog } = useDialogs();

  if (!c) return null;
  const comm = c.comm || {};

  return (
    <div className="page page-wide">
      <div className="page-header">
        <div className="flex" style={{ gap: 14 }}>
          <Avatar name={c.name} size="lg" />
          <div>
            <div className="flex">
              <span className="page-title" style={{ fontSize: 21 }}>{c.name}</span>
              {c.champion ? <Badge tone="purple">Champion</Badge> : null}
              {c.enterprise ? <Badge tone="blue">Enterprise</Badge> : null}
            </div>
            <div className="page-sub">{c.job_title} at {c.company?.name} {c.city ? `· ${c.city}` : ''}</div>
          </div>
        </div>
        <div className="page-actions">
          <button className="btn btn-secondary" onClick={() => openDialog('Log activity', { related: c.company?.name, relatedId: c.id, relatedType: 'contact' })}><Icon name="plus" size={14} />Log activity</button>
          <button className="btn btn-secondary" onClick={() => openDialog('Compose email', { to: c.email })}><Icon name="mail" size={14} />Email</button>
          <button className="btn btn-secondary" onClick={() => toast(`Calling ${c.name}…`)}><Icon name="phone" size={14} />Call</button>
          <button className="btn btn-ghost" onClick={() => openDialog('Share', { title: c.name })}><Icon name="dots" size={15} /></button>
        </div>
      </div>

      <div className="tabs">
        {['Overview', 'Activity', 'Deals', 'Notes', 'Files'].map((t, i) => (
          <div key={t} className={`tab ${i === 0 ? 'active' : ''}`} onClick={() => toast(`${t} tab`)}>
            {t}
          </div>
        ))}
      </div>

      <div className="detail-grid mt-4">
        <div>
          <div className="card card-pad">
            <div className="flex"><div className="card-title">Details</div><button className="link-btn" onClick={() => toast('Edit fields')}>Edit fields</button></div>
            <div className="mt-2">
              <div className="kv"><span className="k">Email</span><span className="v">{c.email}</span></div>
              <div className="kv"><span className="k">Phone</span><span className="v">{c.phone || '—'}</span></div>
              <div className="kv"><span className="k">Company</span><span className="v"><Link to={`/companies/${c.company?.id}`} style={{ color: 'var(--blue)' }}>{c.company?.name}</Link></span></div>
              <div className="kv"><span className="k">Job title</span><span className="v">{c.job_title}</span></div>
              <div className="kv"><span className="k">Contact owner</span><span className="v">{c.owner?.name}</span></div>
              <div className="kv"><span className="k">Lead source</span><span className="v">{c.lead_source}</span></div>
              <div className="kv"><span className="k">Created</span><span className="v">{c.created_at}</span></div>
              <div className="kv"><span className="k">Last contacted</span><span className="v">{c.last_contacted} · {c.last_contacted_via}</span></div>
              <div className="kv"><span className="k">Social</span><span className="v flex" style={{ gap: 6 }}>
                <button className="chip-btn" onClick={() => toast('Opening LinkedIn…')}>in</button>
                <button className="chip-btn" onClick={() => toast('Opening X…')}>𝕏</button>
              </span></div>
            </div>
          </div>

          <div className="card card-pad mt-4">
            <div className="flex">
              <div className="card-title">Activity</div>
              <button className="link-btn" onClick={() => toast('All activity')}>All activity</button>
              <button className="btn btn-secondary btn-sm" style={{ marginLeft: 'auto' }} onClick={() => openDialog('Log activity', { related: c.company?.name, relatedId: c.id, relatedType: 'contact' })}>Log activity</button>
            </div>
            <div className="mt-2">
              {c.activities.map(a => (
                <div key={a.id} className="tl-item">
                  <span className="tl-icon"><Icon name={TYPE_ICONS[a.type] || 'note'} size={13} /></span>
                  <div className="tl-main">
                    <div className="tl-title">{a.type} · {a.title.replace(/^[A-Z][a-z]+ · /, '')}</div>
                    {a.body && <div className="tl-body">{a.body}</div>}
                  </div>
                  <span className="tl-time">{a.created_at}</span>
                </div>
              ))}
            </div>
            <input className="input mt-2" placeholder="Add a note, log a call or mention a teammate…"
              onKeyDown={e => { if (e.key === 'Enter' && e.target.value) { toast('Note added'); e.target.value = ''; } }} />
          </div>

          <div className="card card-pad mt-4">
            <div className="flex"><div className="card-title">Open deals</div><span className="badge gray">{c.deals.length}</span><Link className="link-btn" style={{ marginLeft: 'auto' }} to="/deals">View all →</Link></div>
            <div className="mt-2">
              {c.deals.map(d => (
                <div key={d.id} className="row-item" onClick={() => nav(`/deals/${d.id}`)}>
                  <span className="ri-main">
                    <span className="ri-title">{d.name}</span>
                    <span className="ri-sub">Closes {d.close_date} · {d.probability}% probability</span>
                  </span>
                  <StageBadge stage={d.stage} />
                  <b style={{ fontSize: 13 }}>{'$' + Number(d.amount).toLocaleString()}</b>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div>
          <div className="card card-pad">
            <div className="flex"><div className="card-title">Next steps</div><span className="badge gray">{c.tasks.length} open</span></div>
            <div className="mt-2">
              {c.tasks.map(t => (
                <div key={t.id} className="row-item">
                  <span className="ri-main">
                    <span className="ri-title">{t.title}</span>
                    <span className="ri-sub">Due {t.due_date}</span>
                  </span>
                  <PriorityBadge p={t.priority} />
                </div>
              ))}
            </div>
            <button className="add-deal" onClick={() => openDialog('New task')}>+ Add a task</button>
          </div>

          {c.company && (
            <div className="card card-pad mt-4">
              <div className="flex">
                <Avatar name={c.company.name} size="lg" />
                <div>
                  <b>{c.company.name}</b>
                  <div className="small muted">{c.company.industry} · {c.company.employees} employees</div>
                </div>
              </div>
              <div className="form-row mt-2">
                <div style={{ textAlign: 'center' }}><div style={{ fontWeight: 700 }}>{c.company.annual_revenue}</div><div className="small muted">Annual revenue</div></div>
                <div style={{ textAlign: 'center' }}><div style={{ fontWeight: 700 }}>{c.deals.length}</div><div className="small muted">Open deals</div></div>
                <div style={{ textAlign: 'center' }}><div style={{ fontWeight: 700 }}>4</div><div className="small muted">Contacts</div></div>
              </div>
              <div className="mt-1" style={{ textAlign: 'center' }}>
                <span className="small muted">{c.company.domain}</span>
              </div>
              <button className="btn btn-secondary btn-sm mt-2" style={{ width: '100%', justifyContent: 'center' }} onClick={() => nav(`/companies/${c.company.id}`)}>Open company →</button>
            </div>
          )}

          <div className="card card-pad mt-4">
            <div className="card-title">Communication</div>
            <div className="small muted">Last 90 days</div>
            <div className="form-row mt-2" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
              <div style={{ textAlign: 'center' }}><div style={{ fontWeight: 700 }}>{comm.emails}</div><div className="small muted">Emails</div></div>
              <div style={{ textAlign: 'center' }}><div style={{ fontWeight: 700 }}>{comm.calls}</div><div className="small muted">Calls</div></div>
              <div style={{ textAlign: 'center' }}><div style={{ fontWeight: 700 }}>{comm.meetings}</div><div className="small muted">Meetings</div></div>
            </div>
            <div className="divider" />
            <div className="card-title" style={{ fontSize: 12.5 }}>Tags <button className="link-btn" style={{ marginLeft: 'auto' }} onClick={() => toast('Add tag')}>+ Add</button></div>
            <div className="mt-1">
              {(c.tags || []).map(t => <span key={t} className="tag">{t}</span>)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
