import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import useFetch from '../lib/useFetch.js';
import Icon from '../components/Icon.jsx';
import { Avatar, Badge, StageBadge, PriorityBadge, toast, fmtMoney } from '../components/ui.jsx';
import { useDialogs } from '../components/dialogs.jsx';

const TYPE_ICONS = { Email: 'mail', Call: 'phone', Meeting: 'meeting', Note: 'note', Stage: 'pipeline', File: 'attach', Task: 'check', Form: 'note', Automation: 'zap' };
const STAGES = ['Qualified', 'Proposal', 'Negotiation', 'Closed won'];
const STAGE_DATES = { Qualified: '04 Mar', Proposal: '11 Mar', Negotiation: '20 Mar', 'Closed won': '28 Mar' };

export default function DealDetail() {
  const { id } = useParams();
  const { data: d, reload } = useFetch(`/deals/${id}`);
  const nav = useNavigate();
  const { openDialog } = useDialogs();
  if (!d) return null;

  const moveStage = async (stage) => {
    await apiPatch({ stage, probability: stage === 'Closed won' ? 100 : d.probability });
  };
  const apiPatch = async (patch) => {
    const { api } = await import('../lib/api.js');
    await api.patch(`/deals/${d.id}`, patch);
    reload();
  };

  return (
    <div className="page page-wide">
      <div className="page-header">
        <div className="flex" style={{ gap: 14 }}>
          <Avatar name={d.company?.name || d.name} size="lg" />
          <div>
            <div className="flex">
              <span className="page-title" style={{ fontSize: 21 }}>{d.name}</span>
              <StageBadge stage={d.stage} />
              {d.is_hot ? <Badge tone="orange" dot>Hot</Badge> : null}
            </div>
            <div className="page-sub">{d.company?.name} · ${Number(d.amount).toLocaleString()} Closes {d.close_date} · {d.probability}% probability</div>
          </div>
        </div>
        <div className="page-actions">
          <button className="btn btn-secondary" onClick={() => openDialog('Log activity', { related: d.name, relatedId: d.id, relatedType: 'deal' })}><Icon name="plus" size={14} />Log activity</button>
          <button className="btn btn-secondary" onClick={() => openDialog('Compose email')}><Icon name="mail" size={14} />Email</button>
          <button className="btn btn-ghost" onClick={() => openDialog('Delete confirmation', { label: d.name, kind: 'deal', onDeleted: async () => { const { api } = await import('../lib/api.js'); await api.del(`/deals/${d.id}`); nav('/deals'); } })}><Icon name="dots" size={15} /></button>
        </div>
      </div>

      <div className="tabs">
        {['Overview', 'Activity', 'Quotes', 'Contacts', 'Files'].map((t, i) => (
          <div key={t} className={`tab ${i === 0 ? 'active' : ''}`}>{t}</div>
        ))}
      </div>

      <div className="card card-pad mt-3">
        <div className="flex">
          <div className="card-title">Deal progress</div>
          <span className="small muted" style={{ marginLeft: 'auto' }}>Stage automation tracked</span>
        </div>
        <div className="mt-2" style={{ display: 'grid', gridTemplateColumns: `repeat(${STAGES.length}, 1fr)`, gap: 6 }}>
          {STAGES.map((s, i) => {
            const reached = STAGES.indexOf(d.stage === 'Won' ? 'Closed won' : d.stage) >= i;
            return (
              <button key={s} onClick={() => !['Won', 'Lost'].includes(d.stage) && moveStage(s)}
                style={{ textAlign: 'left', border: `1px solid ${reached ? 'var(--text)' : 'var(--border-2)'}`, borderRadius: 8, padding: '9px 11px', opacity: reached ? 1 : .55 }}>
                <div style={{ fontWeight: 600, fontSize: 12.5 }}>{s}</div>
                <div className="small muted">{STAGE_DATES[s]}</div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="detail-grid mt-4">
        <div>
          <div className="card card-pad">
            <div className="flex"><div className="card-title">Deal details</div><button className="link-btn">Edit fields</button></div>
            <div className="mt-2">
              <div className="kv"><span className="k">Amount</span><span className="v">{fmtMoney(d.amount)}</span></div>
              <div className="kv"><span className="k">Close date</span><span className="v">{d.close_date}</span></div>
              <div className="kv"><span className="k">Probability</span><span className="v">{d.probability}% · Weighted ${Math.round(d.amount * d.probability / 100).toLocaleString()}</span></div>
              <div className="kv"><span className="k">Owner</span><span className="v">{d.owner?.name}</span></div>
              <div className="kv"><span className="k">Type</span><span className="v">{d.deal_type}</span></div>
              <div className="kv"><span className="k">Lead source</span><span className="v">{d.lead_source}</span></div>
              <div className="kv"><span className="k">Next step</span><span className="v">{d.next_step}</span></div>
              <div className="kv"><span className="k">Contract term</span><span className="v">{d.contract_term}</span></div>
            </div>
          </div>

          <div className="card card-pad mt-4">
            <div className="flex"><div className="card-title">Line items</div><button className="link-btn" onClick={async () => { const { api } = await import('../lib/api.js'); await api.post(`/deals/${d.id}/items`, { product: 'New item', qty: 1, unit: 0 }); reload(); }}>+ Add item</button></div>
            <table className="table mt-2">
              <thead><tr><th>Product</th><th>Qty</th><th>Unit</th><th style={{ textAlign: 'right' }}>Total</th></tr></thead>
              <tbody>
                {d.items.map(it => (
                  <tr key={it.id}>
                    <td className="cell-main">{it.product}</td>
                    <td>{it.qty}</td>
                    <td>${Number(it.unit).toLocaleString()}</td>
                    <td style={{ textAlign: 'right', fontWeight: 600 }}>${(it.qty * it.unit).toLocaleString()}</td>
                  </tr>
                ))}
                <tr>
                  <td colSpan={3} style={{ fontWeight: 600 }}>Annual contract value</td>
                  <td style={{ textAlign: 'right', fontWeight: 700 }}>{fmtMoney(d.acv)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="card card-pad mt-4">
            <div className="flex"><div className="card-title">Activity</div><button className="link-btn">View all</button></div>
            <div className="mt-2">
              {d.activities.map(a => (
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
            <div className="card-title">Deal team</div>
            <div className="mt-2">
              {d.team.map(m => (
                <div key={m.id} className="row-item">
                  <Avatar name={m.name} />
                  <span className="ri-main">
                    <span className="ri-title">{m.name}</span>
                    <span className="ri-sub">{m.role_label}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="card card-pad mt-4">
            <div className="flex"><div className="card-title">Contacts</div><span className="badge gray">{d.contacts.length} on record</span></div>
            <div className="mt-2">
              {d.contacts.map(p => (
                <div key={p.id} className="row-item" onClick={() => nav(`/contacts/${p.id}`)}>
                  <Avatar name={p.name} />
                  <span className="ri-main">
                    <span className="ri-title">{p.name}</span>
                    <span className="ri-sub">{p.job_title}{p.champion ? ' · Champion' : ''}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="card card-pad mt-4">
            <div className="flex">
              <Avatar name={d.company?.name || ''} size="lg" />
              <div>
                <b>{d.company?.name}</b>
                <div className="small muted">Enterprise · {d.company?.employees} employees</div>
              </div>
            </div>
            <div className="form-row mt-2" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
              <div style={{ textAlign: 'center' }}><div style={{ fontWeight: 700 }}>{d.company?.open_deals ?? openDealsCount(d)}</div><div className="small muted">Open deals</div></div>
              <div style={{ textAlign: 'center' }}><div style={{ fontWeight: 700 }}>{d.company?.arr || '$412k'}</div><div className="small muted">ARR</div></div>
              <div style={{ textAlign: 'center' }}><div style={{ fontWeight: 700 }}>2021</div><div className="small muted">Since</div></div>
            </div>
            <button className="btn btn-secondary btn-sm mt-2" style={{ width: '100%', justifyContent: 'center' }} onClick={() => d.company && nav(`/companies/${d.company.id}`)}>Open company →</button>
          </div>

          <div className="card card-pad mt-4">
            <div className="card-title">Next steps</div>
            <div className="mt-2">
              {(d.tasks.length ? d.tasks : fallbackSteps).map(t => (
                <div key={t.id || t.title} className="row-item">
                  <span className="ri-main">
                    <span className="ri-title">{t.title}</span>
                    <span className="ri-sub">{t.due_date ? `Due ${t.due_date}` : t.when}</span>
                  </span>
                  {t.priority && <PriorityBadge p={t.priority} />}
                </div>
              ))}
            </div>
            <button className="add-deal" onClick={() => openDialog('New task')}>+ Add a task</button>
          </div>
        </div>
      </div>
    </div>
  );
}
const fallbackSteps = [
  { id: 1, title: 'Share CFO agenda', when: 'Tomorrow · Marcus' },
  { id: 2, title: 'Confirm countersign date', when: 'Thu 27 Mar · Ada' },
  { id: 3, title: 'Send onboarding plan', when: 'Next week · Tomas' },
];
function openDealsCount(d) {
  return 3;
}
