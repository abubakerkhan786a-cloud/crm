import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import useFetch from '../lib/useFetch.js';
import Icon from '../components/Icon.jsx';
import { Avatar, Badge, StageBadge, Progress } from '../components/ui.jsx';
import { useDialogs } from '../components/dialogs.jsx';

const TYPE_ICONS = { Email: 'mail', Call: 'phone', Meeting: 'meeting', Note: 'note', Stage: 'pipeline', File: 'attach', Task: 'check', Automation: 'zap', Signal: 'zap' };

export default function CompanyDetail() {
  const { id } = useParams();
  const { data: c } = useFetch(`/companies/${id}`);
  const nav = useNavigate();
  const { openDialog } = useDialogs();
  if (!c) return null;
  const files = [
    ['Meridian_MSA_2025.pdf', '2.4 MB · Legal'],
    ['Security_Review_Q1.pdf', '1.1 MB · Security'],
    ['Renewal_Addendum_v3.pdf', '248 KB · Signed'],
    ['QBR_H1_deck.pdf', '5.6 MB · Slides'],
  ];
  const openDeals = c.deals.filter(d => !['Won', 'Lost'].includes(d.stage));

  return (
    <div className="page page-wide">
      <div className="page-header">
        <div className="flex" style={{ gap: 14 }}>
          <Avatar name={c.name} size="lg" />
          <div>
            <div className="flex">
              <span className="page-title" style={{ fontSize: 21 }}>{c.name}</span>
              <Badge tone="blue">{c.lifecycle}</Badge>
              <Badge tone="gray">Enterprise</Badge>
            </div>
            <div className="page-sub">{c.domain} · {c.employees} employees · {c.city}</div>
          </div>
        </div>
        <div className="page-actions">
          <button className="btn btn-secondary" onClick={() => openDialog('Log activity', { related: c.name, relatedId: c.id, relatedType: 'company' })}><Icon name="plus" size={14} />Log activity</button>
          <button className="btn btn-primary" onClick={() => openDialog('New deal')}><Icon name="plus" size={14} />New deal</button>
        </div>
      </div>

      <div className="tabs">
        {['Overview', 'People', 'Deals', 'Files', 'Notes'].map((t, i) => (
          <div key={t} className={`tab ${i === 0 ? 'active' : ''}`}>{t}</div>
        ))}
      </div>

      <div className="detail-grid mt-4">
        <div>
          <div className="card card-pad">
            <div className="flex"><div className="card-title">About</div><button className="link-btn">Edit fields</button></div>
            <div className="mt-2">
              <div className="kv"><span className="k">Industry</span><span className="v">{c.industry}</span></div>
              <div className="kv"><span className="k">Employees</span><span className="v">{c.employees}</span></div>
              <div className="kv"><span className="k">Annual revenue</span><span className="v">{c.annual_revenue || '—'}</span></div>
              <div className="kv"><span className="k">Founded</span><span className="v">{c.founded || '—'}</span></div>
              <div className="kv"><span className="k">Account owner</span><span className="v">{c.owner?.name}</span></div>
              <div className="kv"><span className="k">ARR</span><span className="v">{c.arr || '—'}</span></div>
              <div className="kv"><span className="k">Lifecycle</span><span className="v">{c.lifecycle_years || c.lifecycle}</span></div>
              <div className="kv"><span className="k">Health score</span><span className="v">{c.health_score || '—'} / 100</span></div>
              <div className="kv"><span className="k">Teams</span><span className="v">{c.teams || '—'}</span></div>
              <div className="kv"><span className="k">Renewal date</span><span className="v">{c.renewal_date || '—'}</span></div>
              <div className="kv"><span className="k">Contract</span><span className="v">{c.contract || '—'}</span></div>
              <div className="kv"><span className="k">Payment terms</span><span className="v">{c.payment_terms || '—'}</span></div>
            </div>
          </div>

          <div className="card card-pad mt-4">
            <div className="flex">
              <div className="card-title">Open deals</div>
              <span className="badge gray">{openDeals.length}</span>
              <Link className="link-btn" style={{ marginLeft: 'auto' }} to="/deals">View all</Link>
            </div>
            <div className="mt-2">
              {openDeals.map(d => (
                <div key={d.id} className="row-item" onClick={() => nav(`/deals/${d.id}`)}>
                  <span className="ri-main">
                    <span className="ri-title">{d.name}</span>
                    <span className="ri-sub">Closes {d.close_date}</span>
                  </span>
                  <StageBadge stage={d.stage} />
                  <b style={{ fontSize: 13 }}>${Number(d.amount).toLocaleString()}</b>
                </div>
              ))}
            </div>
          </div>

          <div className="card card-pad mt-4">
            <div className="flex">
              <div className="card-title">Activity</div>
              <button className="link-btn" style={{ marginLeft: 'auto' }} onClick={() => toast('View all')}>View all</button>
            </div>
            <div className="mt-2">
              {c.activities.map(a => (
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
              <div className="card-title">Account health</div>
              <Badge tone="green" dot>Healthy</Badge>
            </div>
            <div className="flex mt-2" style={{ gap: 14 }}>
              <div style={{ fontSize: 26, fontWeight: 700 }}>{c.health_score || '—'}</div>
              <div className="grow">
                <Progress value={c.health_score} tone="green" />
                <div className="small muted mt-1">/ 100 · {c.health_delta || 'stable'}</div>
              </div>
            </div>
            <div className="mt-2">
              <div className="kv"><span className="k">Seat usage</span><span className="v">{c.seat_usage || '—'}</span></div>
              <div className="kv"><span className="k">Open tickets</span><span className="v">{c.open_tickets || 'None'}</span></div>
              <div className="kv"><span className="k">NPS (champions)</span><span className="v">{c.nps || '—'}</span></div>
            </div>
          </div>

          <div className="card card-pad mt-4">
            <div className="flex"><div className="card-title">People</div><span className="badge gray">{c.contacts.length} contacts</span></div>
            <div className="mt-2">
              {c.contacts.map(p => (
                <div key={p.id} className="row-item" onClick={() => nav(`/contacts/${p.id}`)}>
                  <Avatar name={p.name} />
                  <span className="ri-main">
                    <span className="ri-title">{p.name}</span>
                    <span className="ri-sub">{p.job_title}</span>
                  </span>
                  {p.champion ? <Badge tone="purple">Champion</Badge> : null}
                </div>
              ))}
            </div>
          </div>

          <div className="card card-pad mt-4" style={{ borderColor: 'var(--text)' }}>
            <div className="flex"><Badge tone="orange">Annual renewal</Badge><span className="small muted" style={{ marginLeft: 'auto' }}>45 days away</span></div>
            <div className="mt-2" style={{ fontWeight: 600, fontSize: 14 }}>{c.renewal_date} · {c.arr} ACV</div>
            <div className="small muted mt-1">Playbook 4 of 6 done</div>
            <button className="btn btn-primary btn-sm mt-2" style={{ width: '100%', justifyContent: 'center' }} onClick={() => nav('/deals')}>Open renewal →</button>
          </div>

          <div className="card card-pad mt-4">
            <div className="flex"><div className="card-title">Files</div><button className="link-btn" style={{ marginLeft: 'auto' }}>Upload</button></div>
            <div className="mt-2">
              {files.map(([name, meta]) => (
                <div key={name} className="row-item">
                  <Icon name="doc" size={15} />
                  <span className="ri-main">
                    <span className="ri-title">{name}</span>
                    <span className="ri-sub">{meta}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
