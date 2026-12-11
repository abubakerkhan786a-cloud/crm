import React, { useState } from 'react';
import useFetch from '../lib/useFetch.js';
import Icon from '../components/Icon.jsx';
import { Avatar, Badge, Progress, toast } from '../components/ui.jsx';
import { useDialogs } from '../components/dialogs.jsx';

function RevChart({ data }) {
  const [hover, setHover] = useState(null);
  const max = Math.max(...data.flatMap(d => [d.thisYear, d.lastYear]));
  return (
    <div className="bar-chart" style={{ height: 170 }}>
      {data.map((d, i) => (
        <div key={d.m} className="bar-group" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
          {hover === i && <div className="bar-tip" style={{ left: `${(i + 0.5) * (100 / data.length)}%` }}>${d.thisYear}K vs ${d.lastYear}K</div>}
          <div className="bar-pair">
            <div className="bar this" style={{ height: `${(d.thisYear / max) * 100}%` }} />
            <div className="bar last" style={{ height: `${(d.lastYear / max) * 100}%` }} />
          </div>
          <div className="bar-label">{d.m}</div>
        </div>
      ))}
    </div>
  );
}

export default function Reports() {
  const { data } = useFetch('/reports');
  const { openDialog } = useDialogs();
  const [period, setPeriod] = useState('This quarter');
  if (!data) return null;
  const { kpis, revenueSeries, byStage, team, leadSources, tasks } = data;

  return (
    <div className="page page-wide">
      <div className="page-header">
        <div>
          <div className="page-title">Reports & analytics</div>
          <div className="page-sub">Q1 2025 · updated 2 minutes ago · all teams · Jan 1 – Mar 31</div>
        </div>
        <div className="page-actions">
          <select className="select" style={{ width: 'auto', padding: '4px 26px 4px 10px' }} value={period} onChange={e => setPeriod(e.target.value)}>
            <option>This quarter</option><option>Last quarter</option><option>This year</option><option>Last 30 days</option><option>Custom range…</option>
          </select>
          <button className="btn btn-secondary" onClick={() => window.toast?.('Export started')}><Icon name="export" size={14} />Export</button>
          <button className="btn btn-secondary" onClick={() => openDialog('Share')}><Icon name="link" size={14} />Share</button>
        </div>
      </div>

      <div className="stat-row">
        {[['Revenue', kpis.revenue], ['MRR', kpis.mrr], ['Pipeline value', kpis.pipeline], ['Win rate', kpis.win_rate], ['Avg deal size', kpis.avg_deal]].map(([label, v]) => (
          <div key={label} className="card stat-card">
            <div className="stat-label">{label}</div>
            <div className="stat-value">{typeof v === 'number' && label !== 'Win rate' ? '$' + Math.round(v / (label === 'MRR' ? 1e3 : 1)).toLocaleString() + (label === 'MRR' ? '' : '') : v}{label === 'Win rate' ? '%' : ''}</div>
            <div className="stat-delta"><Icon name="arrowUpRight" size={11} />{label === 'Revenue' ? kpis.revenue_delta : label === 'MRR' ? kpis.mrr_delta : label === 'Pipeline value' ? kpis.pipeline_delta : label === 'Win rate' ? kpis.win_rate_delta : kpis.avg_deal_delta}</div>
          </div>
        ))}
      </div>
      <div className="card stat-card mt-2" style={{ maxWidth: 260 }}>
        <div className="stat-label">Sales cycle</div>
        <div className="stat-value">{kpis.cycle}</div>
        <div className="stat-delta down" style={{ color: 'var(--green)' }}>{kpis.cycle_delta}</div>
      </div>

      <div className="detail-grid mt-4" style={{ gridTemplateColumns: '1.6fr 1fr' }}>
        <div className="card card-pad">
          <div className="flex">
            <div>
              <div className="card-title">Revenue vs. target</div>
              <div className="card-sub">Monthly closed revenue · 2024 – 2025</div>
            </div>
            <div className="spacer" />
            <span className="flex small muted" style={{ gap: 4 }}><span className="dot" style={{ background: 'var(--text)' }} />Revenue</span>
            <span className="flex small muted" style={{ gap: 4 }}><span className="dot" style={{ background: 'var(--border-2)' }} />Target</span>
          </div>
          <div className="mt-2"><RevChart data={revenueSeries} /></div>
          <div className="divider" />
          <div className="small" style={{ fontWeight: 600 }}>$152K in March · 96% of monthly target</div>
        </div>

        <div className="card card-pad">
          <div className="flex">
            <div className="card-title">Pipeline by stage</div>
            <span className="chip-btn" style={{ marginLeft: 'auto' }}>$2.48M · 128 open deals</span>
          </div>
          <div className="mt-2">
            {byStage.map(s => (
              <div key={s.stage} className="flex" style={{ padding: '7px 0', borderBottom: '1px solid var(--border)' }}>
                <StageDot stage={s.stage} />
                <span style={{ width: 90, fontSize: 13 }}>{s.stage}</span>
                <div className="progress grow"><div style={{ width: `${(s.value / Math.max(...byStage.map(x => x.value))) * 100}%` }} /></div>
                <span className="small" style={{ width: 68, textAlign: 'right' }}>${Math.round(s.value / 1000)}K</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="detail-grid mt-4" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
        <div className="card card-pad">
          <div className="card-title">Revenue by team member</div>
          <div className="small muted">Q1 2025</div>
          <div className="mt-2">
            {team.map(m => (
              <div key={m.member.id} className="row-item">
                <Avatar name={m.member.name} />
                <span className="ri-main">
                  <span className="ri-title">{m.member.name}</span>
                  <div className="progress mt-1" style={{ width: 110 }}><div style={{ width: `${Math.min(100, m.quota)}%` }} /></div>
                </span>
                <span style={{ textAlign: 'right' }}>
                  <span style={{ display: 'block', fontWeight: 600, fontSize: 13 }}>${(m.revenue / 1000).toFixed(1)}K</span>
                  <span className="small muted">{m.quota}%</span>
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="card card-pad">
          <div className="card-title">Lead sources</div>
          <div className="small muted">Conversion</div>
          <div className="mt-2">
            {leadSources.map(s => (
              <div key={s.source} className="flex" style={{ padding: '5px 0' }}>
                <span className="small" style={{ width: 70 }}>{s.source}</span>
                <span className="small muted" style={{ width: 30 }}>{s.count}</span>
                <div className="progress grow"><div style={{ width: `${s.conversion}%` }} /></div>
                <span className="small" style={{ width: 32, textAlign: 'right' }}>{s.conversion}%</span>
              </div>
            ))}
          </div>
          <div className="divider" />
          <div className="card-title" style={{ fontSize: 12.5 }}>Task completion</div>
          <div className="flex mt-2" style={{ gap: 12 }}>
            <div style={{ position: 'relative', width: 64, height: 64 }}>
              <svg width="64" height="64" style={{ transform: 'rotate(-90deg)' }}>
                <circle cx="32" cy="32" r="26" stroke="var(--border)" strokeWidth="6" fill="none" />
                <circle cx="32" cy="32" r="26" stroke="var(--text)" strokeWidth="6" fill="none" strokeDasharray={`${2 * Math.PI * 26 * tasks.complete / 100} 999`} strokeLinecap="round" />
              </svg>
              <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 13 }}>{tasks.complete}%</span>
            </div>
            <div className="small">
              <div><b>{tasks.completed}</b> completed</div>
              <div style={{ color: 'var(--orange)' }}><b>{tasks.overdue}</b> overdue</div>
              <div><b>{tasks.dueWeek}</b> due this week</div>
            </div>
          </div>
        </div>

        <div className="card card-pad">
          <div className="flex">
            <div className="card-title">Team performance</div>
            <button className="link-btn" style={{ marginLeft: 'auto' }}>Open full report →</button>
          </div>
          <div className="small muted">4 members · Q1 2025</div>
          <table className="table mt-2">
            <thead><tr><th>Member</th><th>Won</th><th>Revenue</th><th>Win</th><th>Cycle</th><th>Quota</th></tr></thead>
            <tbody>
              {team.map(m => (
                <tr key={m.member.id}>
                  <td><div className="cell-user"><Avatar name={m.member.name} size="sm" /><span className="cell-main">{m.member.name}</span></div></td>
                  <td>{m.deals_won}</td>
                  <td style={{ fontWeight: 600 }}>${(m.revenue / 1000).toFixed(1)}K</td>
                  <td>{m.win_rate}%</td>
                  <td>{m.avg_cycle}</td>
                  <td><Badge tone={m.quota >= 100 ? 'green' : m.quota >= 80 ? 'blue' : 'orange'}>{m.quota}%</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StageDot({ stage }) {
  const colors = { Qualified: 'var(--purple)', Proposal: 'var(--orange)', Negotiation: 'var(--blue)', Won: 'var(--green)', Lost: 'var(--red)' };
  return <span className="dot" style={{ background: colors[stage] }} />;
}
