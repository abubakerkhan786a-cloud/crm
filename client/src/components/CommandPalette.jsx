import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from './Icon.jsx';
import { Modal, toast } from './ui.jsx';
import { api } from '../lib/api.js';

export default function CommandPalette({ open, onClose }) {
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [records, setRecords] = useState([]);
  const [sel, setSel] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) { setQ(''); setRecords([]); setSel(0); setTimeout(() => inputRef.current?.focus(), 10); }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => {
      api.get(`/search?q=${encodeURIComponent(q)}`).then(d => { setRecords(d.records || []); setSel(0); }).catch(() => {});
    }, 120);
    return () => clearTimeout(t);
  }, [q, open]);

  if (!open) return null;

  const actions = [
    { type: 'Action', title: 'New deal', subtitle: 'Create record', run: () => window.__dialogOpen?.('New deal') },
    { type: 'Action', title: 'Run renewal playbook', subtitle: 'Automation', run: () => { toast('Renewal playbook started'); onClose(); } },
  ];
  const items = [...records.map(r => ({ ...r, run: () => { onClose(); nav(r.href); } })), ...actions];

  const key = (e) => {
    if (e.key === 'Escape') onClose();
    if (e.key === 'ArrowDown') { e.preventDefault(); setSel(s => Math.min(s + 1, items.length - 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setSel(s => Math.max(s - 1, 0)); }
    if (e.key === 'Enter' && items[sel]) { e.preventDefault(); items[sel].run(); }
  };

  return (
    <div className="overlay" style={{ alignItems: 'flex-start', paddingTop: '12vh', justifyContent: 'center' }} onMouseDown={e => e.target === e.currentTarget && onClose()} onKeyDown={key}>
      <div className="modal palette">
        <div className="palette-input">
          <Icon name="search" size={17} />
          <input ref={inputRef} placeholder="Search or jump to…" value={q} onChange={e => setQ(e.target.value)} />
          <span className="kbd">esc</span>
        </div>
        <div className="palette-list">
          {!q && (
            <>
              <div className="palette-label">RECENT</div>
              <div className="palette-item sel" onClick={() => { onClose(); nav('/documents'); }}>
                <Icon name="doc" size={15} /><span>Q2 Renewal Playbook</span><span className="pl-type">Documents · edited 2h ago</span>
              </div>
              <div className="palette-item" onClick={() => { onClose(); nav('/deals/1'); }}>
                <Icon name="deal" size={15} /><span>Meridian Labs — Platform renewal</span><span className="pl-type">Deal · $148,000</span>
              </div>
              <div className="palette-label">ACTIONS</div>
              {actions.map(a => (
                <div key={a.title} className="palette-item" onClick={a.run}>
                  <Icon name="zap" size={15} /><span>{a.title}</span><span className="pl-type">{a.subtitle}</span>
                </div>
              ))}
            </>
          )}
          {q && items.map((it, i) => (
            <div key={i} className={`palette-item ${i === sel ? 'sel' : ''}`} onClick={it.run} onMouseEnter={() => setSel(i)}>
              <Icon name={it.type === 'Action' ? 'zap' : it.type === 'Deal' ? 'deal' : it.type === 'Company' ? 'building' : it.type === 'Contact' ? 'users' : it.type === 'Lead' ? 'target' : 'doc'} size={15} />
              <span className="ellipsis">{it.title}</span>
              <span className="pl-type">{it.subtitle}</span>
            </div>
          ))}
        </div>
        <div className="flex small muted" style={{ borderTop: '1px solid var(--border)', padding: '8px 14px', gap: 14 }}>
          <span>↑↓ navigate</span><span>⏎ open</span><span>⌘⏎ open in new tab</span>
        </div>
      </div>
    </div>
  );
}
