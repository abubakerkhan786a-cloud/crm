import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useFetch from '../lib/useFetch.js';
import Icon from '../components/Icon.jsx';
import { Avatar, toast, fmtCompact } from '../components/ui.jsx';
import { useDialogs } from '../components/dialogs.jsx';

const DOT_COLORS = { 'New Lead': 'var(--text-4)', Contacted: 'var(--blue)', Qualified: 'var(--purple)', 'Proposal Sent': 'var(--orange)', Negotiation: 'var(--blue)', Won: 'var(--green)', Lost: 'var(--red)' };

export default function Pipeline() {
  const { data, reload } = useFetch('/pipeline');
  const { openDialog } = useDialogs();
  const nav = useNavigate();
  const [view, setView] = useState('Board');
  const [drag, setDrag] = useState(null);
  const [over, setOver] = useState(null);

  if (!data) return null;
  const { board, stats } = data;

  const drop = async (stage) => {
    setOver(null);
    if (!drag || drag.stage === stage) return setDrag(null);
    const { api } = await import('../lib/api.js');
    const prob = { 'New Lead': 20, Contacted: 30, Qualified: 45, 'Proposal Sent': 60, Negotiation: 70, Won: 100, Lost: 0 }[stage];
    await api.patch(`/deals/${drag.id}`, { stage, probability: prob });
    toast(`Moved to ${stage}`);
    setDrag(null);
    reload();
  };

  return (
    <div className="page page-wide">
      <div className="page-header">
        <div>
          <div className="page-title">Sales pipeline</div>
          <div className="page-sub">${(stats.open_value / 1e6).toFixed(2)}M open · ${(stats.weighted / 1e6).toFixed(2)}M weighted · {stats.deals} deals</div>
        </div>
        <div className="page-actions">
          <span className="small muted">Updated 2 min ago</span>
          <button className="btn btn-secondary" onClick={() => window.toast?.('Filters')}><Icon name="filter" size={14} />Filter</button>
          <button className="btn btn-secondary" onClick={() => window.toast?.('Automations')}><Icon name="zap" size={14} />Automations</button>
          <button className="btn btn-primary" onClick={() => openDialog('New deal')}><Icon name="plus" size={14} />New deal</button>
        </div>
      </div>

      <div className="flex" style={{ gap: 8, flexWrap: 'wrap' }}>
        {[['Enterprise pipeline', 128], ['SMB', 64], ['Renewals', 32], ['Partnerships', 18]].map(([n, v], i) => (
          <div key={n} className="card card-pad" style={{ padding: '9px 14px', borderColor: i === 0 ? 'var(--text)' : 'var(--border)' }}>
            <div className="small muted">{n}</div>
            <div style={{ fontWeight: 700 }}>{v}</div>
          </div>
        ))}
        <span className="spacer" />
        <div className="tabs" style={{ border: '1px solid var(--border-2)', borderRadius: 8, overflow: 'hidden' }}>
          {['Board', 'Table'].map(v => (
            <div key={v} className={`tab ${view === v ? 'active' : ''}`} style={{ padding: '6px 14px' }} onClick={() => setView(v)}>{v}</div>
          ))}
        </div>
        <button className="btn btn-secondary" onClick={() => window.toast?.('New pipeline')}><Icon name="plus" size={14} />New pipeline</button>
      </div>

      {view === 'Board' ? (
        <div className="board mt-3">
          {board.map(col => (
            <div key={col.stage}
              className={`board-col ${over === col.stage ? 'drag-over' : ''}`}
              onDragOver={e => { e.preventDefault(); setOver(col.stage); }}
              onDragLeave={() => setOver(o => o === col.stage ? null : o)}
              onDrop={() => drop(col.stage)}>
              <div className="board-col-head">
                <span className="dot" style={{ background: DOT_COLORS[col.stage] }} />
                <span className="board-col-title">{col.stage}</span>
                <span className="board-col-meta">{col.count} · {fmtCompact(col.total)}</span>
              </div>
              {col.cards.map(card => (
                <div key={card.id}
                  className={`deal-card ${drag?.id === card.id ? 'dragging' : ''}`}
                  draggable
                  onDragStart={() => setDrag(card)}
                  onDragEnd={() => setDrag(null)}
                  onClick={() => nav(`/deals/${card.id}`)}>
                  <div className="dc-name ellipsis">{card.name}</div>
                  <div className="dc-row">
                    <span className="dc-amount">${Number(card.amount).toLocaleString()}</span>
                    <span className="dc-meta">
                      <span>{card.probability}%</span>
                      <Avatar name={card.owner?.name || ''} size="sm" />
                      <span>{card.close_date && !['Won', 'Lost'].includes(card.stage) ? card.close_date.split(' ')[0] : ''}</span>
                    </span>
                  </div>
                </div>
              ))}
              <button className="add-deal" onClick={() => openDialog('New deal')}>+ Add deal</button>
            </div>
          ))}
        </div>
      ) : (
        <div className="card mt-3" style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead><tr><th>Deal</th><th>Stage</th><th>Value</th><th>Probability</th><th>Owner</th></tr></thead>
            <tbody>
              {board.flatMap(c => c.cards).map(d => (
                <tr key={d.id} style={{ cursor: 'pointer' }} onClick={() => nav(`/deals/${d.id}`)}>
                  <td className="cell-main">{d.name}</td>
                  <td>{d.stage}</td>
                  <td>${Number(d.amount).toLocaleString()}</td>
                  <td>{d.probability}%</td>
                  <td>{d.owner?.name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
