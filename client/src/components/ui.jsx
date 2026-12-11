import React, { useEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';

export const AVATAR_COLORS = ['#48607a', '#0f7b5f', '#b45309', '#6940a5', '#b3382c', '#8a6d3b', '#3d6b7d', '#7d5a3d'];
export const avatarColor = (name = '') => {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
};
export const initials = (name = '') => name.trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();

export function Avatar({ name = '?', size, src, className = '' }) {
  const cls = `avatar ${size === 'lg' ? 'lg' : size === 'sm' ? 'sm' : ''} ${className}`;
  return (
    <span className={cls} style={{ '--av': avatarColor(name) }}>{initials(name)}</span>
  );
}

export function AvatarStack({ names = [], size }) {
  return (
    <span className="avatar-stack">
      {names.slice(0, 3).map(n => <Avatar key={n} name={n} size={size} />)}
    </span>
  );
}

export const STAGE_COLORS = {
  'New Lead': 'gray', Contacted: 'blue', Qualified: 'purple', 'Proposal Sent': 'orange',
  Proposal: 'orange', Negotiation: 'blue', Discovery: 'blue', Won: 'green', Lost: 'red',
  New: 'gray', Unqualified: 'red', 'In progress': 'blue', Done: 'green', Planning: 'orange',
  'On track': 'green', 'At risk': 'orange', Active: 'green', Customer: 'blue', Prospect: 'gray',
  'At risk': 'orange', High: 'orange', Medium: 'blue', Low: 'gray', Champion: 'purple',
  Enterprise: 'blue', Strong: 'green', Overdue: 'red', Completed: 'green', Open: 'gray',
  Invited: 'orange', Paused: 'gray', Converted: 'green',
};

export function Badge({ tone = 'gray', children, dot, style }) {
  return (
    <span className={`badge ${tone}`} style={style}>
      {dot && <span className="dot" style={{ background: 'currentColor' }} />}
      {children}
    </span>
  );
}

export const StageBadge = ({ stage }) => <Badge tone={STAGE_COLORS[stage] || 'gray'}>{stage}</Badge>;
export const PriorityBadge = ({ p }) => <Badge tone={STAGE_COLORS[p] || 'gray'}>{p}</Badge>;

export function ScoreRing({ value, size = 30 }) {
  const r = (size - 4) / 2;
  const c = 2 * Math.PI * r;
  const color = value >= 80 ? 'var(--green)' : value >= 60 ? 'var(--text)' : value >= 50 ? 'var(--text-3)' : 'var(--orange)';
  return (
    <span className="score-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--border)" strokeWidth="2.5" fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth="2.5" fill="none"
          strokeDasharray={`${(c * value) / 100} ${c}`} strokeLinecap="round" />
      </svg>
      <span className="sr-val">{value}</span>
    </span>
  );
}

export function useClickOutside(onClose) {
  const ref = useRef(null);
  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) onClose(); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [onClose]);
  return ref;
}

export function Popover({ open, onClose, children, style, anchorRef }) {
  if (!open) return null;
  return <div className="popover" style={style} ref={anchorRef} onClick={e => e.stopPropagation()}>{children}</div>;
}

export function Modal({ title, sub, children, footer, wide, onClose }) {
  useEffect(() => {
    const h = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }, [onClose]);
  return (
    <div className="overlay" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <div className={`modal ${wide ? 'wide' : ''}`}>
        {(title || sub) && (
          <div className="modal-head">
            {title && <div className="modal-title">{title}</div>}
            {sub && <div className="modal-sub">{sub}</div>}
          </div>
        )}
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  );
}

export function Field({ label, children, hint }) {
  return (
    <div className="field">
      {label && <label>{label}</label>}
      {children}
      {hint && <div className="form-hint">{hint}</div>}
    </div>
  );
}

export function Tabs({ tabs, active, onChange }) {
  return (
    <div className="tabs">
      {tabs.map(t => {
        const [label, count] = Array.isArray(t) ? t : [t, undefined];
        return (
          <div key={label} className={`tab ${active === label ? 'active' : ''}`} onClick={() => onChange(label)}>
            {label}
            {count !== undefined && <span className="count">{count}</span>}
          </div>
        );
      })}
    </div>
  );
}

export function Toggle({ on, onChange }) {
  return <span className={`toggle ${on ? 'on' : ''}`} onClick={() => onChange(!on)} role="switch" aria-checked={on} />;
}

export function Checkbox({ checked, onChange }) {
  return (
    <span className={`checkbox ${checked ? 'checked' : ''}`} onClick={e => { e.stopPropagation(); onChange(!checked); }}>
      {checked && <Icon name="check" size={11} />}
    </span>
  );
}

export function Progress({ value, tone }) {
  return <div className={`progress ${tone || ''}`}><div style={{ width: `${Math.min(100, value)}%` }} /></div>;
}

let toastSeq = 0;
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const push = (msg) => {
    const id = ++toastSeq;
    setToasts(t => [...t, { id, msg }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 2600);
  };
  window.toast = push;
  return (
    <>
      {children}
      <div className="toasts">
        {toasts.map(t => <div key={t.id} className="toast"><Icon name="check" size={14} />{t.msg}</div>)}
      </div>
    </>
  );
}
export const toast = (msg) => window.toast?.(msg);

export function fmtMoney(n) {
  if (n === null || n === undefined) return '—';
  return '$' + Number(n).toLocaleString('en-US');
}
export function fmtCompact(n) {
  if (n >= 1e6) return '$' + (n / 1e6).toFixed(2) + 'M';
  if (n >= 1e3) return '$' + Math.round(n / 1e3) + 'K';
  return '$' + n;
}

export function ModalFooter({ onClose, cancelLabel = 'Cancel', okLabel, onOk, hint, danger, disabled }) {
  return (
    <>
      {hint && <span className="hint form-hint" style={{ marginTop: 0 }}>{hint}</span>}
      <button className="btn btn-ghost" onClick={onClose}>{cancelLabel}</button>
      <button className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} onClick={onOk} disabled={disabled}>{okLabel}</button>
    </>
  );
}
